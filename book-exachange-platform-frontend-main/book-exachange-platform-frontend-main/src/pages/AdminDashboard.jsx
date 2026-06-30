import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useDispatch } from 'react-redux';
import { adminAPI } from '../services/apiServices';
import toast from 'react-hot-toast';

export default function AdminDashboard() {
  const { user } = useSelector((s) => s.auth);
  const [stats, setStats] = useState(null);
  const [analytics, setAnalytics] = useState([]);
  const [pendingBooks, setPendingBooks] = useState([]);
  const [users, setUsers] = useState([]);
  const [reports, setReports] = useState([]);
  const [tab, setTab] = useState('overview');

  useEffect(() => {
    if (user?.role === 'admin') loadDashboard();
  }, [user]);

  const loadDashboard = async () => {
    try {
      const [statsRes, analyticsRes] = await Promise.all([
        adminAPI.getDashboard(),
        adminAPI.getAnalytics(),
      ]);
      setStats(statsRes.data.stats);
      setAnalytics(analyticsRes.data.analytics);
    } catch { toast.error('Failed to load dashboard'); }
  };

  const loadTab = async (t) => {
    setTab(t);
    try {
      if (t === 'books') {
        const { data } = await adminAPI.getPendingBooks();
        setPendingBooks(data.books);
      } else if (t === 'users') {
        const { data } = await adminAPI.getUsers();
        setUsers(data.users);
      } else if (t === 'reports') {
        const { data } = await adminAPI.getReports();
        setReports(data.reports);
      }
    } catch { toast.error('Failed to load data'); }
  };

  const handleApprove = async (id) => {
    await adminAPI.approveBook(id);
    toast.success('Book approved');
    loadTab('books');
  };

  const handleReject = async (id) => {
    const reason = prompt('Rejection reason:');
    if (!reason) return;
    await adminAPI.rejectBook(id, reason);
    toast.success('Book rejected');
    loadTab('books');
  };

  const handleSuspend = async (id) => {
    const reason = prompt('Suspension reason:');
    if (!reason) return;
    await adminAPI.suspendUser(id, reason);
    toast.success('User suspended');
    loadTab('users');
  };

  if (user?.role !== 'admin') {
    return <div className="text-center py-16 text-red-500">Access denied. Admin only.</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Admin Dashboard</h1>

      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Users', value: stats.totalUsers },
            { label: 'Active Users', value: stats.activeUsers },
            { label: 'Books Sold', value: stats.booksSold },
            { label: 'Revenue', value: `₹${stats.revenue?.toLocaleString()}` },
            { label: 'Total Books', value: stats.totalBooks },
            { label: 'Pending Approval', value: stats.pendingBooks },
            { label: 'Exchanged', value: stats.booksExchanged },
            { label: 'Pending Reports', value: stats.pendingReports },
          ].map(({ label, value }) => (
            <div key={label} className="card p-4">
              <p className="text-sm text-gray-500">{label}</p>
              <p className="text-2xl font-bold mt-1">{value}</p>
            </div>
          ))}
        </div>
      )}

      {analytics.length > 0 && (
        <div className="card p-6 mb-8">
          <h3 className="font-semibold mb-4">6-Month Analytics</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b"><th className="text-left py-2">Month</th><th className="text-right py-2">Orders</th><th className="text-right py-2">Revenue</th><th className="text-right py-2">New Users</th></tr></thead>
              <tbody>
                {analytics.map((a) => (
                  <tr key={a.month} className="border-b border-gray-100 dark:border-gray-700">
                    <td className="py-2">{a.month}</td>
                    <td className="text-right">{a.orders}</td>
                    <td className="text-right">₹{a.revenue?.toLocaleString()}</td>
                    <td className="text-right">{a.newUsers}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="flex gap-2 mb-6">
        {['overview', 'books', 'users', 'reports'].map((t) => (
          <button key={t} onClick={() => loadTab(t)} className={`px-4 py-2 rounded-lg text-sm capitalize ${tab === t ? 'bg-primary-600 text-white' : 'bg-gray-100 dark:bg-gray-800'}`}>{t}</button>
        ))}
      </div>

      {tab === 'books' && (
        <div className="space-y-3">
          {pendingBooks.map((book) => (
            <div key={book._id} className="card p-4 flex items-center justify-between">
              <div>
                <p className="font-medium">{book.title}</p>
                <p className="text-sm text-gray-500">by {book.seller?.name} • ₹{book.sellingPrice}</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => handleApprove(book._id)} className="btn-primary text-sm">Approve</button>
                <button onClick={() => handleReject(book._id)} className="btn-secondary text-sm">Reject</button>
              </div>
            </div>
          ))}
          {pendingBooks.length === 0 && <p className="text-gray-500 text-center py-8">No pending books</p>}
        </div>
      )}

      {tab === 'users' && (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-gray-700"><tr><th className="text-left p-3">Name</th><th className="text-left p-3">Email</th><th className="text-left p-3">Role</th><th className="p-3">Actions</th></tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id} className="border-t border-gray-100 dark:border-gray-700">
                  <td className="p-3">{u.name}</td>
                  <td className="p-3">{u.email}</td>
                  <td className="p-3 capitalize">{u.role}</td>
                  <td className="p-3">
                    {!u.isSuspended ? (
                      <button onClick={() => handleSuspend(u._id)} className="text-red-600 text-xs hover:underline">Suspend</button>
                    ) : (
                      <span className="text-red-500 text-xs">Suspended</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'reports' && (
        <div className="space-y-3">
          {reports.map((r) => (
            <div key={r._id} className="card p-4">
              <div className="flex justify-between">
                <span className="text-xs px-2 py-1 bg-gray-100 rounded capitalize">{r.type}</span>
                <span className="text-xs text-gray-500">{r.status}</span>
              </div>
              <p className="mt-2 text-sm">{r.reason}</p>
              <p className="text-xs text-gray-500 mt-1">By {r.reporter?.name}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
