import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, DoorOpen, Eye, LogIn, Printer, RefreshCw } from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Avatar from '../../components/ui/Avatar';
import SearchInput from '../../components/ui/SearchInput';
import Pagination from '../../components/ui/Pagination';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import EmptyState, { InlineLoader } from '../../components/ui/EmptyState';
import { Table, Th, Td, TableEmpty } from '../../components/ui/Table';
import { StaffResponseBadge, VisitStatusBadge } from '../../components/ui/StatusBadges';
import VisitDetailModal from '../../components/visits/VisitDetailModal';
import usePagedList from '../../hooks/usePagedList';
import useRealtimeEvent from '../../hooks/useRealtimeEvent';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { elapsedSince, formatDateTime, formatTime } from '../../utils/format';
import { useI18n } from '../../i18n/LanguageContext';

export default function ActiveVisitors() {
  const toast = useToast();
  const { t } = useI18n();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [confirmVisit, setConfirmVisit] = useState(null);
  const [checkingOut, setCheckingOut] = useState(false);
  const [detailVisit, setDetailVisit] = useState(null);

  const { data, meta, loading, error, refetch } = usePagedList('/visits/active', {
    page,
    limit: 12,
    search: search || undefined,
  });

  useEffect(() => {
    setPage(1);
  }, [search]);

  useRealtimeEvent('visits:changed', refetch);

  const handleCheckOut = async () => {
    if (!confirmVisit) return;
    setCheckingOut(true);
    try {
      const { data: response } = await api.post(`/visits/${confirmVisit._id}/check-out`);
      toast.success(
        t('admin.active.toastClosed'),
        t('admin.active.toastClosedText', {
          name: confirmVisit.visitorId?.fullName,
          time: formatTime(response.data.checkOutAt),
        })
      );
      setConfirmVisit(null);
      refetch();
    } catch (error) {
      toast.error(t('admin.active.toastError'), getErrorMessage(error));
    } finally {
      setCheckingOut(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <PageHeader
        eyebrow={t('common.frontDesk')}
        title={t('admin.active.title')}
        description={t('admin.active.description')}
        actions={
          <>
            <Button variant="outline" onClick={refetch}>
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

      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Card className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-300">
            <ClipboardList className="h-5 w-5" />
          </span>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">{t('admin.active.currentlyOnCampus')}</p>
            <p className="font-display text-xl font-bold text-slate-900 dark:text-white">{meta?.total ?? 0}</p>
          </div>
        </Card>
        <Card className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-300">
            <DoorOpen className="h-5 w-5" />
          </span>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">{t('admin.active.awaitingHost')}</p>
            <p className="font-display text-xl font-bold text-slate-900 dark:text-white">
              {data.filter((visit) => visit.staffResponse === 'PENDING').length}
            </p>
          </div>
        </Card>
        <Card className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-navy-50 text-navy-700 dark:bg-navy-900/60 dark:text-navy-200">
            <LogIn className="h-5 w-5" />
          </span>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">{t('admin.active.pageLabel')}</p>
            <p className="font-display text-xl font-bold text-slate-900 dark:text-white">
              {meta?.page ?? 1} / {meta?.pages ?? 1}
            </p>
          </div>
        </Card>
      </div>

      <Card padded={false}>
        <div className="flex flex-col gap-3 border-b border-slate-100 px-4 py-3.5 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder={t('admin.active.searchPlaceholder')}
            className="sm:max-w-sm"
          />
          <p className="text-xs text-slate-500 dark:text-slate-400">{t('admin.active.sortedNote')}</p>
        </div>

        {loading ? (
          <InlineLoader label={t('admin.active.loading')} />
        ) : error ? (
          <EmptyState
            icon={ClipboardList}
            title={t('admin.active.loadErrorTitle')}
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
                  <Th>{t('admin.active.colHostDepartment')}</Th>
                  <Th>{t('common.badge')}</Th>
                  <Th>{t('nav.checkIn')}</Th>
                  <Th>{t('admin.active.colElapsed')}</Th>
                  <Th>{t('admin.active.colHostResponse')}</Th>
                  <Th className="text-right">{t('common.actions')}</Th>
                </tr>
              </thead>
              <tbody>
                {!data.length ? (
                  <TableEmpty
                    colSpan={7}
                    icon={ClipboardList}
                    title={t('admin.active.emptyTitle')}
                    message={t('admin.active.emptyText')}
                    action={
                      <Link to="/check-in">
                        <Button size="sm">
                          <LogIn className="h-4 w-4" /> {t('admin.active.checkInVisitor')}
                        </Button>
                      </Link>
                    }
                  />
                ) : (
                  data.map((visit) => (
                    <tr key={visit._id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/60">
                      <Td>
                        <div className="flex items-center gap-2.5">
                          <Avatar name={visit.visitorId?.fullName} src={visit.visitorId?.photo} size="sm" />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
                              {visit.visitorId?.fullName}
                            </p>
                            <p className="truncate text-xs text-slate-400 dark:text-slate-500">
                              {visit.visitorId?.organization || t('admin.active.individualVisitor')}
                            </p>
                          </div>
                        </div>
                      </Td>
                      <Td>
                        <p className="text-sm text-slate-700 dark:text-slate-300">{visit.staffId?.fullName}</p>
                        <p className="text-xs text-slate-400 dark:text-slate-500">{visit.department?.name}</p>
                      </Td>
                      <Td>
                        <span className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-300">
                          {visit.badgeNumber}
                        </span>
                        <span className="block font-mono text-[10px] text-slate-400 dark:text-slate-500">
                          {visit.visitReference}
                        </span>
                      </Td>
                      <Td>
                        <span className="text-sm text-slate-700 dark:text-slate-300">{formatDateTime(visit.checkInAt)}</span>
                      </Td>
                      <Td>
                        <span className="inline-flex rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                          {elapsedSince(visit.checkInAt)}
                        </span>
                      </Td>
                      <Td>
                        <div className="flex flex-col items-start gap-1">
                          <VisitStatusBadge status={visit.status}>{t('status.' + visit.status)}</VisitStatusBadge>
                          <StaffResponseBadge response={visit.staffResponse}>
                            {t('staffResponse.' + visit.staffResponse)}
                          </StaffResponseBadge>
                        </div>
                      </Td>
                      <Td>
                        <div className="flex flex-wrap items-center justify-end gap-1">
                          <Button variant="ghost" size="sm" onClick={() => setDetailVisit(visit)} title={t('common.view')}>
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Link to={`/visits/${visit._id}/badge`}>
                            <Button variant="ghost" size="sm" title={t('admin.active.reprintBadge')}>
                              <Printer className="h-4 w-4" />
                            </Button>
                          </Link>
                          <Button variant="secondary" size="sm" onClick={() => setConfirmVisit(visit)}>
                            <DoorOpen className="h-4 w-4" /> {t('common.checkOut')}
                          </Button>
                        </div>
                      </Td>
                    </tr>
                  ))
                )}
              </tbody>
            </Table>
            <Pagination meta={meta} onPageChange={setPage} noun={t('admin.active.paginationNoun')} />
          </>
        )}
      </Card>

      <ConfirmDialog
        open={Boolean(confirmVisit)}
        title={t('admin.active.confirmTitle')}
        message={
          confirmVisit
            ? t('admin.active.confirmMessage', {
                name: confirmVisit.visitorId?.fullName,
                duration: elapsedSince(confirmVisit.checkInAt),
              })
            : ''
        }
        confirmLabel={t('admin.active.confirmLabel')}
        cancelLabel={t('common.cancel')}
        tone="primary"
        loading={checkingOut}
        onConfirm={handleCheckOut}
        onCancel={() => setConfirmVisit(null)}
      />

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
