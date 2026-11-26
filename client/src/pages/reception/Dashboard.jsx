import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BellRing,
  DoorOpen,
  History,
  LogIn,
  RefreshCw,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import PageHeader from '../../components/ui/PageHeader';
import StatCard from '../../components/ui/StatCard';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Avatar from '../../components/ui/Avatar';
import { InlineLoader } from '../../components/ui/EmptyState';
import { StaffResponseBadge } from '../../components/ui/StatusBadges';
import useRealtimeEvent from '../../hooks/useRealtimeEvent';
import api, { getErrorMessage } from '../../services/api';
import { elapsedSince, formatNumber, formatTime } from '../../utils/format';
import { useI18n } from '../../i18n/LanguageContext';
import { useTheme } from '../../theme/ThemeContext';

const NAVY = '#12295b';

export default function ReceptionDashboard() {
  const navigate = useNavigate();
  const { t, locale } = useI18n();
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';
  const gridStroke = isDark ? '#1e293b' : '#e2e8f0';
  const tickFill = isDark ? '#94a3b8' : '#64748b';
  const tooltipStyle = {
    backgroundColor: isDark ? '#0f172a' : '#ffffff',
    border: `1px solid ${isDark ? '#1e293b' : '#e2e8f0'}`,
    borderRadius: 10,
    fontSize: 12,
    color: isDark ? '#e2e8f0' : '#0f172a',
  };
  const [data, setData] = useState(null);
  const [active, setActive] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setError('');
    try {
      const [dashboardRes, activeRes] = await Promise.all([
        api.get('/dashboard/admin'),
        api.get('/visits/active', { params: { limit: 6 } }),
      ]);
      setData(dashboardRes.data.data);
      setActive(activeRes.data.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useRealtimeEvent('visits:changed', load);

  if (loading) {
    return (
      <Card>
        <InlineLoader label={t('reception.preparingDesk')} />
      </Card>
    );
  }

  const stats = data?.stats;
  const trends = (data?.trends || []).map((item) => ({
    ...item,
    label: new Intl.DateTimeFormat(locale, { day: '2-digit', month: 'short' }).format(
      new Date(`${item.date}T00:00:00`)
    ),
  }));

  return (
    <div className="animate-fade-in">
      <PageHeader
        eyebrow={t('reception.dashboardEyebrow')}
        title={t('reception.dashboardTitle')}
        description={t('reception.dashboardDescription')}
        actions={
          <>
            <Button variant="outline" onClick={load}>
              <RefreshCw className="h-4 w-4" /> {t('common.refresh')}
            </Button>
            <Button onClick={() => navigate('/check-in')}>
              <LogIn className="h-4 w-4" /> {t('reception.checkInVisitor')}
            </Button>
          </>
        }
      />

      {error && (
        <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label={t('reception.visitorsInsideNow')}
          value={formatNumber(stats?.insideNow)}
          hint={t('reception.visitorsInsideNowHint')}
          icon={UserCheck}
          tone="emerald"
        />
        <StatCard
          label={t('reception.todayCheckIns')}
          value={formatNumber(stats?.todayIn)}
          hint={t('reception.todayCheckInsHint')}
          icon={LogIn}
          tone="navy"
        />
        <StatCard
          label={t('reception.checkedOutToday')}
          value={formatNumber(stats?.todayOut)}
          hint={t('reception.checkedOutTodayHint')}
          icon={DoorOpen}
          tone="sky"
        />
        <StatCard
          label={t('reception.awaitingHosts')}
          value={formatNumber(stats?.pendingAcknowledgements)}
          hint={t('reception.awaitingHostsHint')}
          icon={BellRing}
          tone="amber"
        />
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-3">
        {[
          {
            to: '/visitors/register',
            icon: UserPlus,
            title: t('reception.actionRegisterTitle'),
            text: t('reception.actionRegisterText'),
          },
          {
            to: '/check-in',
            icon: LogIn,
            title: t('reception.actionCheckInTitle'),
            text: t('reception.actionCheckInText'),
          },
          {
            to: '/reception/check-out',
            icon: DoorOpen,
            title: t('reception.actionCheckOutTitle'),
            text: t('reception.actionCheckOutText'),
          },
        ].map((action) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.to}
              to={action.to}
              className="group flex items-center gap-3.5 rounded-xl border border-slate-200 bg-white p-4 shadow-card transition hover:border-navy-300 hover:shadow-lift dark:border-slate-800 dark:bg-slate-900 dark:hover:border-navy-500"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy-50 text-navy-700 transition group-hover:bg-navy-900 group-hover:text-white dark:bg-navy-900/60 dark:text-navy-200 dark:group-hover:bg-gold-500 dark:group-hover:text-navy-950">
                <Icon className="h-5 w-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-slate-800 dark:text-slate-100">{action.title}</span>
                <span className="block text-xs leading-snug text-slate-500 dark:text-slate-400">{action.text}</span>
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-slate-300 transition group-hover:text-navy-600 dark:text-slate-600 dark:group-hover:text-gold-400" />
            </Link>
          );
        })}
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                {t('reception.currentlyOnCampus')}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">{t('reception.longestWaitingFirst')}</p>
            </div>
            <Link
              to="/active-visitors"
              className="shrink-0 text-xs font-semibold text-navy-700 hover:text-navy-900 dark:text-navy-300 dark:hover:text-gold-400"
            >
              {t('reception.manageAll')}
            </Link>
          </div>

          {!active.length ? (
            <div className="rounded-xl border border-dashed border-slate-200 px-5 py-9 text-center dark:border-slate-700">
              <UserCheck className="mx-auto h-8 w-8 text-slate-300 dark:text-slate-600" />
              <p className="mt-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
                {t('reception.noVisitorsInside')}
              </p>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {t('reception.noVisitorsInsideText')}
              </p>
              <Button size="sm" className="mt-4" onClick={() => navigate('/check-in')}>
                <LogIn className="h-4 w-4" /> {t('reception.checkInVisitor')}
              </Button>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {active.map((visit) => (
                <li key={visit._id} className="flex items-center gap-3 py-3">
                  <Avatar name={visit.visitorId?.fullName} src={visit.visitorId?.photo} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
                      {visit.visitorId?.fullName}
                    </p>
                    <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                      {t('reception.visiting', {
                        host: visit.staffId?.fullName || '—',
                        department: visit.department?.name || '—',
                      })}
                    </p>
                  </div>
                  <div className="hidden text-right sm:block">
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                      {elapsedSince(visit.checkInAt)}
                    </p>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500">
                      {t('reception.since', { time: formatTime(visit.checkInAt) })}
                    </p>
                  </div>
                  <StaffResponseBadge response={visit.staffResponse} />
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => navigate(`/visits/${visit._id}/badge`)}
                    title={t('reception.printBadge')}
                  >
                    {t('common.badge')}
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <div className="space-y-5">
          <Card>
            <div className="mb-3">
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                {t('reception.fortnightTrend')}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">{t('reception.fortnightTrendCaption')}</p>
            </div>
            <div className="h-40 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trends} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
                  <defs>
                    <linearGradient id="receptionTrend" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={NAVY} stopOpacity={0.22} />
                      <stop offset="100%" stopColor={NAVY} stopOpacity={0.01} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 9, fill: tickFill }}
                    axisLine={false}
                    tickLine={false}
                    interval={2}
                  />
                  <YAxis tick={{ fontSize: 9, fill: tickFill }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    labelStyle={{ color: tickFill }}
                    cursor={{ stroke: gridStroke }}
                    formatter={(value) => [
                      t('reception.chartVisitTooltip', { count: value }),
                      t('reception.chartCheckIns'),
                    ]}
                  />
                  <Area type="monotone" dataKey="visits" stroke={NAVY} strokeWidth={2.2} fill="url(#receptionTrend)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card>
            <div className="mb-3 flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  {t('reception.recentActivity')}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">{t('reception.latestMovements')}</p>
              </div>
              <Link
                to="/reception/history"
                className="shrink-0 text-xs font-semibold text-navy-700 hover:text-navy-900 dark:text-navy-300 dark:hover:text-gold-400"
              >
                {t('reception.history')}
              </Link>
            </div>
            <ul className="space-y-2.5">
              {(data?.recent || []).slice(0, 6).map((visit) => (
                <li key={visit._id} className="flex items-center gap-2.5">
                  <span
                    className={`h-2 w-2 shrink-0 rounded-full ${
                      visit.status === 'INSIDE' ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-600'
                    }`}
                  />
                  <p className="min-w-0 flex-1 truncate text-xs text-slate-600 dark:text-slate-400">
                    <span className="font-semibold text-slate-800 dark:text-slate-100">
                      {visit.visitorId?.fullName}
                    </span>{' '}
                    → {visit.staffId?.fullName}
                  </p>
                  <span className="shrink-0 text-[10px] text-slate-400 dark:text-slate-500">
                    {formatTime(visit.checkInAt)}
                  </span>
                </li>
              ))}
            </ul>
            <Link
              to="/reception/history"
              className="mt-3 flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 py-2 text-xs font-semibold text-navy-700 hover:bg-slate-50 dark:border-slate-700 dark:text-navy-300 dark:hover:bg-slate-800 dark:hover:text-gold-400"
            >
              <History className="h-3.5 w-3.5" /> {t('reception.openVisitorHistory')}
            </Link>
          </Card>
        </div>
      </div>

      <p className="mt-5 flex flex-wrap items-center justify-center gap-1.5 text-[11px] text-slate-400 dark:text-slate-500">
        <Users className="h-3.5 w-3.5" />{' '}
        {t('reception.recordsFooter', {
          visitors: formatNumber(stats?.totalVisitors),
          staff: formatNumber(stats?.activeStaff),
        })}
      </p>
    </div>
  );
}
