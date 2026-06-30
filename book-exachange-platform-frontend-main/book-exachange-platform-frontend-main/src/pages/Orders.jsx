import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ordersAPI } from '../services/apiServices';
import toast from 'react-hot-toast';

const statusColors = {
  pending: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-blue-100 text-blue-800',
  shipped: 'bg-purple-100 text-purple-800',
  delivered: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
};

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [role, setRole] = useState('buyer');
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadOrders(); }, [role]);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const { data } = await ordersAPI.getAll({ role });
      setOrders(data.orders);
    } catch {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (id) => {
    if (!confirm('Cancel this order?')) return;
    try {
      await ordersAPI.cancel(id, 'Cancelled by user');
      toast.success('Order cancelled');
      loadOrders();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      await ordersAPI.updateStatus(id, { status, note: `Status updated to ${status}` });
      toast.success('Status updated');
      loadOrders();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">My Orders</h1>

      <div className="flex gap-2 mb-6">
        {['buyer', 'seller'].map((r) => (
          <button key={r} onClick={() => setRole(r)} className={`px-4 py-2 rounded-lg text-sm capitalize ${role === r ? 'bg-primary-600 text-white' : 'bg-gray-100 dark:bg-gray-800'}`}>
            As {r}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-4">{[1,2,3].map((i) => <div key={i} className="skeleton h-32 rounded-xl" />)}</div>
      ) : orders.length === 0 ? (
        <div className="text-center py-16 text-gray-500">
          <p>No orders yet</p>
          <Link to="/marketplace" className="btn-primary inline-block mt-4">Start Shopping</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order._id} className="card p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="font-medium">{order.orderNumber}</p>
                  <p className="text-sm text-gray-500">{new Date(order.createdAt).toLocaleDateString()}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${statusColors[order.status]}`}>{order.status}</span>
              </div>
              <div className="space-y-2">
                {order.items?.map((item, i) => (
                  <div key={i} className="flex justify-between text-sm">
                    <span>{item.title}</span>
                    <span>₹{item.price}</span>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100 dark:border-gray-700">
                <div>
                  <span className="font-bold text-lg">₹{order.totalAmount}</span>
                  <span className="text-sm text-gray-500 ml-2 capitalize">{order.deliveryMethod?.replace('_', ' ')}</span>
                </div>
                <div className="flex gap-2">
                  <Link to={`/orders/${order._id}`} className="btn-secondary text-sm">Details</Link>
                  {role === 'buyer' && ['pending', 'confirmed'].includes(order.status) && (
                    <button onClick={() => handleCancel(order._id)} className="text-sm text-red-600 hover:underline">Cancel</button>
                  )}
                  {role === 'seller' && order.status === 'confirmed' && (
                    <button onClick={() => handleUpdateStatus(order._id, 'shipped')} className="btn-primary text-sm">Mark Shipped</button>
                  )}
                  {role === 'seller' && order.status === 'shipped' && (
                    <button onClick={() => handleUpdateStatus(order._id, 'delivered')} className="btn-primary text-sm">Mark Delivered</button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
