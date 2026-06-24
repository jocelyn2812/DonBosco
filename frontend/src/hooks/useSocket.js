import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import useAuth from './useAuth';

let socketInstance = null;

const useSocket = () => {
  const { user } = useAuth();
  const socketRef = useRef(null);

  useEffect(() => {
    if (!user) return;

    if (!socketInstance) {
      socketInstance = io('http://localhost:5000', {
        transports: ['websocket'],
        reconnection: true,
        reconnectionDelay: 1000,
      });
    }

    socketRef.current = socketInstance;

    socketInstance.on('connect', () => {
      console.log('Socket connecté');
      socketInstance.emit('register', user.id);
    });

    // Re-register si reconnexion
    if (socketInstance.connected) {
      socketInstance.emit('register', user.id);
    }

    return () => {
      // Ne pas déconnecter — instance partagée
    };
  }, [user]);

  return socketRef.current;
};

export default useSocket;