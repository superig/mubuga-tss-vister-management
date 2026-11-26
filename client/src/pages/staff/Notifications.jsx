import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck, ChevronRight, Inbox, RefreshCw } from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Pagination from '../../components/ui/Pagination';
import EmptyState, { InlineLoader } from '../../components/ui/EmptyState';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { useNotifications } from '../../context/NotificationContext';
import { useSocket } from '../../context/SocketContext';
import { formatDateTime, timeAgo } from '../../utils/format';
import { cn } from '../../utils/cn';
import { useI18n } from '../../i18n/LanguageContext';

export default function Notifications() {
  const { t } = useI18n();
  const toast = useToast();
  const navigate = useNavigate();
  const socket = useSocket();
  const { unreadCount, markAllRead, refresh } = useNotifications();
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [markingAll, setMarkingAll] = useState(false);

  const load = useCallback(async () => {
    setError('');
    try {
      const { data } = await api.get('/notifications', {
        params: { page, limit: 12, unreadOnly: unreadOnly ? 'true' : undefined },
      });
      setItems(data.data);
      setMeta(data.meta);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [page, unreadOnly]);

  useEffect(() => {
    setLoading(true);
    load();
  }, [load]);

  useEffect(() => {
    if (!socket) return undefined;
    const handler = () => load();
    socket.on('notification:new', handler);
    return () => socket.off('notification:new', handler);
  }, [socket, load]);

  useEffect(() => {
    setPage(1);
  }, [unreadOnly]);

  const openNotification = async (notification) => {
    if (!notification.isRead) {
      try {
        await api.patch(`/notifications/${notification._id}/read`);
        setItems((current) =>
          current.map((item) => (item._id === notification._id ? { ...item, isRead: true } : item))
        );
        refresh();
      } catch (error) {
        toast.error(t('staff.couldNotMarkRead'), getErrorMessage(error));
      }
    }
    const visitId = notification.visitId?._id || notification.visitId;
    if (visitId) navigate('/staff/visits', { state: { visitId: String(visitId) } });
  };

  const handleMarkAll = async () => {
    setMarkingAll(true);
    try {
      await markAllRead();
      toast.success(t('staff.allMarkedRead'));
      load();
    } catch (error) {
      toast.error(t('staff.couldNotMarkAllRead'), getErrorMessage(error));
    } finally {
      setMarkingAll(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <PageHeader
        eyebrow={t('staff.notificationsEyebrow')}
        title={t('staff.notificationsTitle')}
        description={t('staff.notificationsDescription')}
        actions={
          <>
            <Button variant="outline" onClick={load}>
              <RefreshCw className="h-4 w-4" /> {t('common.refresh')}
            </Button>
            <Button variant="secondary" onClick={handleMarkAll} loading={markingAll} disabled={!unreadCount}>
              <CheckCheck className="h-4 w-4" /> {t('common.markAllRead')}
            </Button>
          </>
        }
      />

      <Card padded={false}>
        <div className="flex flex-col gap-3 border-b border-slate-100 px-4 py-3.5 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
          <div className="inline-flex self-start rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setUnreadOnly(false)}
              className={cn(
                'rounded-md px-3.5 py-1.5 text-xs font-semibold transition',
                !unreadOnly
                  ? 'bg-white text-navy-900 shadow-sm dark:bg-slate-700 dark:text-white'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100'
              )}
            >
              {t('staff.all')}
            </button>
            <button
              type="button"
              onClick={() => setUnreadOnly(true)}
              className={cn(
                'rounded-md px-3.5 py-1.5 text-xs font-semibold transition',
                unreadOnly
                  ? 'bg-white text-navy-900 shadow-sm dark:bg-slate-700 dark:text-white'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100'
              )}
            >
              {t('staff.unread')}
              {unreadCount ? ` (${unreadCount})` : ''}
            </button>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {unreadCount > 0
              ? unreadCount === 1
                ? t('staff.unreadSummaryOne')
                : t('staff.unreadSummary', { count: unreadCount })
              : t('staff.allCaughtUp')}
          </p>
        </div>

        {loading ? (
          <InlineLoader label={t('staff.loadingNotifications')} />
        ) : error ? (
          <EmptyState
            icon={Bell}
            title={t('staff.couldNotLoadNotifications')}
            message={error}
            action={
              <Button variant="outline" onClick={load}>
                {t('common.retry')}
              </Button>
            }
          />
        ) : !items.length ? (
          <EmptyState
            icon={Inbox}
            title={unreadOnly ? t('staff.noUnread') : t('staff.noNotifications')}
            message={t('staff.noNotificationsMessage')}
          />
        ) : (
          <>
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {items.map((notification) => (
                <li key={notification._id}>
                  <button
                    type="button"
                    onClick={() => openNotification(notification)}
                    className={cn(
                      'flex w-full items-start gap-3 px-4 py-4 text-left transition hover:bg-slate-50 dark:hover:bg-slate-800',
                      !notification.isRead && 'bg-navy-50/30 dark:bg-navy-900/30'
                    )}
                  >
                    <span
                      className={cn(
                        'mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full',
                        notification.isRead
                          ? 'bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500'
                          : 'bg-navy-900 text-white dark:bg-gold-500 dark:text-navy-950'
                      )}
                    >
                      <Bell className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {notification.title}
                        </p>
                        <span className="shrink-0 text-[10px] text-slate-400 dark:text-slate-500">
                          {timeAgo(notification.createdAt)}
                        </span>
                      </div>
                      <p className="mt-0.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                        {notification.message}
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[10px] text-slate-400 dark:text-slate-500">
                        <span>{formatDateTime(notification.createdAt)}</span>
                        {notification.visitId?.visitReference && (
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 font-mono text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                            {notification.visitId.visitReference}
                          </span>
                        )}
                        {notification.visitId?.purpose && (
                          <span className="truncate">· {notification.visitId.purpose}</span>
                        )}
                      </div>
                    </div>
                    <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-slate-300 dark:text-slate-600" />
                  </button>
                </li>
              ))}
            </ul>
            <Pagination meta={meta} onPageChange={setPage} noun={t('common.notifications').toLowerCase()} />
          </>
        )}
      </Card>
    </div>
  );
}
