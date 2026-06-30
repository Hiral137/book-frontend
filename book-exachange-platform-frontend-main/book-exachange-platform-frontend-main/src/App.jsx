import { Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import MainLayout from './layouts/MainLayout';
import { ProtectedRoute, GuestRoute } from './components/ProtectedRoute';
import useAppInit from './hooks/useAppInit';

import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import Marketplace from './pages/Marketplace';
import BookDetails from './pages/BookDetails';
import SellBook from './pages/SellBook';
import ExchangeCenter from './pages/ExchangeCenter';
import Chat from './pages/Chat';
import Wishlist from './pages/Wishlist';
import Orders from './pages/Orders';
import Notifications from './pages/Notifications';
import Profile from './pages/Profile';
import AdminDashboard from './pages/AdminDashboard';
import Checkout from './pages/Checkout';

export default function App() {
  useAppInit();

  return (
    <>
      <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
      <Routes>
        <Route element={<MainLayout />}>
          <Route index element={<Home />} />
          <Route path="marketplace" element={<Marketplace />} />
          <Route path="books/:id" element={<BookDetails />} />
          <Route path="login" element={<GuestRoute><Login /></GuestRoute>} />
          <Route path="register" element={<GuestRoute><Register /></GuestRoute>} />
          <Route path="forgot-password" element={<GuestRoute><ForgotPassword /></GuestRoute>} />
          <Route path="sell" element={<ProtectedRoute><SellBook /></ProtectedRoute>} />
          <Route path="exchange" element={<ProtectedRoute><ExchangeCenter /></ProtectedRoute>} />
          <Route path="chat/:chatId?" element={<ProtectedRoute><Chat /></ProtectedRoute>} />
          <Route path="wishlist" element={<ProtectedRoute><Wishlist /></ProtectedRoute>} />
          <Route path="orders/:id?" element={<ProtectedRoute><Orders /></ProtectedRoute>} />
          <Route path="notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />
          <Route path="profile/:id?" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
          <Route path="admin" element={<ProtectedRoute adminOnly><AdminDashboard /></ProtectedRoute>} />
        </Route>
      </Routes>
    </>
  );
}
