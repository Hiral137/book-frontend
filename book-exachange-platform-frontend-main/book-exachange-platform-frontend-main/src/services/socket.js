import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'https://book-exchange-platform-backend.onrender.com';

let socket = null;

export const initSocket = (token) => {
  if (socket?.connected) return socket;

  socket = io(SOCKET_URL, {
    auth: { token },
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionAttempts: 5,
  });

  return socket;
};

export const getSocket = () => socket;

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export const joinChat = (chatId) => socket?.emit('join_chat', chatId);
export const leaveChat = (chatId) => socket?.emit('leave_chat', chatId);
export const sendTyping = (chatId, isTyping) => socket?.emit('typing', { chatId, isTyping });
