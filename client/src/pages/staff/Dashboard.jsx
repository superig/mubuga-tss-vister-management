import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BellRing,
  CheckCheck,
  Clock3,
  History,
  Printer,
  RefreshCw,
  Timer,
  UserCheck,
  Users,
} from 'lucide-react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import PageHeader from '../../components/ui/PageHeader';
import StatCard from '../../components/ui/StatCard';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Avatar from '../../components/ui/Avatar';
import { InlineLoader } from '../../components/ui/EmptyState';
import { StaffResponseBadge, VisitStatusBadge } from '../../components/ui/StatusBadges';
import { Table, Th, Td, TableEmpty } from '../../components/ui/Table';
import useRealtimeEvent from '../../hooks/useRealtimeEvent';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { elapsedSince, formatNumber, formatTime } from '../../utils/format';
import { useI18n } from '../../i18n/LanguageContext';
import { useTheme } from '../../theme/ThemeContext';

const NAVY = '#12295b';

export default function StaffDashboard() {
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
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [acknowledging, setAcknowledging] = useState(null);

  const load = useCallback(async () => {
    setError('');
    try {
      const { data: response } = await api.get('/dashboard/staff');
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

  const acknowledge = async (visit) => {
    setAcknowledging(visit._id);
    try {
      await api.post(`/visits/${visit._id}/acknowledge`);
      toast.success(t('staff.receptionNotified'), t('staff.receptionNotifiedToast'));
      load();
    } catch (error) {
      toast.error(t('staff.couldNotUpdateVisit'), getErrorMessage(error));
    } finally {
      setAcknowledging(null);
    }
  };

  if (loading) {
    return (
      <Card>
        <InlineLoader label={t('staff.loadingVisitors')} />
      </Card>
    );
  }

  const stats = data?.stats;
  const trend = (data?.trend || []).map((item) => ({
    ...item,
    label: new Intl.DateTimeFormat(locale, { day: '2-digit', month: 'short' }).format(
      new Date(`${item.date}T00:00:00`)
    ),
  }));

  return (
    <div className="animate-fade-in">
      <PageHeader
        eyebrow={t('common.myWorkspace')}
        title={
          data?.staff
            ? t('staff.welcomeNamed', { name: data.staff.fullName.split(' ')[0] })
            : t('staff.welcome')
        }
        description={
          data?.staff
            ? t('staff.descriptionWithProfile', {
                jobTitle: data.staff.jobTitle || '',
                department: data.staff.department?.name || t('staff.noDepartment'),
              })
            : t('staff.descriptionNoProfile')
        }
        actions={
          <>
            <Button variant="outline" onClick={load}>
              <RefreshCw className="h-4 w-4" /> {t('common.refresh')}
            </Button>
            <Link to="/staff/notifications">
              <Button variant="secondary">
                <BellRing className="h-4 w-4" /> {t('common.notifications')}
              </Button>
            </Link>
          </>
        }
      />

      {error && (
        <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
          {error}
        </div>
      )}

      {!data?.staff ? (
        <Card>
          <div className="py-10 text-center">
            <Users className="mx-auto h-10 w-10 text-slate-300 dark:text-slate-600" />
            <p className="mt-3 text-sm font-semibold text-slate-800 dark:text-slate-100">
              {t('staff.noProfileLinked')}
            </p>
            <p className="mx-auto mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">
              {t('staff.noProfileLinkedMessage')}
            </p>
          </div>
        </Card>
      ) : (
        <>
          {stats.awaitingConfirmation > 0 && (
            <div className="mb-5 flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-900/60 dark:bg-amber-950/40 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300">
                  <BellRing className="h-4.5 w-4.5" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-amber-900 dark:text-amber-200">
                    {stats.awaitingConfirmation === 1
                      ? t('staff.awaitingTitleOne')
                      : t('staff.awaitingTitle', { count: stats.awaitingConfirmation })}
                  </p>
                  <p className="mt-0.5 text-xs text-amber-800 dark:text-amber-300">{t('staff.awaitingMessage')}</p>
                </div>
              </div>
              <a href="#active-visitors">
                <Button size="sm" variant="gold">
                  {t('staff.viewVisitors')}
                </Button>
              </a>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label={t('staff.visitorsToday')}
              value={formatNumber(stats.todayVisitors)}
              hint={t('staff.visitorsTodayHint')}
              icon={Users}
              tone="navy"
            />
            <StatCard
              label={t('staff.insideNow')}
              value={formatNumber(stats.insideNow)}
              hint={t('staff.insideNowHint')}
              icon={UserCheck}
              tone="emerald"
            />
            <StatCard
              label={t('staff.awaitingConfirmation')}
              value={formatNumber(stats.awaitingConfirmation)}
              hint={t('staff.awaitingConfirmationHint')}
              icon={BellRing}
              tone="amber"
            />
            <StatCard
              label={t('staff.totalVisits')}
              value={formatNumber(stats.totalVisits)}
              hint={t('staff.weekVisitsHint', { count: formatNumber(stats.weekVisits) })}
              icon={Timer}
              tone="violet"
            />
          </div>

          <div className="mt-5 grid gap-5 xl:grid-cols-3">
            <Card className="xl:col-span-2" >
              <div id="active-visitors" className="mb-3 flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                    {t('staff.visitorsWaitingNow')}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{t('staff.visitorsWaitingCaption')}</p>
                </div>
                <Link
                  to="/staff/visits"
                  className="shrink-0 text-xs font-semibold text-navy-700 hover:text-navy-900 dark:text-navy-300 dark:hover:text-gold-400"
                >
                  {t('staff.visitHistory')}
                </Link>
              </div>

              {!data.activeVisits?.length ? (
                <div className="rounded-xl border border-dashed border-slate-200 px-5 py-10 text-center dark:border-slate-700">
                  <UserCheck className="mx-auto h-8 w-8 text-slate-300 dark:text-slate-600" />
                  <p className="mt-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
                    {t('staff.noVisitorsWaiting')}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    {t('staff.noVisitorsWaitingMessage')}
                  </p>
                </div>
              ) : (
                <ul className="space-y-3">
                  {data.activeVisits.map((visit) => (
                    <li
                      key={visit._id}
                      className="flex flex-col gap-3 rounded-xl border border-slate-200 p-3.5 dark:border-slate-800 sm:flex-row sm:items-center"
                    >
                      <Avatar name={visit.visitorId?.fullName} src={visit.visitorId?.photo} size="md" />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {visit.visitorId?.fullName}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {visit.visitorId?.organization || t('staff.individualVisitor')}
                        </p>
                        <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                          <span className="font-medium">{visit.purpose}</span>
                        </p>
                        <p className="mt-1 flex flex-wrap items-center gap-2 text-[10px] text-slate-400 dark:text-slate-500">
                          <span className="inline-flex items-center gap-1">
                            <Clock3 className="h-3 w-3" />{' '}
                            {t('staff.arrivedWaiting', {
                              time: formatTime(visit.checkInAt),
                              duration: elapsedSince(visit.checkInAt),
                            })}
                          </span>
                          <span className="font-mono">{visit.visitReference}</span>
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <StaffResponseBadge response={visit.staffResponse} />
                        <Link to={`/visits/${visit._id}/badge`}>
                          <Button
                            variant="ghost"
                            size="sm"
                            title={t('reception.printBadge')}
                            aria-label={t('reception.printBadge')}
                          >
                            <Printer className="h-4 w-4" />
                          </Button>
                        </Link>
                        {visit.staffResponse === 'PENDING' && (
                          <Button
                            size="sm"
                            onClick={() => acknowledge(visit)}
                            loading={acknowledging === visit._id}
                          >
                            <CheckCheck className="h-4 w-4" /> {t('staff.iAmReady')}
                          </Button>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            <Card>
              <div className="mb-3">
                <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  {t('staff.yourWeek')}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">{t('staff.yourWeekCaption')}</p>
              </div>
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trend} margin={{ top: 4, right: 4, left: -26, bottom: 0 }}>
                    <defs>
                      <linearGradient id="staffTrend" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={NAVY} stopOpacity={0.22} />
                        <stop offset="100%" stopColor={NAVY} stopOpacity={0.01} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                    <XAxis
                      dataKey="label"
                      tick={{ fontSize: 9.5, fill: tickFill }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 9.5, fill: tickFill }}
                      axisLine={false}
                      tickLine={false}
                      allowDecimals={false}
                    />
                    <Tooltip
                      contentStyle={tooltipStyle}
                      labelStyle={{ color: tickFill }}
                      cursor={{ stroke: gridStroke }}
                      formatter={(value) => [
                        t('staff.chartVisitorTooltip', { count: value }),
                        t('staff.chartVisitors'),
                      ]}
                    />
                    <Area type="monotone" dataKey="visits" stroke={NAVY} strokeWidth={2.2} fill="url(#staffTrend)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-3 rounded-lg bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
                {t('staff.weekNote')}
              </div>
            </Card>
          </div>

          <Card padded={false} className="mt-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-3.5 dark:border-slate-800">
              <div>
                <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  {t('staff.todaysVisitors')}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">{t('staff.todaysVisitorsCaption')}</p>
              </div>
              <Link to="/staff/visits">
                <Button variant="ghost" size="sm">
                  <History className="h-4 w-4" /> {t('staff.fullHistory')}
                </Button>
              </Link>
            </div>
            <Table>
              <thead>
                <tr>
                  <Th>{t('common.visitor')}</Th>
                  <Th>{t('common.purpose')}</Th>
                  <Th>{t('common.badge')}</Th>
                  <Th>{t('staff.arrived')}</Th>
                  <Th>{t('common.status')}</Th>
                </tr>
              </thead>
              <tbody>
                {!data.todayVisits?.length ? (
                  <TableEmpty
                    colSpan={5}
                    title={t('staff.noVisitorsToday')}
                    message={t('staff.noVisitorsTodayMessage')}
                  />
                ) : (
                  data.todayVisits.map((visit) => (
                    <tr key={visit._id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/50">
                      <Td>
                        <div className="flex items-center gap-2.5">
                          <Avatar name={visit.visitorId?.fullName} src={visit.visitorId?.photo} size="xs" />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
                              {visit.visitorId?.fullName}
                            </p>
                            <p className="truncate text-xs text-slate-400 dark:text-slate-500">
                              {visit.visitorId?.organization || t('staff.individualVisitor')}
                            </p>
                          </div>
                        </div>
                      </Td>
                      <Td>
                        <p className="max-w-[240px] truncate text-sm text-slate-600 dark:text-slate-400">
                          {visit.purpose}
                        </p>
                      </Td>
                      <Td>
                        <span className="font-mono text-xs text-slate-600 dark:text-slate-400">
                          {visit.badgeNumber}
                        </span>
                      </Td>
                      <Td>
                        <span className="whitespace-nowrap text-sm text-slate-700 dark:text-slate-300">
                          {formatTime(visit.checkInAt)}
                        </span>
                      </Td>
                      <Td>
                        <VisitStatusBadge status={visit.status} />
                      </Td>
                    </tr>
                  ))
                )}
              </tbody>
            </Table>
          </Card>
        </>
      )}
    </div>
  );
}
