import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';
import { storage, TOKEN_KEY } from '../api';
import { useAuth } from './AuthContext';

const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const { user } = useAuth();
  const [connected, setConnected] = useState(false);
  const [liveSnapshot, setLiveSnapshot] = useState(null);
  const socketRef = useRef(null);

  useEffect(() => {
    const token = storage.get(TOKEN_KEY);
    // Connect to server (using relative path which Vite proxies)
    const socket = io({
      path: '/socket.io',
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 10,
      reconnectionDelay: 2000,
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      setConnected(true);
    });

    socket.on('disconnect', () => {
      setConnected(false);
    });

    socket.on('live:snapshot', (data) => {
      if (data) {
        setLiveSnapshot(data);
      }
    });

    socket.on('request:created', (req) => {
      if (user && ['admin', 'supervisor'].includes(user.role)) {
        toast((t) => (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <b>New Complaint: {req.code}</b>
            <span style={{ fontSize: 12 }}>{req.type} · {req.ward?.name || 'Area'}</span>
          </div>
        ), { icon: '📢', duration: 4000 });
      }
    });

    socket.on('request:status', (req) => {
      if (user?.role === 'citizen' && String(req.citizen?._id || req.citizen) === String(user._id)) {
        toast.success(`Request ${req.code} status: ${req.status}`);
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [user?._id, user?.role]);

  const value = {
    socket: socketRef.current,
    connected,
    liveSnapshot,
  };

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
}

export const useSocket = () => useContext(SocketContext) || { connected: false, liveSnapshot: null };
