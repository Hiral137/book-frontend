import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchUser } from '../redux/slices/authSlice';
import { initTheme } from '../redux/slices/themeSlice';
import { fetchUnreadCount } from '../redux/slices/notificationSlice';
import { getSocket } from '../services/socket';
import { addNotification } from '../redux/slices/notificationSlice';

export default function useAppInit() {
  const dispatch = useDispatch();
  const { token, isAuthenticated } = useSelector((s) => s.auth);

  useEffect(() => {
    dispatch(initTheme());
    if (token) {
      dispatch(fetchUser());
    }
  }, [dispatch, token]);

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchUnreadCount());
      const socket = getSocket();
      if (socket) {
        socket.on('notification', (notification) => {
          dispatch(addNotification(notification));
        });
      }
    }
  }, [dispatch, isAuthenticated]);
}
