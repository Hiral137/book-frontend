import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchNotifications, markRead, markAllRead } from '../redux/slices/notificationSlice';
import { notificationsAPI } from '../services/apiServices';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

export default function Notifications() {
  const dispatch = useDispatch();
  const { items, unreadCount } = useSelector((s) => s.notifications);

  useEffect(() => {
    dispatch(fetchNotifications());
  }, [dispatch]);

  const handleMarkRead = async (id) => {
    await notificationsAPI.markRead(id);
    dispatch(markRead(id));
  };

  const handleMarkAllRead = async () => {
    await notificationsAPI.markAllRead();
    dispatch(markAllRead());
    toast.success('All marked as read');
  };

  const getLink = (n) => {
    if (n.data?.bookId) return `/books/${n.data.bookId}`;
    if (n.data?.orderId) return `/orders/${n.data.orderId}`;
    if (n.data?.chatId) return `/chat/${n.data.chatId}`;
    if (n.data?.link) return n.data.link;
    return '#';
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Notifications {unreadCount > 0 && `(${unreadCount})`}</h1>
        {unreadCount > 0 && (
          <button onClick={handleMarkAllRead} className="text-sm text-primary-600 hover:underline">Mark all read</button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="text-center py-16 text-gray-500">No notifications</div>
      ) : (
        <div className="space-y-2">
          {items.map((n) => (
            <Link
              key={n._id}
              to={getLink(n)}
              onClick={() => !n.isRead && handleMarkRead(n._id)}
              className={`block card p-4 hover:shadow-md transition ${!n.isRead ? 'border-l-4 border-l-primary-600' : ''}`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-medium text-sm">{n.title}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{n.message}</p>
                </div>
                <span className="text-xs text-gray-400 whitespace-nowrap ml-4">
                  {new Date(n.createdAt).toLocaleDateString()}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
