import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { exchangeAPI, booksAPI } from '../services/apiServices';
import toast from 'react-hot-toast';

const statusColors = {
  request_sent: 'bg-gray-100 text-gray-700',
  pending: 'bg-yellow-100 text-yellow-700',
  accepted: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
  completed: 'bg-blue-100 text-blue-700',
  cancelled: 'bg-gray-100 text-gray-500',
};

export default function ExchangeCenter() {
  const [searchParams] = useSearchParams();
  const [exchanges, setExchanges] = useState([]);
  const [myBooks, setMyBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ requestedBookId: searchParams.get('book') || '', offeredBookId: '', message: '' });
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    loadData();
  }, [filter]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [exRes, booksRes] = await Promise.all([
        exchangeAPI.getAll({ type: filter === 'all' ? undefined : filter }),
        booksAPI.getMyListings(),
      ]);
      setExchanges(exRes.data.exchanges);
      setMyBooks(booksRes.data.books.filter((b) => b.status === 'available'));
    } catch {
      toast.error('Failed to load exchanges');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await exchangeAPI.create(form);
      toast.success('Exchange request sent!');
      setShowForm(false);
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  const handleRespond = async (id, action) => {
    try {
      await exchangeAPI.respond(id, { action, rejectionReason: action === 'reject' ? 'Not interested' : undefined });
      toast.success(action === 'accept' ? 'Exchange accepted!' : 'Exchange rejected');
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  const handleComplete = async (id) => {
    try {
      await exchangeAPI.complete(id);
      toast.success('Exchange completed!');
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Exchange Center</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Trade books with other students</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary">New Exchange</button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="card p-6 mb-8 space-y-4">
          <div>
            <label className="text-sm font-medium">Book you want (ID)</label>
            <input className="input-field mt-1" value={form.requestedBookId} onChange={(e) => setForm({ ...form, requestedBookId: e.target.value })} required placeholder="Book ID from marketplace" />
          </div>
          <div>
            <label className="text-sm font-medium">Book you're offering</label>
            <select className="input-field mt-1" value={form.offeredBookId} onChange={(e) => setForm({ ...form, offeredBookId: e.target.value })} required>
              <option value="">Select your book</option>
              {myBooks.map((b) => <option key={b._id} value={b._id}>{b.title} - ₹{b.sellingPrice}</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium">Message</label>
            <textarea className="input-field mt-1" rows={2} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
          </div>
          <div className="flex gap-2">
            <button type="submit" className="btn-primary">Send Request</button>
            <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
          </div>
        </form>
      )}

      <div className="flex gap-2 mb-6">
        {['all', 'sent', 'received'].map((f) => (
          <button key={f} onClick={() => setFilter(f)} className={`px-4 py-2 rounded-lg text-sm capitalize ${filter === f ? 'bg-primary-600 text-white' : 'bg-gray-100 dark:bg-gray-800'}`}>
            {f}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-4">{[1,2,3].map((i) => <div key={i} className="skeleton h-32 rounded-xl" />)}</div>
      ) : exchanges.length === 0 ? (
        <div className="text-center py-16 text-gray-500">No exchange requests yet</div>
      ) : (
        <div className="space-y-4">
          {exchanges.map((ex) => (
            <div key={ex._id} className="card p-6">
              <div className="flex items-center justify-between mb-4">
                <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${statusColors[ex.status]}`}>{ex.status.replace('_', ' ')}</span>
                <span className="text-sm text-gray-500">{new Date(ex.createdAt).toLocaleDateString()}</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                  <p className="text-xs text-gray-500 mb-1">Requested</p>
                  <p className="font-medium">{ex.requestedBook?.title}</p>
                  <p className="text-sm text-primary-600">₹{ex.requestedBook?.sellingPrice}</p>
                </div>
                <div className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                  <p className="text-xs text-gray-500 mb-1">Offered</p>
                  <p className="font-medium">{ex.offeredBook?.title}</p>
                  <p className="text-sm text-primary-600">₹{ex.offeredBook?.sellingPrice}</p>
                </div>
              </div>
              {ex.message && <p className="mt-3 text-sm text-gray-600 dark:text-gray-400">"{ex.message}"</p>}
              <div className="flex gap-2 mt-4">
                {['pending', 'request_sent'].includes(ex.status) && ex.recipient && (
                  <>
                    <button onClick={() => handleRespond(ex._id, 'accept')} className="btn-primary text-sm">Accept</button>
                    <button onClick={() => handleRespond(ex._id, 'reject')} className="btn-secondary text-sm">Reject</button>
                  </>
                )}
                {ex.status === 'accepted' && (
                  <button onClick={() => handleComplete(ex._id)} className="btn-primary text-sm">Mark Complete</button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
