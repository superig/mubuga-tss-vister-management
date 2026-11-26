import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  CalendarDays,
  Clock3,
  Download,
  FileSpreadsheet,
  FileText,
  RefreshCw,
  RotateCcw,
  UserCheck,
  Users,
} from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Avatar from '../../components/ui/Avatar';
import StatCard from '../../components/ui/StatCard';
import EmptyState, { InlineLoader } from '../../components/ui/EmptyState';
import { Table, Th, Td, TableEmpty } from '../../components/ui/Table';
import { VisitStatusBadge } from '../../components/ui/StatusBadges';
import VisitDetailModal from '../../components/visits/VisitDetailModal';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatDuration, formatNumber, formatTime, inputDate } from '../../utils/format';
import { translateOption } from '../../utils/constants';
import { useI18n } from '../../i18n/LanguageContext';
import { useTheme } from '../../theme/ThemeContext';
import { cn } from '../../utils/cn';

const RANGES = ['daily', 'weekly', 'monthly'];

const NAVY = '#12295b';
const GOLD = '#c0953c';
const shortDay = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short' });
const longDay = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' });

export default function Reports() {
  const toast = useToast();
  const { t } = useI18n();
  const { resolvedTheme } = useTheme();
  const [range, setRange] = useState('weekly');
  const [date, setDate] = useState(inputDate());
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [exporting, setExporting] = useState(null);
  const [detailVisit, setDetailVisit] = useState(null);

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

  const load = useCallback(async () => {
    setError('');
    try {
      const { data } = await api.get('/reports/overview', { params: { range, date } });
      setReport(data.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [range, date]);

  useEffect(() => {
    setLoading(true);
    load();
  }, [load]);

  const series = useMemo(
    () =>
      (report?.series || []).map((item) => ({
        ...item,
        label: shortDay.format(new Date(`${item.date}T00:00:00`)),
      })),
    [report]
  );

  const download = async (format) => {
    setExporting(format);
    try {
      const response = await api.get('/reports/export', {
        params: { range, date, format },
        responseType: 'blob',
      });
      const extension = format === 'xlsx' ? 'xlsx' : 'pdf';
      const url = URL.createObjectURL(response.data);
      const link = document.createElement('a');
      link.href = url;
      link.download = `mubuga-tss-${range}-report-${date}.${extension}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      toast.success(
        t('admin.reports.toastExported'),
        t('admin.reports.toastExportedText', { format: extension.toUpperCase() })
      );
    } catch (error) {
      let message = getErrorMessage(error);
      if (error.response?.data instanceof Blob) {
        try {
          const text = await error.response.data.text();
          message = JSON.parse(text)?.error?.message || message;
        } catch {
          // keep the generic message
        }
      }
      toast.error(t('admin.reports.toastExportFailed'), message);
    } finally {
      setExporting(null);
    }
  };

  const stats = report?.stats;

  return (
    <div className="animate-fade-in">
      <PageHeader
        eyebrow={t('common.administration')}
        title={t('admin.reports.title')}
        description={t('admin.reports.description')}
        actions={
          <>
            <Button
              variant="outline"
              onClick={() => download('pdf')}
              loading={exporting === 'pdf'}
              disabled={exporting !== null}
            >
              <FileText className="h-4 w-4" /> {t('admin.reports.exportPdf')}
            </Button>
            <Button
              variant="secondary"
              onClick={() => download('xlsx')}
              loading={exporting === 'xlsx'}
              disabled={exporting !== null}
            >
              <FileSpreadsheet className="h-4 w-4" /> {t('admin.reports.exportExcel')}
            </Button>
            <Button variant="ghost" onClick={load}>
              <RefreshCw className="h-4 w-4" />
            </Button>
          </>
        }
      />

      <Card className="mb-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="inline-flex rounded-lg bg-slate-100 p-1 dark:bg-slate-800" role="group" aria-label={t('admin.reports.rangeAria')}>
            {RANGES.map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setRange(value)}
                className={cn(
                  'rounded-md px-4 py-1.5 text-xs font-semibold transition',
                  range === value
                    ? 'bg-white text-navy-900 shadow-sm dark:bg-slate-700 dark:text-white'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                )}
              >
                {t('admin.reports.range' + value.charAt(0).toUpperCase() + value.slice(1))}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400" htmlFor="report-date">
              {t('admin.reports.periodEnding')}
            </label>
            <input
              id="report-date"
              type="date"
              value={date}
              max={inputDate()}
              onChange={(event) => setDate(event.target.value || inputDate())}
              className="field-input w-auto py-2 text-sm"
            />
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setRange('weekly');
                setDate(inputDate());
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" /> {t('common.reset')}
            </Button>
            {report && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-navy-50 px-3 py-1 text-[11px] font-semibold text-navy-700 dark:bg-navy-900/60 dark:text-navy-200">
                <CalendarDays className="h-3.5 w-3.5" /> {report.period.label}
              </span>
            )}
          </div>
        </div>
      </Card>

      {loading ? (
        <Card>
          <InlineLoader label={t('admin.reports.building')} />
        </Card>
      ) : error ? (
        <Card>
          <EmptyState
            icon={FileText}
            title={t('admin.reports.loadErrorTitle')}
            message={error}
            action={
              <Button variant="outline" onClick={load}>
                {t('common.retry')}
              </Button>
            }
          />
        </Card>
      ) : report ? (
        <>
          <div className="mb-5 rounded-xl border border-slate-200 bg-gradient-to-r from-navy-950 to-navy-900 p-5 text-white shadow-card dark:border-navy-800">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-gold-300">
                  {report.school.schoolName} · {report.school.motto}
                </p>
                <h2 className="mt-1 font-display text-xl font-bold">
                  {t('admin.reports.reportTitle', {
                    range: t('admin.reports.range' + range.charAt(0).toUpperCase() + range.slice(1)),
                  })}
                </h2>
                <p className="mt-0.5 text-xs text-navy-200/80">{report.period.label}</p>
              </div>
              <div className="flex gap-4 text-right">
                <div>
                  <p className="text-[10px] uppercase tracking-wide text-navy-300/70">
                    {t('admin.reports.metricTotalVisits')}
                  </p>
                  <p className="font-display text-2xl font-bold text-gold-300">{formatNumber(stats.totalVisits)}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wide text-navy-300/70">
                    {t('admin.reports.metricUniqueVisitors')}
                  </p>
                  <p className="font-display text-2xl font-bold">{formatNumber(stats.uniqueVisitors)}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label={t('admin.reports.metricTotalVisits')}
              value={formatNumber(stats.totalVisits)}
              hint={t('admin.reports.totalVisitsHint', {
                completed: formatNumber(stats.completedCount),
                cancelled: formatNumber(stats.cancelledCount),
              })}
              icon={CalendarDays}
              tone="navy"
            />
            <StatCard
              label={t('admin.reports.metricUniqueVisitors')}
              value={formatNumber(stats.uniqueVisitors)}
              hint={t('admin.reports.uniqueVisitorsHint')}
              icon={Users}
              tone="sky"
            />
            <StatCard
              label={t('admin.reports.averageDuration')}
              value={stats.avgDuration ? formatDuration(stats.avgDuration) : '—'}
              hint={t('admin.reports.averageDurationHint')}
              icon={Clock3}
              tone="amber"
            />
            <StatCard
              label={t('admin.reports.insideNow')}
              value={formatNumber(stats.insideNow)}
              hint={t('admin.reports.insideNowHint', { count: formatNumber(stats.pendingAcknowledgements) })}
              icon={UserCheck}
              tone="emerald"
            />
          </div>

          <div className="mt-5 grid gap-5 xl:grid-cols-3">
            <Card className="xl:col-span-2">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                    {t('admin.reports.visitsPerDay')}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t('admin.reports.visitsPerDaySubtitle')}
                  </p>
                </div>
                {stats.peakDay && (
                  <span className="rounded-full bg-gold-50 px-2.5 py-1 text-[10px] font-semibold text-gold-700 ring-1 ring-inset ring-gold-500/20 dark:bg-gold-500/10 dark:text-gold-300 dark:ring-gold-500/30">
                    {t('admin.reports.peak', {
                      date: longDay.format(new Date(`${stats.peakDay.date}T00:00:00`)),
                      count: stats.peakDay.visits,
                    })}
                  </span>
                )}
              </div>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={series} margin={{ top: 4, right: 8, left: -18, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                    <XAxis dataKey="label" tick={{ fontSize: 10.5, fill: tickFill }} axisLine={false} tickLine={false} />
                    <YAxis
                      tick={{ fontSize: 10.5, fill: tickFill }}
                      axisLine={false}
                      tickLine={false}
                      allowDecimals={false}
                    />
                    <Tooltip
                      contentStyle={chartTooltip}
                      itemStyle={{ color: isDark ? '#e2e8f0' : '#1e293b' }}
                      labelStyle={{ color: isDark ? '#94a3b8' : '#64748b' }}
                      cursor={{ fill: isDark ? 'rgba(148,163,184,0.12)' : 'rgba(148,163,184,0.15)' }}
                    />
                    <Legend
                      wrapperStyle={{ fontSize: 11, color: isDark ? '#cbd5e1' : '#475569' }}
                      formatter={(value) => <span style={{ color: isDark ? '#cbd5e1' : '#475569' }}>{value}</span>}
                    />
                    <Bar
                      dataKey="visits"
                      name={t('admin.reports.seriesCheckIns')}
                      fill={NAVY}
                      radius={[4, 4, 0, 0]}
                      maxBarSize={26}
                    />
                    <Bar
                      dataKey="checkedOut"
                      name={t('admin.reports.seriesCompleted')}
                      fill={GOLD}
                      radius={[4, 4, 0, 0]}
                      maxBarSize={26}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card>
              <div className="mb-4">
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  {t('admin.reports.topStaff')}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">{t('admin.reports.topStaffSubtitle')}</p>
              </div>
              {!report.topStaff?.length ? (
                <EmptyState title={t('admin.reports.noHostData')} message={t('admin.reports.noHostDataText')} />
              ) : (
                <ul className="space-y-3">
                  {report.topStaff.map((staff) => (
                    <li key={staff.staffId} className="flex items-center gap-3">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-navy-50 text-[11px] font-bold text-navy-700 dark:bg-navy-900/60 dark:text-navy-200">
                        {staff.rank}
                      </span>
                      <Avatar name={staff.fullName} size="xs" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
                          {staff.fullName}
                        </p>
                        <p className="truncate text-[11px] text-slate-400 dark:text-slate-500">
                          {staff.jobTitle || t('common.department')} · {staff.department}
                        </p>
                      </div>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                        {staff.visits}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>

          <div className="mt-5 grid gap-5 xl:grid-cols-3">
            <Card>
              <h3 className="mb-3 font-display text-base font-bold text-slate-900 dark:text-white">
                {t('admin.reports.departmentBreakdown')}
              </h3>
              {!report.departments?.length ? (
                <EmptyState title={t('admin.reports.noDepartmentData')} />
              ) : (
                <div className="space-y-2.5">
                  {report.departments.map((dept) => {
                    const max = report.departments[0]?.count || 1;
                    return (
                      <div key={dept.name}>
                        <div className="flex items-center justify-between text-xs">
                          <span className="truncate text-slate-600 dark:text-slate-400">{dept.name}</span>
                          <span className="font-semibold text-slate-800 dark:text-slate-200">{dept.count}</span>
                        </div>
                        <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                          <div
                            className="h-full rounded-full bg-navy-700 dark:bg-navy-400"
                            style={{ width: `${Math.max(6, (dept.count / max) * 100)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </Card>

            <Card>
              <h3 className="mb-3 font-display text-base font-bold text-slate-900 dark:text-white">
                {t('admin.reports.purposes')}
              </h3>
              {!report.purposes?.length ? (
                <EmptyState title={t('admin.reports.noPurposeData')} />
              ) : (
                <ul className="space-y-2">
                  {report.purposes.map((purpose) => (
                    <li key={purpose.name} className="flex items-center justify-between gap-3 text-xs">
                      <span className="truncate text-slate-600 dark:text-slate-400">
                        {translateOption(t, 'purposes', purpose.name)}
                      </span>
                      <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                        {purpose.count}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            <Card>
              <div className="mb-3 flex items-center justify-between gap-2">
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  {t('admin.reports.onCampusNow')}
                </h3>
                <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                  {t('admin.reports.insideCount', { count: stats.insideNow })}
                </span>
              </div>
              {!report.currentlyInside?.length ? (
                <EmptyState title={t('admin.reports.nobodyInside')} message={t('admin.reports.nobodyInsideText')} />
              ) : (
                <ul className="max-h-64 space-y-2.5 overflow-y-auto pr-1">
                  {report.currentlyInside.map((visit) => (
                    <li key={visit._id} className="flex items-center gap-2.5">
                      <Avatar name={visit.visitorId?.fullName} src={visit.visitorId?.photo} size="xs" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-slate-800 dark:text-slate-100">
                          {visit.visitorId?.fullName}
                        </p>
                        <p className="truncate text-[10px] text-slate-400 dark:text-slate-500">
                          {visit.staffId?.fullName} · {formatTime(visit.checkInAt)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>

          <Card padded={false} className="mt-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 py-3.5 dark:border-slate-800">
              <div>
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  {t('admin.reports.visitRecords')}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t('admin.reports.recordsCount', { shown: report.visits.length, total: report.visitsTotal })}
                </p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => download('xlsx')}>
                <Download className="h-3.5 w-3.5" /> {t('admin.reports.fullListExcel')}
              </Button>
            </div>
            <div className="max-h-[520px] overflow-y-auto">
              <Table>
                <thead className="sticky top-0 z-10 bg-slate-50 dark:bg-slate-900">
                  <tr>
                    <Th>{t('common.visitor')}</Th>
                    <Th>{t('common.host')}</Th>
                    <Th>{t('common.purpose')}</Th>
                    <Th>{t('admin.reports.colCheckedIn')}</Th>
                    <Th>{t('admin.reports.colCheckedOut')}</Th>
                    <Th>{t('common.status')}</Th>
                  </tr>
                </thead>
                <tbody>
                  {!report.visits.length ? (
                    <TableEmpty
                      colSpan={6}
                      title={t('admin.reports.noVisitsTitle')}
                      message={t('admin.reports.noVisitsText')}
                    />
                  ) : (
                    report.visits.map((visit) => (
                      <tr
                        key={visit._id}
                        className="cursor-pointer hover:bg-slate-50/70 dark:hover:bg-slate-800/60"
                        onClick={() => setDetailVisit(visit)}
                      >
                        <Td>
                          <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                            {visit.visitorId?.fullName}
                          </p>
                          <p className="text-xs text-slate-400 dark:text-slate-500">
                            {visit.visitorId?.organization || '—'}
                          </p>
                        </Td>
                        <Td>
                          <p className="text-sm text-slate-700 dark:text-slate-300">{visit.staffId?.fullName}</p>
                          <p className="text-xs text-slate-400 dark:text-slate-500">{visit.department?.name}</p>
                        </Td>
                        <Td>
                          <p className="max-w-[180px] truncate text-sm text-slate-600 dark:text-slate-400">
                            {translateOption(t, 'purposes', visit.purpose)}
                          </p>
                        </Td>
                        <Td>
                          <span className="text-sm text-slate-700 dark:text-slate-300">{formatTime(visit.checkInAt)}</span>
                        </Td>
                        <Td>
                          <span className="text-sm text-slate-700 dark:text-slate-300">
                            {visit.checkOutAt ? formatTime(visit.checkOutAt) : '—'}
                          </span>
                        </Td>
                        <Td>
                          <VisitStatusBadge status={visit.status}>{t('status.' + visit.status)}</VisitStatusBadge>
                        </Td>
                      </tr>
                    ))
                  )}
                </tbody>
              </Table>
            </div>
          </Card>
        </>
      ) : null}

      <VisitDetailModal
        open={Boolean(detailVisit)}
        visit={detailVisit}
        onClose={() => setDetailVisit(null)}
        onChanged={() => {
          setDetailVisit(null);
          load();
        }}
      />
    </div>
  );
}
