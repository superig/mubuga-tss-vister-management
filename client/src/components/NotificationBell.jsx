import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, CheckCheck, Inbox, Loader2 } from 'lucide-react';
import { useNotifications } from '../context/NotificationContext';
import { useI18n } from '../i18n/LanguageContext';
import { timeAgo } from '../utils/format';
import { cn } from '../utils/cn';

export default function NotificationBell() {
  const { items, unreadCount, loading, markAllRead, markRead } = useNotifications();
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) return undefined;
    const handleClick = (event) => {
      if (ref.current && !ref.current.contains(event.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [open]);

  const openNotification = async (notification) => {
    if (!notification.isRead) {
      try {
        await markRead(notification._id);
      } catch {
        // keep going even if marking read fails
      }
    }
    setOpen(false);
    const visitId = notification.visitId?._id || notification.visitId;
    if (visitId) navigate('/staff/visits', { state: { visitId: String(visitId) } });
  };

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="relative rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
        aria-label={unreadCount ? t('bell.ariaLabelUnread', { count: unreadCount }) : t('bell.ariaLabel')}
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white ring-2 ring-white dark:ring-slate-900">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-[min(92vw,370px)] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lift animate-scale-in dark:border-slate-700 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-slate-800">
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">{t('bell.title')}</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {t('bell.unreadCount', { count: unreadCount })}
              </p>
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold text-navy-700 hover:bg-navy-50 dark:text-navy-200 dark:hover:bg-navy-900/60 dark:hover:text-white"
              >
                <CheckCheck className="h-3.5 w-3.5" /> {t('bell.markAllRead')}
              </button>
            )}
          </div>

          <div className="max-h-[380px] overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center gap-2 px-4 py-10 text-xs text-slate-500 dark:text-slate-400">
                <Loader2 className="h-4 w-4 animate-spin" /> {t('bell.loading')}
              </div>
            ) : items.length === 0 ? (
              <div className="flex flex-col items-center gap-2 px-4 py-10 text-center">
                <Inbox className="h-7 w-7 text-slate-300 dark:text-slate-600" />
                <p className="text-xs text-slate-500 dark:text-slate-400">{t('bell.empty')}</p>
              </div>
            ) : (
              items.map((notification) => (
                <button
                  key={notification._id}
                  type="button"
                  onClick={() => openNotification(notification)}
                  className={cn(
                    'block w-full border-b border-slate-50 px-4 py-3 text-left transition last:border-0 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800',
                    !notification.isRead && 'bg-navy-50/40 dark:bg-navy-900/40'
                  )}
                >
                  <div className="flex items-start gap-2.5">
                    <span
                      className={cn(
                        'mt-1.5 h-2 w-2 shrink-0 rounded-full',
                        notification.isRead ? 'bg-slate-200 dark:bg-slate-700' : 'bg-rose-500'
                      )}
                    />
                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold leading-snug text-slate-900 dark:text-white">
                        {notification.title}
                      </p>
                      <p className="mt-0.5 line-clamp-2 text-xs leading-snug text-slate-600 dark:text-slate-300">
                        {notification.message}
                      </p>
                      <p className="mt-1 text-[10px] uppercase tracking-wide text-slate-400 dark:text-slate-500">
                        {timeAgo(notification.createdAt)}
                      </p>
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>

          <Link
            to="/staff/notifications"
            onClick={() => setOpen(false)}
            className="block border-t border-slate-100 bg-slate-50/70 px-4 py-2.5 text-center text-xs font-semibold text-navy-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900/60 dark:text-navy-200 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            {t('bell.viewAll')}
          </Link>
        </div>
      )}
    </div>
  );
}
