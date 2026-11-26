import { useEffect, useMemo, useState } from 'react';
import { Eye, FilterX, RefreshCw, ScrollText, ShieldCheck } from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import SearchInput from '../../components/ui/SearchInput';
import Select from '../../components/ui/Select';
import Pagination from '../../components/ui/Pagination';
import Modal from '../../components/ui/Modal';
import EmptyState, { InlineLoader } from '../../components/ui/EmptyState';
import { Table, Th, Td, TableEmpty } from '../../components/ui/Table';
import { AuditActionBadge, RoleBadge } from '../../components/ui/StatusBadges';
import usePagedList from '../../hooks/usePagedList';
import api, { getErrorMessage } from '../../services/api';
import { formatDateTime } from '../../utils/format';
import { AUDIT_ACTION_META } from '../../utils/constants';
import { useI18n } from '../../i18n/LanguageContext';

const EMPTY_FILTERS = { action: '', from: '', to: '' };

export default function AuditLogs() {
  const { t } = useI18n();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [actions, setActions] = useState([]);
  const [detail, setDetail] = useState(null);

  const params = useMemo(
    () => ({
      page,
      limit: 20,
      search: search || undefined,
      action: filters.action || undefined,
      from: filters.from || undefined,
      to: filters.to || undefined,
    }),
    [page, search, filters]
  );

  const { data, meta, loading, error, refetch } = usePagedList('/audit-logs', params);

  useEffect(() => {
    api
      .get('/audit-logs/actions')
      .then(({ data: response }) => setActions(response.data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setPage(1);
  }, [search, filters]);

  const updateFilter = (field) => (event) => setFilters((current) => ({ ...current, [field]: event.target.value }));
  const activeFilterCount = Object.values(filters).filter(Boolean).length + (search ? 1 : 0);
  const actionLabel = (action) => t('auditActions.' + action);

  return (
    <div className="animate-fade-in">
      <PageHeader
        eyebrow={t('common.administration')}
        title={t('admin.audit.title')}
        description={t('admin.audit.description')}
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
              placeholder={t('admin.audit.searchPlaceholder')}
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
                  <FilterX className="h-4 w-4" /> {t('admin.audit.clear', { count: activeFilterCount })}
                </Button>
              )}
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {meta ? t('admin.audit.entries', { count: meta.total }) : t('common.loading')}
              </span>
            </div>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-3">
            <Select
              value={filters.action}
              onChange={updateFilter('action')}
              aria-label={t('admin.audit.filterAction')}
            >
              <option value="">{t('admin.audit.allActions')}</option>
              {actions.map((action) => (
                <option key={action} value={action}>
                  {actionLabel(action)}
                </option>
              ))}
            </Select>
            <input
              type="date"
              value={filters.from}
              onChange={updateFilter('from')}
              className="field-input py-2 text-sm"
              aria-label={t('admin.audit.fromDate')}
            />
            <input
              type="date"
              value={filters.to}
              onChange={updateFilter('to')}
              className="field-input py-2 text-sm"
              aria-label={t('admin.audit.toDate')}
            />
          </div>
        </div>

        {loading ? (
          <InlineLoader label={t('admin.audit.loading')} />
        ) : error ? (
          <EmptyState
            icon={ScrollText}
            title={t('admin.audit.loadErrorTitle')}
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
                  <Th>{t('admin.audit.colWhen')}</Th>
                  <Th>{t('admin.audit.colAction')}</Th>
                  <Th>{t('admin.audit.colActor')}</Th>
                  <Th>{t('admin.audit.colDescription')}</Th>
                  <Th>{t('admin.audit.colIp')}</Th>
                  <Th className="text-right">{t('admin.audit.colDetails')}</Th>
                </tr>
              </thead>
              <tbody>
                {!data.length ? (
                  <TableEmpty
                    colSpan={6}
                    icon={ScrollText}
                    title={t('admin.audit.emptyTitle')}
                    message={t('admin.audit.emptyText')}
                  />
                ) : (
                  data.map((log) => (
                    <tr key={log._id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/60">
                      <Td>
                        <span className="whitespace-nowrap text-xs text-slate-600 dark:text-slate-400">
                          {formatDateTime(log.createdAt)}
                        </span>
                      </Td>
                      <Td>
                        <AuditActionBadge action={log.action} meta={AUDIT_ACTION_META}>
                          {actionLabel(log.action)}
                        </AuditActionBadge>
                      </Td>
                      <Td>
                        <p className="text-sm font-medium text-slate-800 dark:text-slate-100">
                          {log.actorName || t('admin.audit.system')}
                        </p>
                        {log.actorRole && (
                          <span className="mt-0.5 inline-flex">
                            <RoleBadge role={log.actorRole}>{t('roles.' + log.actorRole)}</RoleBadge>
                          </span>
                        )}
                      </Td>
                      <Td>
                        <p className="max-w-[420px] text-sm leading-snug text-slate-600 dark:text-slate-400">
                          {log.description}
                        </p>
                      </Td>
                      <Td>
                        <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                          {log.ipAddress || '—'}
                        </span>
                      </Td>
                      <Td>
                        <div className="flex justify-end">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setDetail(log)}
                            title={t('admin.audit.viewEntry')}
                            aria-label={t('admin.audit.viewEntry')}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        </div>
                      </Td>
                    </tr>
                  ))
                )}
              </tbody>
            </Table>
            <Pagination meta={meta} onPageChange={setPage} noun={t('admin.audit.paginationNoun')} />
          </>
        )}
      </Card>

      <Modal
        open={Boolean(detail)}
        onClose={() => setDetail(null)}
        title={t('admin.audit.detailTitle')}
        description={detail ? formatDateTime(detail.createdAt) : ''}
        size="md"
      >
        {detail && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <AuditActionBadge action={detail.action} meta={AUDIT_ACTION_META}>
                {actionLabel(detail.action)}
              </AuditActionBadge>
              <span className="font-mono text-xs text-slate-400 dark:text-slate-500">{detail.action}</span>
            </div>
            <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">{detail.description}</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-700">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">
                  {t('admin.audit.actor')}
                </p>
                <p className="mt-1 text-sm font-medium text-slate-800 dark:text-slate-100">
                  {detail.actorName || t('admin.audit.system')}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {detail.actorRole ? t('roles.' + detail.actorRole) : '—'}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-700">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">
                  {t('admin.audit.colIp')}
                </p>
                <p className="mt-1 font-mono text-sm text-slate-800 dark:text-slate-100">{detail.ipAddress || '—'}</p>
              </div>
            </div>
            {detail.meta && Object.keys(detail.meta).length > 0 && (
              <div>
                <p className="mb-1.5 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">
                  <ShieldCheck className="h-3.5 w-3.5" /> {t('admin.audit.recordedMetadata')}
                </p>
                <pre className="max-h-48 overflow-auto rounded-lg bg-slate-950 p-3 font-mono text-[11px] leading-relaxed text-slate-200 ring-1 ring-slate-800">
                  {JSON.stringify(detail.meta, null, 2)}
                </pre>
              </div>
            )}
            <p className="text-[10px] text-slate-400 dark:text-slate-500">
              {t('admin.audit.entryId', { id: detail._id })}
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}
