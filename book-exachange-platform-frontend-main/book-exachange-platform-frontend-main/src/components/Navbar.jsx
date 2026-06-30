import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { FaBook, FaHeart, FaShoppingCart, FaExchangeAlt, FaComments, FaBell, FaUser, FaMoon, FaSun, FaBars, FaTimes } from 'react-icons/fa';
import { toggleTheme } from '../redux/slices/themeSlice';
import { logout } from '../redux/slices/authSlice';
import { useState } from 'react';

export default function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useSelector((s) => s.auth);
  const { darkMode } = useSelector((s) => s.theme);
  const { unreadCount } = useSelector((s) => s.notifications);
  const { items: cartItems } = useSelector((s) => s.cart);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const navLinks = [
    { to: '/marketplace', label: 'Marketplace', icon: FaBook },
    { to: '/exchange', label: 'Exchange', icon: FaExchangeAlt, auth: true },
    { to: '/wishlist', label: 'Wishlist', icon: FaHeart, auth: true },
    { to: '/chat', label: 'Chat', icon: FaComments, auth: true },
    { to: '/orders', label: 'Orders', icon: FaShoppingCart, auth: true },
  ];

  return (
    <nav className="sticky top-0 z-50 bg-white/95 dark:bg-gray-900/95 backdrop-blur border-b border-gray-200 dark:border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2">
            <span className="text-2xl">📚</span>
            <span className="text-xl font-bold text-primary-600">BookBridge</span>
          </Link>

          <div className="hidden md:flex items-center gap-1">
            {navLinks.filter((l) => !l.auth || isAuthenticated).map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition"
              >
                <Icon className="text-sm" /> {label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => dispatch(toggleTheme())}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition"
              aria-label="Toggle theme"
            >
              {darkMode ? <FaSun className="text-accent-400" /> : <FaMoon />}
            </button>

            {isAuthenticated ? (
              <>
                <Link to="/notifications" className="relative p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
                  <FaBell />
                  {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </Link>

                {cartItems.length > 0 && (
                  <Link to="/checkout" className="relative p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
                    <FaShoppingCart />
                    <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-primary-600 text-white text-xs rounded-full flex items-center justify-center">
                      {cartItems.length}
                    </span>
                  </Link>
                )}

                <div className="relative group">
                  <button className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
                    <div className="w-8 h-8 rounded-full bg-primary-600 text-white flex items-center justify-center text-sm font-medium">
                      {user?.name?.[0]?.toUpperCase()}
                    </div>
                  </button>
                  <div className="absolute right-0 mt-1 w-48 py-2 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
                    <Link to="/profile" className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700">
                      <FaUser /> Profile
                    </Link>
                    <Link to="/sell" className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700">
                      <FaBook /> Sell Book
                    </Link>
                    {user?.role === 'admin' && (
                      <Link to="/admin" className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700">
                        Admin Dashboard
                      </Link>
                    )}
                    <hr className="my-1 border-gray-200 dark:border-gray-700" />
                    <button onClick={handleLogout} className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100 dark:hover:bg-gray-700">
                      Logout
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Link to="/login" className="btn-outline text-sm py-1.5">Login</Link>
                <Link to="/register" className="btn-primary text-sm py-1.5">Register</Link>
              </div>
            )}

            <button className="md:hidden p-2" onClick={() => setMobileOpen(!mobileOpen)}>
              {mobileOpen ? <FaTimes /> : <FaBars />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="md:hidden py-4 border-t border-gray-200 dark:border-gray-800">
            {navLinks.filter((l) => !l.auth || isAuthenticated).map(({ to, label }) => (
              <Link key={to} to={to} onClick={() => setMobileOpen(false)} className="block px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg">
                {label}
              </Link>
            ))}
            {!isAuthenticated && (
              <div className="flex gap-2 px-4 mt-4">
                <Link to="/login" className="btn-outline flex-1 text-center text-sm">Login</Link>
                <Link to="/register" className="btn-primary flex-1 text-center text-sm">Register</Link>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
