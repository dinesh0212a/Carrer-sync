import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext();
const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000';

export const SocketProvider = ({ children }) => {
  const { token } = useAuth();
  const socketRef = useRef(null);
  const [onlineUsers, setOnlineUsers] = useState(new Set());

  useEffect(() => {
    if (!token) { socketRef.current?.disconnect(); return; }

    socketRef.current = io(SOCKET_URL, { auth: { token }, transports: ['websocket'] });

    socketRef.current.on('user_online', uid => setOnlineUsers(p => new Set([...p, uid])));
    socketRef.current.on('user_offline', uid => setOnlineUsers(p => { const s = new Set(p); s.delete(uid); return s; }));

    return () => socketRef.current?.disconnect();
  }, [token]);

  const sendMessage = (receiverId, content, cb) => {
    socketRef.current?.emit('send_message', { receiverId, content });
    socketRef.current?.once('message_sent', cb);
  };

  const onMessage = (cb) => { socketRef.current?.on('new_message', cb); return () => socketRef.current?.off('new_message', cb); };
  const onStepUpdate = (cb) => { socketRef.current?.on('step_update', cb); return () => socketRef.current?.off('step_update', cb); };
  const emitTyping = (to) => socketRef.current?.emit('typing', { to });
  const emitStopTyping = (to) => socketRef.current?.emit('stop_typing', { to });
  const onTyping = (cb) => { socketRef.current?.on('user_typing', cb); return () => socketRef.current?.off('user_typing', cb); };
  const onStopTyping = (cb) => { socketRef.current?.on('user_stop_typing', cb); return () => socketRef.current?.off('user_stop_typing', cb); };

  return (
    <SocketContext.Provider value={{ socket: socketRef.current, onlineUsers, sendMessage, onMessage, onStepUpdate, emitTyping, emitStopTyping, onTyping, onStopTyping }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
