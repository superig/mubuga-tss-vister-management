import { NavLink, useNavigate } from 'react-router-dom';
import {
  Bell,
  Building2,
  ClipboardList,
  DoorOpen,
  FileBarChart,
  History,
  IdCard,
  LayoutDashboard,
  LogIn,
  LogOut,
  ScrollText,
  Settings,
  ShieldCheck,
  UserCircle,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';
import { useI18n } from '../../i18n/LanguageContext';
import Avatar from '../ui/Avatar';
import BrandLogo from '../ui/BrandLogo';
import { cn } from '../../utils/cn';

const NAVIGATION = {
  ADMIN: [
    {
      labelKey: 'nav.overview',
      items: [{ to: '/admin/dashboard', labelKey: 'nav.dashboard', icon: LayoutDashboard }],
    },
    {
      labelKey: 'nav.frontDesk',
      items: [
        { to: '/visitors/register', labelKey: 'nav.registerVisitor', icon: UserPlus },
        { to: '/check-in', labelKey: 'nav.checkIn', icon: LogIn },
        { to: '/reception/check-out', labelKey: 'nav.checkOut', icon: DoorOpen },
        { to: '/active-visitors', labelKey: 'nav.activeVisitors', icon: ClipboardList },
      ],
    },
    {
      labelKey: 'nav.records',
      items: [
        { to: '/visitors', labelKey: 'nav.allVisitors', icon: Users },
        { to: '/visits', labelKey: 'nav.allVisits', icon: History },
        { to: '/reports', labelKey: 'nav.reports', icon: FileBarChart },
        { to: '/audit-logs', labelKey: 'nav.auditLogs', icon: ScrollText },
      ],
    },
    {
      labelKey: 'nav.administration',
      items: [
        { to: '/users', labelKey: 'nav.userAccounts', icon: ShieldCheck },
        { to: '/staff-management', labelKey: 'nav.staffMembers', icon: IdCard },
        { to: '/departments', labelKey: 'nav.departments', icon: Building2 },
        { to: '/settings', labelKey: 'nav.systemSettings', icon: Settings },
      ],
    },
  ],
  RECEPTIONIST: [
    {
      labelKey: 'nav.overview',
      items: [{ to: '/reception/dashboard', labelKey: 'nav.dashboard', icon: LayoutDashboard }],
    },
    {
      labelKey: 'nav.frontDesk',
      items: [
        { to: '/visitors/register', labelKey: 'nav.registerVisitor', icon: UserPlus },
        { to: '/check-in', labelKey: 'nav.checkIn', icon: LogIn },
        { to: '/reception/check-out', labelKey: 'nav.checkOut', icon: DoorOpen },
        { to: '/active-visitors', labelKey: 'nav.activeVisitors', icon: ClipboardList },
      ],
    },
    {
      labelKey: 'nav.records',
      items: [
        { to: '/visitors', labelKey: 'nav.visitors', icon: Users },
        { to: '/reception/history', labelKey: 'nav.visitorHistory', icon: History },
      ],
    },
  ],
  STAFF: [
    {
      labelKey: 'nav.myWorkspace',
      items: [
        { to: '/staff/dashboard', labelKey: 'nav.dashboard', icon: LayoutDashboard },
        { to: '/staff/notifications', labelKey: 'nav.visitorNotifications', icon: Bell },
        { to: '/staff/visits', labelKey: 'nav.myVisitHistory', icon: History },
      ],
    },
    {
      labelKey: 'nav.account',
      items: [{ to: '/staff/profile', labelKey: 'nav.myProfile', icon: UserCircle }],
    },
  ],
};

export default function Sidebar({ open, onClose }) {
  const { user, logout } = useAuth();
  const { settings } = useSettings();
  const { t } = useI18n();
  const navigate = useNavigate();
  const sections = NAVIGATION[user?.role] || [];

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-sm lg:hidden print:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-gradient-to-b from-navy-950 via-navy-950 to-navy-900 text-white transition-transform duration-300 lg:translate-x-0 print:hidden',
          open ? 'translate-x-0' : '-translate-x-full'
        )}
        aria-label={t('common.appName')}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
          <div className="flex min-w-0 items-center gap-3">
            <BrandLogo size="md" tone="brand" />
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-bold leading-tight tracking-wide">
                {settings.shortName || settings.schoolName}
              </p>
              <p className="mt-0.5 truncate text-[11px] font-medium uppercase tracking-[0.14em] text-navy-300/80">
                {t('common.appName')}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-lg p-1.5 text-navy-200 hover:bg-white/10 lg:hidden"
            aria-label={t('common.close')}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
          {sections.map((section) => (
            <div key={section.labelKey}>
              <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-navy-300/60">
                {t(section.labelKey)}
              </p>
              <div className="space-y-0.5">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={onClose}
                      className={({ isActive }) =>
                        cn('sidebar-link relative', isActive && 'sidebar-link-active')
                      }
                    >
                      {({ isActive }) => (
                        <>
                          {isActive && (
                            <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r bg-gold-400" />
                          )}
                          <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={1.9} />
                          <span className="truncate">{t(item.labelKey)}</span>
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-white/10 p-4">
          <div className="flex items-center gap-3 rounded-xl bg-white/5 p-3">
            <Avatar name={user?.fullName} size="sm" className="bg-gold-500 text-navy-950" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold leading-tight">{user?.fullName}</p>
              <p className="mt-0.5 truncate text-[11px] text-navy-200/80">{t(`roles.${user?.role}`)}</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-lg p-2 text-navy-200 transition hover:bg-white/10 hover:text-white"
              title={t('common.signOut')}
              aria-label={t('common.signOut')}
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-3 px-1 text-[10px] text-navy-300/50">{t('common.location')}</p>
        </div>
      </aside>
    </>
  );
}
