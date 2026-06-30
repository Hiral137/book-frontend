import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { booksAPI, miscAPI } from '../services/apiServices';
import toast from 'react-hot-toast';
import { FaCamera, FaMagic, FaUpload } from 'react-icons/fa';

export default function SellBook() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [images, setImages] = useState([]);
  const [priceSuggestion, setPriceSuggestion] = useState(null);
  const [form, setForm] = useState({
    title: '', author: '', publisher: '', isbn: '', edition: '',
    category: '', description: '', condition: 'good',
    originalPrice: '', sellingPrice: '', isNegotiable: false,
  });

 useEffect(() => {
  miscAPI.getCategories()
    .then(({ data }) => {
      setCategories(data?.categories || []);
    })
    .catch((err) => {
      console.error(err);
      setCategories([]);
    });
}, []);
  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    setImages((prev) => [...prev, ...files]);
  };

  const handleScan = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('image', file);
    try {
      const { data } = await booksAPI.scanBook(formData);
      setForm((prev) => ({
        ...prev,
        title: data.title || prev.title,
        author: data.author || prev.author,
        isbn: data.isbn || prev.isbn,
        publisher: data.publisher || prev.publisher,
      }));
      toast.success(data.message || 'Scan complete');
    } catch {
      toast.error('OCR scan failed');
    }
  };

  const getPriceSuggestion = async () => {
    if (!form.originalPrice || !form.condition) return;
    try {
      const { data } = await booksAPI.getPriceSuggestion({
        originalPrice: form.originalPrice,
        condition: form.condition,
        edition: form.edition,
        category: form.category,
      });
      setPriceSuggestion(data);
      setForm((prev) => ({ ...prev, sellingPrice: data.suggestedPrice }));
      toast.success(`AI suggests ₹${data.suggestedPrice}`);
    } catch {
      toast.error('Could not get price suggestion');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData();
    Object.entries(form).forEach(([key, val]) => formData.append(key, val));
    images.forEach((img) => formData.append('images', img));

    try {
      const { data } = await booksAPI.create(formData);
toast.success('Book listed successfully!');

// navigate(`/books/${data.book._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to list book');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-2">Sell a Book</h1>
      <p className="text-gray-600 dark:text-gray-400 mb-8">List your book and reach thousands of students</p>

      <div className="card p-6 mb-6">
        <h3 className="font-semibold flex items-center gap-2 mb-4"><FaCamera /> Quick Scan (OCR)</h3>
        <label className="flex items-center justify-center gap-2 p-6 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg cursor-pointer hover:border-primary-500 transition">
          <FaUpload /> Upload book cover to auto-fill details
          <input type="file" accept="image/*" className="hidden" onChange={handleScan} />
        </label>
      </div>

      <form onSubmit={handleSubmit} className="card p-6 space-y-5">
        <div>
          <label className="block text-sm font-medium mb-1">Book Images</label>
          <input type="file" accept="image/*" multiple onChange={handleImageChange} className="input-field" />
          {images.length > 0 && <p className="text-sm text-gray-500 mt-1">{images.length} image(s) selected</p>}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium mb-1">Title *</label>
            <input className="input-field" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Author *</label>
            <input className="input-field" value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} required />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Publisher</label>
            <input className="input-field" value={form.publisher} onChange={(e) => setForm({ ...form, publisher: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">ISBN</label>
            <input className="input-field" value={form.isbn} onChange={(e) => setForm({ ...form, isbn: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Edition</label>
            <input className="input-field" value={form.edition} onChange={(e) => setForm({ ...form, edition: e.target.value })} placeholder="e.g. 7th Edition 2020" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Category *</label>
            <select className="input-field" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} required>
            <option value="">Select</option>
<option value="Engineering">Engineering</option>
<option value="Medical">Medical</option>
<option value="Commerce">Commerce</option>
<option value="Programming">Programming</option>
<option value="Science">Science</option>
<option value="Novel">Novel</option>
<option value="Self Help">Self Help</option>
<option value="Competitive Exams">Competitive Exams</option>
<option value="School">School</option>
<option value="Other">Other</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Condition *</label>
            <select className="input-field" value={form.condition} onChange={(e) => setForm({ ...form, condition: e.target.value })} required>
              {['new', 'like_new', 'good', 'fair', 'poor'].map((c) => <option key={c} value={c}>{c.replace('_', ' ')}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Original Price (₹) *</label>
            <input type="number" className="input-field" value={form.originalPrice} onChange={(e) => setForm({ ...form, originalPrice: e.target.value })} required min="0" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Selling Price (₹) *</label>
            <div className="flex gap-2">
              <input type="number" className="input-field" value={form.sellingPrice} onChange={(e) => setForm({ ...form, sellingPrice: e.target.value })} required min="0" />
              <button type="button" onClick={getPriceSuggestion} className="btn-secondary flex items-center gap-1 whitespace-nowrap">
                <FaMagic /> AI Price
              </button>
            </div>
            {priceSuggestion && (
              <p className="text-xs text-primary-600 mt-1">
                Range: ₹{priceSuggestion.priceRange?.min} - ₹{priceSuggestion.priceRange?.max}
              </p>
            )}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Description</label>
          <textarea className="input-field" rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </div>

        <label className="flex items-center gap-2">
          <input type="checkbox" checked={form.isNegotiable} onChange={(e) => setForm({ ...form, isNegotiable: e.target.checked })} />
          <span className="text-sm">Price is negotiable</span>
        </label>

        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? 'Listing...' : 'List Book for Sale'}
        </button>
      </form>
    </div>
  );
}
