import { useState } from 'react';
import { Link } from 'react-router-dom';
import { authAPI } from '../services/apiServices';
import toast from 'react-hot-toast';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await authAPI.forgotPassword(email);
      setSent(true);
      toast.success('Reset link sent if email exists');
    } catch {
      toast.error('Failed to send reset link');
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md card p-8">
        <h1 className="text-2xl font-bold mb-2">Forgot Password</h1>
        <p className="text-gray-600 dark:text-gray-400 text-sm mb-6">Enter your email to receive a reset link</p>
        {sent ? (
          <div className="text-center">
            <p className="text-green-600 mb-4">Check your email for the reset link.</p>
            <Link to="/login" className="text-primary-600 hover:underline">Back to Login</Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <input type="email" className="input-field" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="you@college.edu" />
            <button type="submit" className="btn-primary w-full">Send Reset Link</button>
          </form>
        )}
      </div>
    </div>
  );
}
