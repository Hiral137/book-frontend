import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchBook, clearCurrentBook } from '../redux/slices/booksSlice';
import { addToCart } from '../redux/slices/cartSlice';
import { chatAPI, wishlistAPI, reviewsAPI } from '../services/apiServices';
import { PageSkeleton } from '../components/Skeleton';
import toast from 'react-hot-toast';
import { FaStar, FaHeart, FaShoppingCart, FaComments, FaExchangeAlt, FaMapMarkerAlt } from 'react-icons/fa';

const conditionLabels = { new: 'New', like_new: 'Like New', good: 'Good', fair: 'Fair', poor: 'Poor' };

export default function BookDetails() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { currentBook: book, loading } = useSelector((s) => s.books);
  const { isAuthenticated, user } = useSelector((s) => s.auth);
  const [reviews, setReviews] = useState([]);
  const [selectedImage, setSelectedImage] = useState(0);

  useEffect(() => {
    dispatch(fetchBook(id));
    return () => dispatch(clearCurrentBook());
  }, [dispatch, id]);

  useEffect(() => {
    if (book?.seller?._id) {
      reviewsAPI.getSellerReviews(book.seller._id, { limit: 5 })
        .then(({ data }) => setReviews(data.reviews))
        .catch(() => {});
    }
  }, [book]);

  const handleAddToCart = () => {
    if (!isAuthenticated) { toast.error('Please login'); return; }
    dispatch(addToCart(book));
    toast.success('Added to cart');
  };

  const handleContact = async () => {
    if (!isAuthenticated) { navigate('/login'); return; }
    try {
      const { data } = await chatAPI.startWithSeller(id, `Hi, I'm interested in "${book.title}".`);
      navigate(`/chat/${data.chat._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to start chat');
    }
  };

  const handleWishlist = async () => {
    if (!isAuthenticated) { navigate('/login'); return; }
    try {
      await wishlistAPI.add(id);
      toast.success('Added to wishlist');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  if (loading || !book) return <div className="max-w-7xl mx-auto px-4 py-8"><PageSkeleton /></div>;

  const isOwner = user?._id === book.seller?._id;
  const images = book.images?.length ? book.images : [{ url: 'https://placehold.co/400x600/1e293b/94a3b8?text=No+Image' }];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <div className="aspect-[3/4] rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-800">
            <img src={images[selectedImage]?.url} alt={book.title} className="w-full h-full object-cover" />
          </div>
          {images.length > 1 && (
            <div className="flex gap-2 mt-4 overflow-x-auto">
              {images.map((img, i) => (
                <button key={i} onClick={() => setSelectedImage(i)} className={`w-16 h-20 rounded-lg overflow-hidden flex-shrink-0 border-2 ${selectedImage === i ? 'border-primary-600' : 'border-transparent'}`}>
                  <img src={img.url} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold">{book.title}</h1>
              <p className="text-lg text-gray-600 dark:text-gray-400 mt-1">by {book.author}</p>
            </div>
            <span className="px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-sm rounded-full capitalize">
              {book.status}
            </span>
          </div>

          <div className="mt-6 flex items-baseline gap-3">
            <span className="text-3xl font-bold text-primary-600">₹{book.sellingPrice}</span>
            {book.originalPrice > book.sellingPrice && (
              <span className="text-lg text-gray-400 line-through">₹{book.originalPrice}</span>
            )}
            {book.aiSuggestedPrice && (
              <span className="text-sm text-gray-500">AI suggested: ₹{book.aiSuggestedPrice}</span>
            )}
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4 text-sm">
            <div><span className="text-gray-500">Condition</span><p className="font-medium">{conditionLabels[book.condition]}</p></div>
            <div><span className="text-gray-500">Edition</span><p className="font-medium">{book.edition || 'N/A'}</p></div>
            <div><span className="text-gray-500">Publisher</span><p className="font-medium">{book.publisher || 'N/A'}</p></div>
            <div><span className="text-gray-500">ISBN</span><p className="font-medium">{book.isbn || 'N/A'}</p></div>
            {book.isNegotiable && <div className="col-span-2"><span className="text-accent-600 font-medium">Price is negotiable</span></div>}
          </div>

          {book.description && (
            <div className="mt-6">
              <h3 className="font-semibold mb-2">Description</h3>
              <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">{book.description}</p>
            </div>
          )}

          {(book.location?.city || book.branch) && (
            <div className="mt-4 flex items-center gap-2 text-sm text-gray-500">
              <FaMapMarkerAlt />
              {[book.location?.city, book.location?.state, book.branch, book.semester && `Sem ${book.semester}`].filter(Boolean).join(' • ')}
            </div>
          )}

          {!isOwner && book.status === 'available' && (
            <div className="mt-8 flex flex-wrap gap-3">
              <button onClick={handleAddToCart} className="btn-primary flex items-center gap-2"><FaShoppingCart /> Add to Cart</button>
              <button onClick={handleContact} className="btn-secondary flex items-center gap-2"><FaComments /> Contact Seller</button>
              <button onClick={handleWishlist} className="btn-outline flex items-center gap-2"><FaHeart /> Wishlist</button>
              <Link to={`/exchange?book=${book._id}`} className="btn-outline flex items-center gap-2"><FaExchangeAlt /> Exchange</Link>
            </div>
          )}

          {book.seller && (
            <div className="mt-8 card p-4">
              <h3 className="font-semibold mb-3">Seller Information</h3>
              <Link to={`/profile/${book.seller._id}`} className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-primary-100 flex items-center justify-center text-lg font-bold text-primary-600">
                  {book.seller.name?.[0]}
                </div>
                <div>
                  <p className="font-medium">{book.seller.name}</p>
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    {book.seller.averageRating > 0 && (
                      <span className="flex items-center gap-1 text-accent-500"><FaStar /> {book.seller.averageRating}</span>
                    )}
                    <span>Trust Score: {book.seller.trustScore}%</span>
                  </div>
                </div>
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
