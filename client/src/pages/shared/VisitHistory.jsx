import { useEffect, useMemo, useState } from 'react';
import { CalendarRange, Eye, FilterX, History, Printer, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import PageHeader from '../../components/ui/PageHeader';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Avatar from '../../components/ui/Avatar';
import SearchInput from '../../components/ui/SearchInput';
import Pagination from '../../components/ui/Pagination';
import Select from '../../components/ui/Select';
import EmptyState, { InlineLoader } from '../../components/ui/EmptyState';
import { Table, Th, Td, TableEmpty } from '../../components/ui/Table';
import { VisitStatusBadge } from '../../components/ui/StatusBadges';
import VisitDetailModal from '../../components/visits/VisitDetailModal';
import usePagedList from '../../hooks/usePagedList';
import useRealtimeEvent from '../../hooks/useRealtimeEvent';
import api, { getErrorMessage } from '../../services/api';
import { formatDate, formatDuration, formatTime } from '../../utils/format';
import { useI18n } from '../../i18n/LanguageContext';

const EMPTY_FILTERS = { status: '', department: '', staffId: '', from: '', to: '' };

export default function VisitHistory({
  eyebrow = 'nav.records',
  title = 'nav.visitorHistory',
  description = 'visits.descriptionAll',
  showExport = false,
}) {
  const { t } = useI18n();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [departments, setDepartments] = useState([]);
  const [staffOptions, setStaffOptions] = useState([]);
  const [detailVisit, setDetailVisit] = useState(null);

  const params = useMemo(
    () => ({
      page,
      limit: 12,
      search: search || undefined,
      status: filters.status || undefined,
      department: filters.department || undefined,
      staffId: filters.staffId || undefined,
      from: filters.from || undefined,
      to: filters.to || undefined,
    }),
    [page, search, filters]
  );

  const { data, meta, loading, error, refetch } = usePagedList('/visits', params);

  useEffect(() => {
    Promise.all([api.get('/departments'), api.get('/staff/options')])
      .then(([deptRes, staffRes]) => {
        setDepartments(deptRes.data.data);
        setStaffOptions(staffRes.data.data);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    setPage(1);
  }, [search, filters]);

  useRealtimeEvent('visits:changed', refetch);

  const activeFilterCount = Object.values(filters).filter(Boolean).length + (search ? 1 : 0);

  const updateFilter = (field) => (event) =>
    setFilters((current) => ({ ...current, [field]: event.target.value }));

  return (
    <div className="animate-fade-in">
      <PageHeader
        eyebrow={t(eyebrow)}
        title={t(title)}
        description={t(description)}
        actions={
          <>
            <Button variant="outline" onClick={refetch}>
              <RefreshCw className="h-4 w-4" /> {t('common.refresh')}
            </Button>
            {showExport && (
              <Link to="/reports">
                <Button variant="secondary">
                  <CalendarRange className="h-4 w-4" /> {t('nav.reports')}
                </Button>
              </Link>
            )}
          </>
        }
      />

      <Card padded={false}>
        <div className="space-y-3 border-b border-slate-100 px-4 py-3.5 dark:border-slate-800">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder={t('visits.searchPlaceholder')}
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
                  <FilterX className="h-4 w-4" /> {t('visits.clearFilters', { count: activeFilterCount })}
                </Button>
              )}
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {meta ? t('visits.visitCount', { count: meta.total }) : t('common.loading')}
              </span>
            </div>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
            <Select
              value={filters.status}
              onChange={updateFilter('status')}
              aria-label={t('visits.filterByStatus')}
            >
              <option value="">{t('visits.allStatuses')}</option>
              <option value="INSIDE">{t('status.INSIDE')}</option>
              <option value="CHECKED_OUT">{t('status.CHECKED_OUT')}</option>
              <option value="CANCELLED">{t('status.CANCELLED')}</option>
            </Select>
            <Select
              value={filters.department}
              onChange={updateFilter('department')}
              aria-label={t('visits.filterByDepartment')}
            >
              <option value="">{t('visits.allDepartments')}</option>
              {departments.map((dept) => (
                <option key={dept._id} value={dept._id}>
                  {dept.name}
                </option>
              ))}
            </Select>
            <Select value={filters.staffId} onChange={updateFilter('staffId')} aria-label={t('visits.filterByHost')}>
              <option value="">{t('visits.allHosts')}</option>
              {staffOptions.map((staff) => (
                <option key={staff._id} value={staff._id}>
                  {staff.fullName}
                </option>
              ))}
            </Select>
            <div>
              <input
                type="date"
                value={filters.from}
                onChange={updateFilter('from')}
                className="field-input py-2 text-sm"
                aria-label={t('visits.fromDate')}
              />
            </div>
            <div>
              <input
                type="date"
                value={filters.to}
                onChange={updateFilter('to')}
                className="field-input py-2 text-sm"
                aria-label={t('visits.toDate')}
              />
            </div>
          </div>
        </div>

        {loading ? (
          <InlineLoader label={t('visits.loading')} />
        ) : error ? (
          <EmptyState
            icon={History}
            title={t('visits.couldNotLoad')}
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
                  <Th>{t('visits.hostAndDepartment')}</Th>
                  <Th>{t('common.purpose')}</Th>
                  <Th>{t('common.reference')}</Th>
                  <Th>{t('visits.checkedIn')}</Th>
                  <Th>{t('visits.checkedOut')}</Th>
                  <Th>{t('common.status')}</Th>
                  <Th className="text-right">{t('common.actions')}</Th>
                </tr>
              </thead>
              <tbody>
                {!data.length ? (
                  <TableEmpty
                    colSpan={8}
                    icon={History}
                    title={t('visits.noMatchTitle')}
                    message={t('visits.noMatchMessage')}
                  />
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
                              {visit.visitorId?.organization || t('visits.individualVisitor')}
                            </p>
                          </div>
                        </div>
                      </Td>
                      <Td>
                        <p className="text-sm text-slate-700 dark:text-slate-300">{visit.staffId?.fullName}</p>
                        <p className="text-xs text-slate-400 dark:text-slate-500">{visit.department?.name}</p>
                      </Td>
                      <Td>
                        <p
                          className="max-w-[200px] truncate text-sm text-slate-600 dark:text-slate-400"
                          title={visit.purpose}
                        >
                          {visit.purpose}
                        </p>
                      </Td>
                      <Td>
                        <span className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-300">
                          {visit.visitReference}
                        </span>
                        <span className="block text-[10px] text-slate-400 dark:text-slate-500">
                          {visit.badgeNumber}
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
                        <VisitStatusBadge status={visit.status} />
                      </Td>
                      <Td>
                        <div className="flex flex-wrap items-center justify-end gap-1">
                          <Button variant="ghost" size="sm" onClick={() => setDetailVisit(visit)}>
                            <Eye className="h-4 w-4" /> {t('common.view')}
                          </Button>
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
