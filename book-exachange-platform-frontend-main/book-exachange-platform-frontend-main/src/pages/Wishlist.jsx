import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { wishlistAPI } from '../services/apiServices';
import toast from 'react-hot-toast';
import { FaHeart, FaTrash, FaBell } from 'react-icons/fa';

export default function Wishlist() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadWishlist(); }, []);

  const loadWishlist = async () => {
    try {
      const { data } = await wishlistAPI.get();
      setItems(data.wishlist?.items || []);
    } catch {
      toast.error('Failed to load wishlist');
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (bookId) => {
    try {
      await wishlistAPI.remove(bookId);
      setItems((prev) => prev.filter((i) => i.book?._id !== bookId));
      toast.success('Removed from wishlist');
    } catch {
      toast.error('Failed to remove');
    }
  };

  const toggleAlert = async (bookId) => {
    try {
      const { data } = await wishlistAPI.toggleAlert(bookId);
      setItems((prev) => prev.map((i) =>
        i.book?._id === bookId ? { ...i, notifyOnPriceDrop: data.notifyOnPriceDrop } : i
      ));
      toast.success(data.notifyOnPriceDrop ? 'Price alerts enabled' : 'Price alerts disabled');
    } catch {
      toast.error('Failed to update alert');
    }
  };

  if (loading) return <div className="max-w-5xl mx-auto px-4 py-8"><div className="skeleton h-64 rounded-xl" /></div>;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8 flex items-center gap-2"><FaHeart className="text-red-500" /> My Wishlist</h1>

      {items.length === 0 ? (
        <div className="text-center py-16">
          <FaHeart className="text-4xl text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">Your wishlist is empty</p>
          <Link to="/marketplace" className="btn-primary inline-block mt-4">Browse Books</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map(({ book, priceAtAdd, notifyOnPriceDrop }) => (
            <div key={book._id} className="card p-4 flex items-center gap-4">
              <img src={book.images?.[0]?.url || 'https://placehold.co/80x100'} alt="" className="w-16 h-20 object-cover rounded-lg" />
              <div className="flex-1">
                <Link to={`/books/${book._id}`} className="font-medium hover:text-primary-600">{book.title}</Link>
                <p className="text-sm text-gray-500">{book.author}</p>
                <div className="flex items-center gap-3 mt-1">
                  <span className="font-bold text-primary-600">₹{book.sellingPrice}</span>
                  {priceAtAdd > book.sellingPrice && (
                    <span className="text-xs text-green-600">↓ from ₹{priceAtAdd}</span>
                  )}
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => toggleAlert(book._id)} className={`p-2 rounded-lg ${notifyOnPriceDrop ? 'text-primary-600 bg-primary-50' : 'text-gray-400'}`} title="Price alert">
                  <FaBell />
                </button>
                <button onClick={() => handleRemove(book._id)} className="p-2 rounded-lg text-red-500 hover:bg-red-50">
                  <FaTrash />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
