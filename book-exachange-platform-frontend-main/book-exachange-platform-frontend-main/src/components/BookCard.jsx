import { Link } from 'react-router-dom';
import { FaHeart, FaStar } from 'react-icons/fa';
import { useSelector } from 'react-redux';
import { wishlistAPI } from '../services/apiServices';
import toast from 'react-hot-toast';
import { useState } from 'react';

const conditionLabels = {
  new: 'New',
  like_new: 'Like New',
  good: 'Good',
  fair: 'Fair',
  poor: 'Poor',
};

export default function BookCard({ book, onWishlistToggle }) {
  const { isAuthenticated } = useSelector((s) => s.auth);
  const [wishlisted, setWishlisted] = useState(false);

  const handleWishlist = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error('Please login to add to wishlist');
      return;
    }
    try {
      if (wishlisted) {
        await wishlistAPI.remove(book._id);
        setWishlisted(false);
        toast.success('Removed from wishlist');
      } else {
        await wishlistAPI.add(book._id);
        setWishlisted(true);
        toast.success('Added to wishlist');
      }
      onWishlistToggle?.();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  const image = book.images?.[0]?.url || 'https://placehold.co/400x600/1e293b/94a3b8?text=No+Image';

  return (
    <Link to={`/books/${book._id}`} className="card group overflow-hidden hover:shadow-lg transition-shadow">
      <div className="relative aspect-[3/4] overflow-hidden bg-gray-100 dark:bg-gray-700">
        <img
          src={image}
          alt={book.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />
        <button
          onClick={handleWishlist}
          className="absolute top-2 right-2 p-2 bg-white/90 dark:bg-gray-800/90 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <FaHeart className={wishlisted ? 'text-red-500' : 'text-gray-400'} />
        </button>
        {book.isNegotiable && (
          <span className="absolute top-2 left-2 px-2 py-0.5 bg-accent-500 text-white text-xs rounded-full">
            Negotiable
          </span>
        )}
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-gray-900 dark:text-white line-clamp-1">{book.title}</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{book.author}</p>
        <div className="flex items-center justify-between mt-3">
          <div>
            <span className="text-lg font-bold text-primary-600">₹{book.sellingPrice}</span>
            {book.originalPrice > book.sellingPrice && (
              <span className="text-sm text-gray-400 line-through ml-2">₹{book.originalPrice}</span>
            )}
          </div>
          <span className="text-xs px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded-full">
            {conditionLabels[book.condition]}
          </span>
        </div>
        {book.seller && (
          <div className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-100 dark:border-gray-700">
            <div className="w-6 h-6 rounded-full bg-primary-100 flex items-center justify-center text-xs font-medium text-primary-600">
              {book.seller.name?.[0]}
            </div>
            <span className="text-sm text-gray-600 dark:text-gray-400">{book.seller.name}</span>
            {book.seller.averageRating > 0 && (
              <span className="flex items-center gap-1 text-xs text-accent-500 ml-auto">
                <FaStar /> {book.seller.averageRating}
              </span>
            )}
          </div>
        )}
      </div>
    </Link>
  );
}
