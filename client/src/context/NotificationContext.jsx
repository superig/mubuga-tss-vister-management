import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';
import { useSocket } from './SocketContext';
import { useToast } from './ToastContext';

const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
  const { user } = useAuth();
  const socket = useSocket();
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!user) return;
    try {
      const [inbox, count] = await Promise.all([
        api.get('/notifications', { params: { limit: 8 } }),
        api.get('/notifications/unread-count'),
      ]);
      setItems(inbox.data.data);
      setUnreadCount(count.data.data.unreadCount);
    } catch {
      // Non-critical background fetch.
    }
  }, [user]);

  useEffect(() => {
    if (!user) {
      setItems([]);
      setUnreadCount(0);
      return;
    }
    setLoading(true);
    refresh().finally(() => setLoading(false));
  }, [user?.id, refresh]);

  useEffect(() => {
    if (!socket) return undefined;
    const handleNew = (notification) => {
      setItems((current) => [notification, ...current].slice(0, 20));
      setUnreadCount((count) => count + 1);
      toast.info('Visitor notification', notification.title);
    };
    socket.on('notification:new', handleNew);
    return () => socket.off('notification:new', handleNew);
  }, [socket, toast]);

  const markRead = useCallback(async (id) => {
    await api.patch(`/notifications/${id}/read`);
    setItems((current) => current.map((item) => (item._id === id ? { ...item, isRead: true } : item)));
    setUnreadCount((count) => Math.max(0, count - 1));
  }, []);

  const markAllRead = useCallback(async () => {
    await api.patch('/notifications/read-all');
    setItems((current) => current.map((item) => ({ ...item, isRead: true })));
    setUnreadCount(0);
  }, []);

  const value = useMemo(
    () => ({ items, unreadCount, loading, refresh, markRead, markAllRead }),
    [items, unreadCount, loading, refresh, markRead, markAllRead]
  );

  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) throw new Error('useNotifications must be used inside a NotificationProvider');
  return context;
}
