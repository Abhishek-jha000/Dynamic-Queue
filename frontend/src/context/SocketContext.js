import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);
  const { user, isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated && user) {
      // Initialize socket connection
      const newSocket = io(process.env.REACT_APP_SERVER_URL || 'http://localhost:5000', {
        transports: ['websocket'],
        upgrade: true,
        rememberUpgrade: true
      });

      newSocket.on('connect', () => {
        console.log('Socket connected:', newSocket.id);
        setConnected(true);
        
        // Join user to their personal room
        newSocket.emit('join-user-room', user._id);
        
        // If user is admin, join admin room
        if (user.role === 'admin') {
          newSocket.emit('join-admin-room');
        }
      });

      newSocket.on('disconnect', () => {
        console.log('Socket disconnected');
        setConnected(false);
      });

      newSocket.on('connect_error', (error) => {
        console.error('Socket connection error:', error);
        setConnected(false);
      });

      // Listen for token called notifications
      newSocket.on('your-turn', (data) => {
        toast.success(`Your turn! Token ${data.tokenNumber} is being called at ${data.counterName}`, {
          duration: 10000,
          icon: '🔔'
        });
      });

      // Listen for queue movement updates
      newSocket.on('queue-moved', (data) => {
        if (data.userId !== user._id) {
          toast(`Token ${data.tokenNumber} called at ${data.counterName}`, {
            duration: 3000
          });
        }
      });

      // Listen for queue updates (for admin)
      newSocket.on('queue-updated', (data) => {
        if (user.role === 'admin') {
          toast('Queue updated', {
            duration: 2000
          });
        }
      });

      // Listen for counter updates (for admin)
      newSocket.on('counter-updated', (data) => {
        if (user.role === 'admin') {
          toast('Counter updated', {
            duration: 2000
          });
        }
      });

      setSocket(newSocket);

      return () => {
        newSocket.close();
      };
    } else {
      // Disconnect socket if user is not authenticated
      if (socket) {
        socket.close();
        setSocket(null);
        setConnected(false);
      }
    }
  }, [isAuthenticated, user]);

  const emitQueueUpdate = (data) => {
    if (socket && connected) {
      socket.emit('queue-update', data);
    }
  };

  const emitCounterUpdate = (data) => {
    if (socket && connected) {
      socket.emit('counter-update', data);
    }
  };

  const emitTokenCalled = (data) => {
    if (socket && connected) {
      socket.emit('token-called', data);
    }
  };

  const emitTokenServed = (data) => {
    if (socket && connected) {
      socket.emit('token-served', data);
    }
  };

  const value = {
    socket,
    connected,
    emitQueueUpdate,
    emitCounterUpdate,
    emitTokenCalled,
    emitTokenServed
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};
