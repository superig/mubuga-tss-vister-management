import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDownRight,
  ArrowUpRight,
  BellRing,
  CalendarDays,
  ClipboardList,
  DoorOpen,
  IdCard,
  LogIn,
  RefreshCw,
  Timer,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import PageHeader from '../../components/ui/PageHeader';
import StatCard from '../../components/ui/StatCard';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { Table, Th, Td, TableEmpty } from '../../components/ui/Table';
import Avatar from '../../components/ui/Avatar';
import EmptyState, { InlineLoader } from '../../components/ui/EmptyState';
import { VisitStatusBadge } from '../../components/ui/StatusBadges';
import useRealtimeEvent from '../../hooks/useRealtimeEvent';
import api, { getErrorMessage } from '../../services/api';
import { formatDuration, formatNumber, formatTime } from '../../utils/format';
import { translateOption } from '../../utils/constants';
import { useI18n } from '../../i18n/LanguageContext';
import { useTheme } from '../../theme/ThemeContext';

const NAVY = '#12295b';
const GOLD = '#c0953c';
const PIE_COLORS = ['#12295b', '#c0953c', '#3f6fb5', '#7d9bc9', '#d9b978', '#5b76a3'];

const shortDay = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short' });

export default function AdminDashboard() {
  const { t } = useI18n();
  const { resolvedTheme } = useTheme();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const isDark = resolvedTheme === 'dark';
  const chartTooltip = useMemo(
    () => ({
      borderRadius: 10,
      border: `1px solid ${isDark ? '#334155' : '#e2e8f0'}`,
      backgroundColor: isDark ? '#0f172a' : '#ffffff',
      color: isDark ? '#e2e8f0' : '#1e293b',
      boxShadow: '0 12px 30px -12px rgba(15,37,87,0.25)',
      fontSize: 12,
    }),
    [isDark]
  );
  const tickFill = isDark ? '#94a3b8' : '#64748b';
  const gridStroke = isDark ? '#1e293b' : '#eef2f7';
  const tooltipItemStyle = { color: isDark ? '#e2e8f0' : '#1e293b' };
  const tooltipLabelStyle = { color: isDark ? '#94a3b8' : '#64748b' };

  const load = useCallback(async () => {
    setError('');
    try {
      const { data: response } = await api.get('/dashboard/admin');
      setData(response.data);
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

  const trends = useMemo(
    () =>
      (data?.trends || []).map((item) => ({
        ...item,
        label: shortDay.format(new Date(`${item.date}T00:00:00`)),
      })),
    [data]
  );

  const hourly = useMemo(() => (data?.hourly || []).filter((slot) => slot.hour >= 5 && slot.hour <= 20), [data]);
  const stats = data?.stats;

  if (loading) {
    return (
      <Card>
        <InlineLoader label={t('admin.dashboard.loadingActivity')} />
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <EmptyState
          title={t('admin.dashboard.loadErrorTitle')}
          message={error}
          action={
            <Button onClick={load} variant="outline">
              <RefreshCw className="h-4 w-4" /> {t('common.retry')}
            </Button>
          }
        />
      </Card>
    );
  }

  return (
    <div className="animate-fade-in">
      <PageHeader
        eyebrow={t('admin.dashboard.eyebrow')}
        title={t('admin.dashboard.title')}
        description={t('admin.dashboard.description')}
        actions={
          <>
            <Button variant="outline" onClick={load}>
              <RefreshCw className="h-4 w-4" /> {t('common.refresh')}
            </Button>
            <Link to="/check-in">
              <Button>
                <LogIn className="h-4 w-4" /> {t('nav.checkIn')}
              </Button>
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label={t('admin.dashboard.visitorsInsideNow')}
          value={formatNumber(stats?.insideNow)}
          hint={t('admin.dashboard.awaitingHostHint', { count: stats?.pendingAcknowledgements || 0 })}
          icon={UserCheck}
          tone="emerald"
        />
        <StatCard
          label={t('admin.dashboard.todayCheckIns')}
          value={formatNumber(stats?.todayIn)}
          hint={t('admin.dashboard.checkedOutTodayHint', { count: formatNumber(stats?.todayOut) })}
          icon={LogIn}
          tone="navy"
        />
        <StatCard
          label={t('admin.dashboard.totalVisitors')}
          value={formatNumber(stats?.totalVisitors)}
          hint={t('admin.dashboard.totalVisitorsHint')}
          icon={Users}
          tone="sky"
        />
        <StatCard
          label={t('admin.dashboard.activeStaff')}
          value={formatNumber(stats?.activeStaff)}
          hint={t('admin.dashboard.staffTotalHint', { count: formatNumber(stats?.totalStaff) })}
          icon={IdCard}
          tone="violet"
        />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label={t('admin.dashboard.visitsThisWeek')}
          value={formatNumber(stats?.weekVisits)}
          hint={
            <span className="inline-flex items-center gap-1">
              {(stats?.weeklyChange ?? 0) >= 0 ? (
                <ArrowUpRight className="h-3.5 w-3.5 text-emerald-500" />
              ) : (
                <ArrowDownRight className="h-3.5 w-3.5 text-rose-500" />
              )}
              {t('admin.dashboard.vsPreviousWeek', { count: Math.abs(stats?.weeklyChange ?? 0) })}
            </span>
          }
          icon={CalendarDays}
          tone="gold"
        />
        <StatCard
          label={t('admin.dashboard.averageVisitLength')}
          value={formatDuration(stats?.avgDurationToday || 0)}
          hint={t('admin.dashboard.averageVisitLengthHint')}
          icon={Timer}
          tone="amber"
        />
        <StatCard
          label={t('admin.dashboard.awaitingHost')}
          value={formatNumber(stats?.pendingAcknowledgements)}
          hint={t('admin.dashboard.awaitingHostValueHint')}
          icon={BellRing}
          tone="rose"
        />
        <StatCard
          label={t('admin.dashboard.checkedOutToday')}
          value={formatNumber(stats?.todayOut)}
          hint={t('admin.dashboard.checkedOutTodayValueHint')}
          icon={DoorOpen}
          tone="emerald"
        />
      </div>

      <div className="mt-6 grid gap-5 xl:grid-cols-3">
        <Card className="min-w-0 xl:col-span-2">
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                {t('admin.dashboard.visitorTrend')}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">{t('admin.dashboard.visitorTrendSubtitle')}</p>
            </div>
            <span className="rounded-full bg-navy-50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-navy-700 dark:bg-navy-900/60 dark:text-navy-200">
              {t('admin.dashboard.daysBadge', { count: 14 })}
            </span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trends} margin={{ top: 6, right: 8, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={NAVY} stopOpacity={0.22} />
                    <stop offset="100%" stopColor={NAVY} stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: tickFill }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fontSize: 11, fill: tickFill }}
                  axisLine={false}
                  tickLine={false}
                  allowDecimals={false}
                />
                <Tooltip
                  contentStyle={chartTooltip}
                  itemStyle={tooltipItemStyle}
                  labelStyle={tooltipLabelStyle}
                  formatter={(value) => [t('admin.dashboard.tooltipVisits', { count: value }), t('admin.dashboard.tooltipCheckIns')]}
                />
                <Area type="monotone" dataKey="visits" stroke={NAVY} strokeWidth={2.4} fill="url(#trendFill)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <div className="mb-4">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              {t('admin.dashboard.departmentsVisited')}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">{t('admin.dashboard.lastThirtyDays')}</p>
          </div>
          {data?.departments?.length ? (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.departments} layout="vertical" margin={{ top: 0, right: 12, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} horizontal={false} />
                  <XAxis type="number" hide />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={112}
                    tick={{ fontSize: 10.5, fill: tickFill }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={chartTooltip}
                    itemStyle={tooltipItemStyle}
                    labelStyle={tooltipLabelStyle}
                    formatter={(value) => [
                      t('admin.dashboard.tooltipVisits', { count: value }),
                      t('admin.dashboard.tooltipVisitSeries'),
                    ]}
                  />
                  <Bar dataKey="count" fill={GOLD} radius={[0, 5, 5, 0]} barSize={14} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState
              title={t('admin.dashboard.noDepartmentData')}
              message={t('admin.dashboard.noDepartmentDataText')}
            />
          )}
        </Card>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-3">
        <Card className="min-w-0 xl:col-span-2">
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                {t('admin.dashboard.recentActivity')}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t('admin.dashboard.recentActivitySubtitle')}
              </p>
            </div>
            <Link
              to="/visits"
              className="shrink-0 text-xs font-semibold text-navy-700 hover:text-navy-900 dark:text-navy-300 dark:hover:text-white"
            >
              {t('admin.dashboard.viewAllVisits')}
            </Link>
          </div>
          <Table>
            <thead>
              <tr>
                <Th>{t('common.visitor')}</Th>
                <Th>{t('common.host')}</Th>
                <Th>{t('common.time')}</Th>
                <Th>{t('admin.dashboard.tableStatus')}</Th>
              </tr>
            </thead>
            <tbody>
              {!data?.recent?.length ? (
                <TableEmpty
                  colSpan={4}
                  title={t('admin.dashboard.noVisitsYet')}
                  message={t('admin.dashboard.noVisitsYetText')}
                  action={
                    <Link to="/check-in">
                      <Button size="sm">
                        <LogIn className="h-4 w-4" /> {t('nav.checkIn')}
                      </Button>
                    </Link>
                  }
                />
              ) : (
                data.recent.map((visit) => (
                  <tr
                    key={visit._id}
                    className="hover:bg-slate-50/60 dark:hover:bg-slate-800/60"
                  >
                    <Td>
                      <div className="flex items-center gap-2.5">
                        <Avatar name={visit.visitorId?.fullName} src={visit.visitorId?.photo} size="xs" />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
                            {visit.visitorId?.fullName}
                          </p>
                          <p className="truncate text-xs text-slate-400 dark:text-slate-500">
                            {visit.visitorId?.organization || t('admin.dashboard.individualVisitor')}
                          </p>
                        </div>
                      </div>
                    </Td>
                    <Td>
                      <p className="text-sm text-slate-700 dark:text-slate-300">{visit.staffId?.fullName}</p>
                      <p className="text-xs text-slate-400 dark:text-slate-500">{visit.department?.name}</p>
                    </Td>
                    <Td>
                      <span className="text-sm text-slate-700 dark:text-slate-300">{formatTime(visit.checkInAt)}</span>
                    </Td>
                    <Td>
                      <VisitStatusBadge status={visit.status}>
                        {t('status.' + visit.status)}
                      </VisitStatusBadge>
                    </Td>
                  </tr>
                ))
              )}
            </tbody>
          </Table>
        </Card>

        <div className="min-w-0 space-y-5">
          <Card>
            <div className="mb-4">
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                {t('admin.dashboard.visitPurposes')}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">{t('admin.dashboard.lastThirtyDays')}</p>
            </div>
            {data?.purposes?.length ? (
              <>
                <div className="h-44 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={data.purposes}
                        dataKey="count"
                        nameKey="name"
                        innerRadius={45}
                        outerRadius={68}
                        paddingAngle={2}
                        strokeWidth={0}
                      >
                        {data.purposes.map((entry, index) => (
                          <Cell key={entry.name} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={chartTooltip}
                        itemStyle={tooltipItemStyle}
                        labelStyle={tooltipLabelStyle}
                        formatter={(value, name) => [
                          t('admin.dashboard.tooltipVisits', { count: value }),
                          translateOption(t, 'purposes', name),
                        ]}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <ul className="mt-3 space-y-1.5">
                  {data.purposes.slice(0, 5).map((purpose, index) => (
                    <li key={purpose.name} className="flex items-center gap-2 text-xs">
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: PIE_COLORS[index % PIE_COLORS.length] }}
                      />
                      <span className="min-w-0 flex-1 truncate text-slate-600 dark:text-slate-400">
                        {translateOption(t, 'purposes', purpose.name)}
                      </span>
                      <span className="font-semibold tabular-nums text-slate-800 dark:text-slate-200">
                        {formatNumber(purpose.count)}
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <EmptyState
                title={t('admin.dashboard.noPurposeData')}
                message={t('admin.dashboard.noPurposeDataText')}
              />
            )}
          </Card>

          <Card>
            <div className="mb-3">
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                {t('admin.dashboard.todayByHour')}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t('admin.dashboard.todayByHourSubtitle')}
              </p>
            </div>
            <div className="h-32 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={hourly} margin={{ top: 4, right: 0, left: -26, bottom: -8 }}>
                  <XAxis
                    dataKey="hour"
                    tick={{ fontSize: 9, fill: tickFill }}
                    axisLine={false}
                    tickLine={false}
                    interval={2}
                  />
                  <YAxis hide />
                  <Tooltip
                    contentStyle={chartTooltip}
                    itemStyle={tooltipItemStyle}
                    labelStyle={tooltipLabelStyle}
                    formatter={(value, _, item) => [
                      t('admin.dashboard.hourlyTooltip', { count: value, hour: item.payload.label }),
                      '',
                    ]}
                  />
                  <Bar dataKey="visits" fill={NAVY} radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            to: '/visitors/register',
            icon: UserPlus,
            label: t('admin.dashboard.quickRegister'),
            hint: t('admin.dashboard.quickRegisterHint'),
          },
          {
            to: '/visitors',
            icon: Users,
            label: t('admin.dashboard.quickSearch'),
            hint: t('admin.dashboard.quickSearchHint'),
          },
          {
            to: '/reports',
            icon: ClipboardList,
            label: t('admin.dashboard.quickReport'),
            hint: t('admin.dashboard.quickReportHint'),
          },
          {
            to: '/audit-logs',
            icon: CalendarDays,
            label: t('admin.dashboard.quickAudit'),
            hint: t('admin.dashboard.quickAuditHint'),
          },
        ].map((action) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.to}
              to={action.to}
              className="group flex items-center gap-3.5 rounded-xl border border-slate-200 bg-white p-4 shadow-card transition hover:border-navy-300 hover:shadow-lift dark:border-slate-800 dark:bg-slate-900 dark:hover:border-navy-600"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-navy-50 text-navy-700 transition group-hover:bg-navy-900 group-hover:text-white dark:bg-navy-900/60 dark:text-navy-200 dark:group-hover:bg-navy-700 dark:group-hover:text-white">
                <Icon className="h-5 w-5" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-slate-800 dark:text-slate-100">{action.label}</span>
                <span className="block truncate text-xs text-slate-500 dark:text-slate-400">{action.hint}</span>
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
