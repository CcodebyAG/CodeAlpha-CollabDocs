import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import useAuthStore from '../store/useAuthStore';

const useSocket = (documentId) => {
  const socketRef = useRef(null);
  const { token, user } = useAuthStore();

  useEffect(() => {
    if (!token || !documentId) return;

    socketRef.current = io(import.meta.env.VITE_API_URL || 'http://localhost:5000', {
      auth: { token },
    });

    socketRef.current.on('connect', () => {
      socketRef.current.emit('join-document', {
        documentId,
        user: { id: user?._id, name: user?.name },
      });
    });

    return () => {
      if (socketRef.current) {
        socketRef.current.emit('leave-document', documentId);
        socketRef.current.disconnect();
      }
    };
  }, [documentId, token]);

  return socketRef.current;
};

export default useSocket;