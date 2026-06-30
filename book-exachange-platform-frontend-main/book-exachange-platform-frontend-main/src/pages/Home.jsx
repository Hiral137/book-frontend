import { Link } from 'react-router-dom';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchBooks } from '../redux/slices/booksSlice';
import BookCard from '../components/BookCard';
import { BookGridSkeleton } from '../components/Skeleton';
import { FaSearch, FaExchangeAlt, FaShieldAlt, FaRupeeSign } from 'react-icons/fa';

export default function Home() {
  const dispatch = useDispatch();
  const { books, loading } = useSelector((s) => s.books);
  const { isAuthenticated } = useSelector((s) => s.auth);

  useEffect(() => {
    dispatch(fetchBooks({ limit: 8, sort: 'newest' }));
  }, [dispatch]);

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-primary-600 via-primary-700 to-primary-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight">
              Buy, Sell & Exchange Books with Fellow Students
            </h1>
            <p className="mt-6 text-lg md:text-xl text-primary-100">
              Skip the middlemen. Connect directly with students on your campus. Save up to 70% on textbooks.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link to="/marketplace" className="bg-white text-primary-700 font-semibold px-6 py-3 rounded-lg hover:bg-primary-50 transition">
                Browse Books
              </Link>
              {isAuthenticated ? (
                <Link to="/sell" className="border-2 border-white text-white font-semibold px-6 py-3 rounded-lg hover:bg-white/10 transition">
                  Sell Your Books
                </Link>
              ) : (
                <Link to="/register" className="border-2 border-white text-white font-semibold px-6 py-3 rounded-lg hover:bg-white/10 transition">
                  Get Started Free
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 bg-white dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              { icon: FaRupeeSign, title: 'Best Prices', desc: 'Students set their own prices. No store markup.' },
              { icon: FaExchangeAlt, title: 'Book Exchange', desc: 'Trade books you don\'t need for ones you do.' },
              { icon: FaSearch, title: 'AI Search', desc: 'Find books using natural language queries.' },
              { icon: FaShieldAlt, title: 'Trusted Sellers', desc: 'Ratings, reviews, and trust scores.' },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="text-center p-6">
                <div className="w-14 h-14 mx-auto bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center">
                  <Icon className="text-2xl text-primary-600" />
                </div>
                <h3 className="mt-4 font-semibold text-lg">{title}</h3>
                <p className="mt-2 text-gray-600 dark:text-gray-400 text-sm">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Recent Books */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl md:text-3xl font-bold">Recently Listed Books</h2>
            <Link to="/marketplace" className="text-primary-600 hover:text-primary-700 font-medium">
              View All →
            </Link>
          </div>
          {loading ? (
            <BookGridSkeleton count={4} />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {books.map((book) => (
                <BookCard key={book._id} book={book} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-primary-600 text-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold">Ready to declutter your bookshelf?</h2>
          <p className="mt-4 text-primary-100">List your books in minutes. Reach thousands of students on your campus.</p>
          <Link to={isAuthenticated ? '/sell' : '/register'} className="inline-block mt-8 bg-white text-primary-700 font-semibold px-8 py-3 rounded-lg hover:bg-primary-50 transition">
            Start Selling
          </Link>
        </div>
      </section>
    </div>
  );
}
