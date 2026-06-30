import { useState } from 'react';
import { useSelector } from 'react-redux';
import { usersAPI, authAPI, booksAPI } from '../services/apiServices';
import toast from 'react-hot-toast';
import { FaUser, FaBook } from 'react-icons/fa';

export default function Profile() {
  const { user } = useSelector((s) => s.auth);
  const [tab, setTab] = useState('profile');
  const [form, setForm] = useState({
    name: user?.name || '', mobile: user?.mobile || '',
    branch: user?.branch || '', semester: user?.semester || '',
    city: user?.city || '', state: user?.state || '',
  });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });
  const [myBooks, setMyBooks] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadMyBooks = async () => {
    try {
      const { data } = await booksAPI.getMyListings();
      setMyBooks(data.books);
    } catch { /* ignore */ }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await usersAPI.updateProfile(form);
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    try {
      await authAPI.changePassword(passwords);
      toast.success('Password changed');
      setPasswords({ currentPassword: '', newPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('image', file);
    try {
      await usersAPI.uploadPhoto(formData);
      toast.success('Photo updated');
    } catch {
      toast.error('Upload failed');
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center gap-4 mb-8">
        <div className="relative">
          <div className="w-20 h-20 rounded-full bg-primary-600 text-white flex items-center justify-center text-2xl font-bold">
            {user?.profilePhoto ? (
              <img src={user.profilePhoto} alt="" className="w-full h-full rounded-full object-cover" />
            ) : user?.name?.[0]?.toUpperCase()}
          </div>
          <label className="absolute bottom-0 right-0 w-7 h-7 bg-white dark:bg-gray-800 rounded-full flex items-center justify-center cursor-pointer shadow border">
            <FaUser className="text-xs" />
            <input type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
          </label>
        </div>
        <div>
          <h1 className="text-2xl font-bold">{user?.name}</h1>
          <p className="text-gray-500">{user?.email}</p>
          {user?.branch && <p className="text-sm text-gray-400">{user.branch} • Sem {user.semester}</p>}
        </div>
      </div>

      <div className="flex gap-2 mb-6">
        {['profile', 'password', 'listings'].map((t) => (
          <button key={t} onClick={() => { setTab(t); if (t === 'listings') loadMyBooks(); }} className={`px-4 py-2 rounded-lg text-sm capitalize ${tab === t ? 'bg-primary-600 text-white' : 'bg-gray-100 dark:bg-gray-800'}`}>
            {t}
          </button>
        ))}
      </div>

      {tab === 'profile' && (
        <form onSubmit={handleUpdateProfile} className="card p-6 space-y-4">
          {['name', 'mobile', 'branch', 'city', 'state'].map((field) => (
            <div key={field}>
              <label className="text-sm font-medium capitalize">{field}</label>
              <input className="input-field mt-1" value={form[field]} onChange={(e) => setForm({ ...form, [field]: e.target.value })} />
            </div>
          ))}
          <div>
            <label className="text-sm font-medium">Semester</label>
            <select className="input-field mt-1" value={form.semester} onChange={(e) => setForm({ ...form, semester: e.target.value })}>
              {[1,2,3,4,5,6,7,8].map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <button type="submit" disabled={loading} className="btn-primary">Save Changes</button>
        </form>
      )}

      {tab === 'password' && (
        <form onSubmit={handleChangePassword} className="card p-6 space-y-4">
          <div>
            <label className="text-sm font-medium">Current Password</label>
            <input type="password" className="input-field mt-1" value={passwords.currentPassword} onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })} required />
          </div>
          <div>
            <label className="text-sm font-medium">New Password</label>
            <input type="password" className="input-field mt-1" value={passwords.newPassword} onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })} required minLength={6} />
          </div>
          <button type="submit" className="btn-primary">Change Password</button>
        </form>
      )}

      {tab === 'listings' && (
        <div className="space-y-3">
          {myBooks.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No listings yet</p>
          ) : myBooks.map((book) => (
            <div key={book._id} className="card p-4 flex items-center gap-4">
              <FaBook className="text-primary-600" />
              <div className="flex-1">
                <p className="font-medium">{book.title}</p>
                <p className="text-sm text-gray-500">₹{book.sellingPrice} • {book.status}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
