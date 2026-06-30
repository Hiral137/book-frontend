import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { chatAPI } from '../services/apiServices';
import { getSocket, joinChat, leaveChat, sendTyping } from '../services/socket';
import toast from 'react-hot-toast';
import { FaPaperPlane, FaImage } from 'react-icons/fa';

export default function Chat() {
  const { chatId } = useParams();
  const navigate = useNavigate();
  const [chats, setChats] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [typing, setTyping] = useState(null);
  const messagesEndRef = useRef(null);
  const typingTimeout = useRef(null);

  useEffect(() => {
    chatAPI.getAll().then(({ data }) => {
      setChats(data.chats);
      if (chatId) {
        const chat = data.chats.find((c) => c._id === chatId);
        if (chat) selectChat(chat);
      }
    }).catch(() => toast.error('Failed to load chats'));
  }, [chatId]);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    socket.on('new_message', ({ chatId: cid, message }) => {
      if (activeChat?._id === cid) {
        setMessages((prev) => [...prev, message]);
      }
    });

    socket.on('typing', ({ chatId: cid, userName, isTyping }) => {
      if (activeChat?._id === cid) {
        setTyping(isTyping ? userName : null);
      }
    });

    return () => {
      socket.off('new_message');
      socket.off('typing');
    };
  }, [activeChat]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const selectChat = async (chat) => {
    if (activeChat) leaveChat(activeChat._id);
    setActiveChat(chat);
    joinChat(chat._id);
    navigate(`/chat/${chat._id}`, { replace: true });
    try {
      const { data } = await chatAPI.getMessages(chat._id);
      setMessages(data.chat.messages || []);
    } catch {
      toast.error('Failed to load messages');
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeChat) return;
    try {
      await chatAPI.sendMessage(activeChat._id, { content: newMessage });
      setNewMessage('');
      sendTyping(activeChat._id, false);
    } catch {
      toast.error('Failed to send message');
    }
  };

  const handleTyping = (value) => {
    setNewMessage(value);
    if (activeChat) {
      sendTyping(activeChat._id, true);
      clearTimeout(typingTimeout.current);
      typingTimeout.current = setTimeout(() => sendTyping(activeChat._id, false), 2000);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Messages</h1>
      <div className="card flex h-[calc(100vh-220px)] min-h-[500px] overflow-hidden">
        <div className="w-full md:w-1/3 border-r border-gray-200 dark:border-gray-700 overflow-y-auto">
          {chats.length === 0 ? (
            <p className="p-4 text-gray-500 text-sm">No conversations yet</p>
          ) : (
            chats.map((chat) => (
              <button
                key={chat._id}
                onClick={() => selectChat(chat)}
                className={`w-full text-left p-4 border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition ${activeChat?._id === chat._id ? 'bg-primary-50 dark:bg-primary-900/20' : ''}`}
              >
                <p className="font-medium text-sm truncate">
                  {chat.participants?.map((p) => p.name).join(', ')}
                </p>
                <p className="text-xs text-gray-500 truncate mt-1">{chat.lastMessage}</p>
                {chat.book && <p className="text-xs text-primary-600 mt-1 truncate">Re: {chat.book.title}</p>}
              </button>
            ))
          )}
        </div>

        <div className="hidden md:flex flex-1 flex-col">
          {activeChat ? (
            <>
              <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                <p className="font-medium">{activeChat.participants?.map((p) => p.name).join(' & ')}</p>
                {activeChat.book && <p className="text-sm text-gray-500">About: {activeChat.book.title}</p>}
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages.map((msg, i) => (
                  <div key={i} className={`flex ${msg.sender === activeChat.participants?.[0]?._id ? 'justify-start' : 'justify-end'}`}>
                    <div className={`max-w-[70%] px-4 py-2 rounded-2xl text-sm ${msg.messageType === 'image' ? 'p-1' : ''} bg-gray-100 dark:bg-gray-700`}>
                      {msg.messageType === 'image' ? (
                        <img src={msg.imageUrl} alt="" className="rounded-xl max-w-full" />
                      ) : (
                        msg.content
                      )}
                    </div>
                  </div>
                ))}
                {typing && <p className="text-xs text-gray-500">{typing} is typing...</p>}
                <div ref={messagesEndRef} />
              </div>
              <form onSubmit={handleSend} className="p-4 border-t border-gray-200 dark:border-gray-700 flex gap-2">
                <input
                  className="input-field flex-1"
                  placeholder="Type a message..."
                  value={newMessage}
                  onChange={(e) => handleTyping(e.target.value)}
                />
                <button type="submit" className="btn-primary px-4"><FaPaperPlane /></button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-gray-500">
              Select a conversation to start chatting
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
