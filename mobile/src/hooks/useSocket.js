import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';

export default function useSocket(token, onNewMessage, onTyping, onRead, onPresence) {
  const socketRef = useRef(null);
  useEffect(()=> {
    if (!token) return;
    const socket = io(process.env.API_URL, {
      auth: { token },
      transports: ['websocket'],
    });

    socketRef.current = socket;

    socket.on('connect', () => console.log('socket connected', socket.id));
    socket.on('disconnect', () => console.log('socket disconnected'));
    socket.on('message:new', onNewMessage);
    socket.on('typing:start', onTyping);
    socket.on('typing:stop', onTyping);
    socket.on('message:read', onRead);
    socket.on('user:online', onPresence);
    socket.on('user:offline', onPresence);

    return () => {
      socket.disconnect();
    };
  }, [token]);

  const sendMessage = (payload) => socketRef.current?.emit('message:send', payload);
  const startTyping = (payload) => socketRef.current?.emit('typing:start', payload);
  const stopTyping = (payload) => socketRef.current?.emit('typing:stop', payload);
  const markRead = (payload) => socketRef.current?.emit('message:read', payload);

  return { sendMessage, startTyping, stopTyping, markRead, socketRef };
}