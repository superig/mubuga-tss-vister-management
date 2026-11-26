import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronDown, KeyRound, LogOut, Menu, UserCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Avatar from '../ui/Avatar';
import NotificationBell from '../NotificationBell';
import LanguageSwitcher from './LanguageSwitcher';
import ThemeSwitcher from './ThemeSwitcher';
import { useI18n } from '../../i18n/LanguageContext';
import { firstName, formatLongDate, greeting } from '../../utils/format';

export default function Topbar({ onMenu }) {
  const { user, logout } = useAuth();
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

  const handleLogout = async () => {
    setOpen(false);
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-2 border-b border-slate-200/80 bg-white/85 px-3 backdrop-blur-md sm:gap-4 sm:px-6 print:hidden dark:border-slate-800 dark:bg-slate-950/85">
      <div className="flex min-w-0 items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={onMenu}
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden dark:text-slate-400 dark:hover:bg-slate-800"
          aria-label={t('common.menu')}
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
            {greeting()}, {firstName(user?.fullName)}
          </p>
          <p className="truncate text-xs text-slate-500 dark:text-slate-400">{formatLongDate()}</p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-0.5 sm:gap-2">
        {user?.role === 'STAFF' && <NotificationBell />}

        <span className="hidden h-8 w-px bg-slate-200 sm:block dark:bg-slate-800" />

        <LanguageSwitcher />
        <ThemeSwitcher />

        <div className="relative" ref={ref}>
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            className="flex items-center gap-2 rounded-xl px-1 py-1.5 transition hover:bg-slate-100 sm:gap-2.5 sm:px-2 dark:hover:bg-slate-800"
            aria-haspopup="menu"
            aria-expanded={open}
            aria-label={t('common.account')}
          >
            <Avatar name={user?.fullName} size="sm" />
            <span className="hidden text-left md:block">
              <span className="block max-w-[160px] truncate text-[13px] font-semibold leading-tight text-slate-900 dark:text-slate-100">
                {user?.fullName}
              </span>
              <span className="block text-[11px] text-slate-500 dark:text-slate-400">{t(`roles.${user?.role}`)}</span>
            </span>
            <ChevronDown className="h-4 w-4 text-slate-400" />
          </button>

          {open && (
            <div className="dropdown-surface absolute right-0 top-full mt-2 w-60 animate-scale-in" role="menu">
              <div className="border-b border-slate-100 px-4 py-2.5 dark:border-slate-800">
                <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">{user?.fullName}</p>
                <p className="truncate text-xs text-slate-500 dark:text-slate-400">{user?.email}</p>
              </div>
              {user?.role === 'STAFF' && (
                <Link
                  to="/staff/profile"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800"
                  role="menuitem"
                >
                  <UserCircle className="h-4 w-4 text-slate-400" /> {t('common.profile')}
                </Link>
              )}
              <Link
                to="/account/password"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800"
                role="menuitem"
              >
                <KeyRound className="h-4 w-4 text-slate-400" /> {t('common.changePassword')}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-2.5 border-t border-slate-100 px-4 py-2.5 text-left text-sm font-medium text-rose-600 hover:bg-rose-50 dark:border-slate-800 dark:text-rose-400 dark:hover:bg-rose-950/40"
                role="menuitem"
              >
                <LogOut className="h-4 w-4" /> {t('common.signOut')}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
