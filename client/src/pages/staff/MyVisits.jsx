import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Eye, FilterX, History, Printer, RefreshCw } from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Avatar from '../../components/ui/Avatar';
import SearchInput from '../../components/ui/SearchInput';
import Select from '../../components/ui/Select';
import Pagination from '../../components/ui/Pagination';
import EmptyState, { InlineLoader } from '../../components/ui/EmptyState';
import { Table, Th, Td, TableEmpty } from '../../components/ui/Table';
import { StaffResponseBadge, VisitStatusBadge } from '../../components/ui/StatusBadges';
import VisitDetailModal from '../../components/visits/VisitDetailModal';
import usePagedList from '../../hooks/usePagedList';
import useRealtimeEvent from '../../hooks/useRealtimeEvent';
import api, { getErrorMessage } from '../../services/api';
import { formatDate, formatDuration, formatTime } from '../../utils/format';
import { useI18n } from '../../i18n/LanguageContext';

const EMPTY_FILTERS = { status: '', from: '', to: '' };

export default function MyVisits() {
  const { t } = useI18n();
  const location = useLocation();
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [detailVisit, setDetailVisit] = useState(null);

  const params = useMemo(
    () => ({
      page,
      limit: 10,
      search: search || undefined,
      status: filters.status || undefined,
      from: filters.from || undefined,
      to: filters.to || undefined,
    }),
    [page, search, filters]
  );

  const { data, meta, loading, error, refetch } = usePagedList('/visits/my', params);

  useEffect(() => {
    setPage(1);
  }, [search, filters]);

  useRealtimeEvent('visits:changed', refetch);

  useEffect(() => {
    const visitId = location.state?.visitId;
    if (!visitId) return;
    let cancelled = false;
    api
      .get(`/visits/${visitId}`)
      .then(({ data: response }) => {
        if (!cancelled) setDetailVisit(response.data);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) navigate(location.pathname, { replace: true, state: null });
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.state?.visitId]);

  const activeFilterCount = Object.values(filters).filter(Boolean).length + (search ? 1 : 0);

  return (
    <div className="animate-fade-in">
      <PageHeader
        eyebrow={t('common.myWorkspace')}
        title={t('staff.myVisitsTitle')}
        description={t('staff.myVisitsDescription')}
        actions={
          <Button variant="outline" onClick={refetch}>
            <RefreshCw className="h-4 w-4" /> {t('common.refresh')}
          </Button>
        }
      />

      <Card padded={false}>
        <div className="space-y-3 border-b border-slate-100 px-4 py-3.5 dark:border-slate-800">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder={t('staff.searchMyVisitsPlaceholder')}
              className="sm:max-w-md"
            />
            <div className="flex flex-wrap items-center gap-2">
              {activeFilterCount > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setSearch('');
                    setFilters(EMPTY_FILTERS);
                  }}
                >
                  <FilterX className="h-4 w-4" /> {t('staff.clear', { count: activeFilterCount })}
                </Button>
              )}
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {meta ? t('visits.visitCount', { count: meta.total }) : t('common.loading')}
              </span>
            </div>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-3">
            <Select
              value={filters.status}
              onChange={(event) => setFilters((current) => ({ ...current, status: event.target.value }))}
              aria-label={t('visits.filterByStatus')}
            >
              <option value="">{t('visits.allStatuses')}</option>
              <option value="INSIDE">{t('staff.insideNowOption')}</option>
              <option value="CHECKED_OUT">{t('status.CHECKED_OUT')}</option>
              <option value="CANCELLED">{t('status.CANCELLED')}</option>
            </Select>
            <input
              type="date"
              value={filters.from}
              onChange={(event) => setFilters((current) => ({ ...current, from: event.target.value }))}
              className="field-input py-2 text-sm"
              aria-label={t('visits.fromDate')}
            />
            <input
              type="date"
              value={filters.to}
              onChange={(event) => setFilters((current) => ({ ...current, to: event.target.value }))}
              className="field-input py-2 text-sm"
              aria-label={t('visits.toDate')}
            />
          </div>
        </div>

        {loading ? (
          <InlineLoader label={t('staff.loadingMyVisits')} />
        ) : error ? (
          <EmptyState
            icon={History}
            title={t('staff.couldNotLoadMyVisits')}
            message={getErrorMessage(error)}
            action={
              <Button variant="outline" onClick={refetch}>
                {t('common.retry')}
              </Button>
            }
          />
        ) : (
          <>
            <Table>
              <thead>
                <tr>
                  <Th>{t('common.visitor')}</Th>
                  <Th>{t('common.purpose')}</Th>
                  <Th>{t('common.badge')}</Th>
                  <Th>{t('staff.arrived')}</Th>
                  <Th>{t('staff.left')}</Th>
                  <Th>{t('common.status')}</Th>
                  <Th className="text-right">{t('common.actions')}</Th>
                </tr>
              </thead>
              <tbody>
                {!data.length ? (
                  <TableEmpty colSpan={7} icon={History} title={t('staff.noMatch')} message={t('staff.noMatchMessage')} />
                ) : (
                  data.map((visit) => (
                    <tr key={visit._id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/50">
                      <Td>
                        <div className="flex items-center gap-2.5">
                          <Avatar name={visit.visitorId?.fullName} src={visit.visitorId?.photo} size="sm" />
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
                        <p
                          className="max-w-[220px] truncate text-sm text-slate-600 dark:text-slate-400"
                          title={visit.purpose}
                        >
                          {visit.purpose}
                        </p>
                      </Td>
                      <Td>
                        <span className="font-mono text-xs text-slate-600 dark:text-slate-400">
                          {visit.badgeNumber}
                        </span>
                        <span className="block font-mono text-[10px] text-slate-400 dark:text-slate-500">
                          {visit.visitReference}
                        </span>
                      </Td>
                      <Td>
                        <span className="whitespace-nowrap text-sm text-slate-700 dark:text-slate-300">
                          {formatTime(visit.checkInAt)}
                        </span>
                        <span className="block text-[10px] text-slate-400 dark:text-slate-500">
                          {formatDate(visit.checkInAt)}
                        </span>
                      </Td>
                      <Td>
                        {visit.checkOutAt ? (
                          <>
                            <span className="whitespace-nowrap text-sm text-slate-700 dark:text-slate-300">
                              {formatTime(visit.checkOutAt)}
                            </span>
                            <span className="block text-[10px] text-slate-400 dark:text-slate-500">
                              {visit.duration ? formatDuration(visit.duration) : ''}
                            </span>
                          </>
                        ) : (
                          <span className="text-xs text-slate-400 dark:text-slate-500">—</span>
                        )}
                      </Td>
                      <Td>
                        <div className="flex flex-col items-start gap-1">
                          <VisitStatusBadge status={visit.status} />
                          {visit.status === 'INSIDE' && <StaffResponseBadge response={visit.staffResponse} />}
                        </div>
                      </Td>
                      <Td>
                        <div className="flex flex-wrap items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setDetailVisit(visit)}
                            title={t('common.details')}
                            aria-label={t('common.details')}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            title={t('reception.printBadge')}
                            aria-label={t('reception.printBadge')}
                            onClick={() => navigate(`/visits/${visit._id}/badge`)}
                          >
                            <Printer className="h-4 w-4" />
                          </Button>
                        </div>
                      </Td>
                    </tr>
                  ))
                )}
              </tbody>
            </Table>
            <Pagination meta={meta} onPageChange={setPage} noun={t('common.visitor').toLowerCase()} />
          </>
        )}
      </Card>

      <VisitDetailModal
        open={Boolean(detailVisit)}
        visit={detailVisit}
        onClose={() => setDetailVisit(null)}
        onChanged={() => {
          setDetailVisit(null);
          refetch();
        }}
      />
    </div>
  );
}
