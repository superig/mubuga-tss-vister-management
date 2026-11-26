import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { DoorOpen, Eye, LogIn, RefreshCw, UserCheck } from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Avatar from '../../components/ui/Avatar';
import SearchInput from '../../components/ui/SearchInput';
import Pagination from '../../components/ui/Pagination';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import EmptyState, { InlineLoader } from '../../components/ui/EmptyState';
import { Table, Th, Td, TableEmpty } from '../../components/ui/Table';
import { VisitStatusBadge, StaffResponseBadge } from '../../components/ui/StatusBadges';
import VisitDetailModal from '../../components/visits/VisitDetailModal';
import usePagedList from '../../hooks/usePagedList';
import useRealtimeEvent from '../../hooks/useRealtimeEvent';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { elapsedSince, formatTime } from '../../utils/format';
import { useI18n } from '../../i18n/LanguageContext';

export default function CheckOut() {
  const { t } = useI18n();
  const toast = useToast();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [confirmVisit, setConfirmVisit] = useState(null);
  const [checkingOut, setCheckingOut] = useState(false);
  const [detailVisit, setDetailVisit] = useState(null);

  const { data, meta, loading, error, refetch } = usePagedList('/visits/active', {
    page,
    limit: 10,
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
        t('reception.visitorCheckedOut'),
        t('reception.visitorCheckedOutToast', {
          name: confirmVisit.visitorId?.fullName || t('common.visitor'),
          time: formatTime(response.data.checkOutAt),
        })
      );
      setConfirmVisit(null);
      refetch();
    } catch (error) {
      toast.error(t('reception.checkOutFailed'), getErrorMessage(error));
    } finally {
      setCheckingOut(false);
    }
  };

  const total = meta?.total ?? 0;

  return (
    <div className="animate-fade-in">
      <PageHeader
        eyebrow={t('reception.dashboardEyebrow')}
        title={t('reception.checkOutTitle')}
        description={t('reception.checkOutDescription')}
        actions={
          <>
            <Button variant="outline" onClick={refetch}>
              <RefreshCw className="h-4 w-4" /> {t('common.refresh')}
            </Button>
            <Link to="/check-in">
              <Button variant="secondary">
                <LogIn className="h-4 w-4" /> {t('reception.checkInInstead')}
              </Button>
            </Link>
          </>
        }
      />

      <Card padded={false}>
        <div className="flex flex-col gap-3 border-b border-slate-100 px-4 py-3.5 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder={t('reception.searchCheckOutPlaceholder')}
            className="sm:max-w-sm"
          />
          <p className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
            <UserCheck className="h-4 w-4" />{' '}
            {total === 1
              ? t('reception.oneVisitorCurrentlyInside')
              : t('reception.visitorsCurrentlyInside', { count: total })}
          </p>
        </div>

        {loading ? (
          <InlineLoader label={t('reception.loadingVisitorsOnCampus')} />
        ) : error ? (
          <EmptyState
            icon={UserCheck}
            title={t('reception.couldNotLoadActiveVisitors')}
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
                  <Th>{t('common.host')}</Th>
                  <Th>{t('common.badge')}</Th>
                  <Th>{t('visits.checkedIn')}</Th>
                  <Th>{t('reception.elapsed')}</Th>
                  <Th>{t('common.status')}</Th>
                  <Th className="text-right">{t('common.actions')}</Th>
                </tr>
              </thead>
              <tbody>
                {!data.length ? (
                  <TableEmpty
                    colSpan={7}
                    icon={DoorOpen}
                    title={
                      search ? t('reception.noMatchingVisitorsInside') : t('reception.noVisitorsInsideRightNow')
                    }
                    message={search ? t('reception.noMatchingInsideMessage') : t('reception.noVisitorsInsideMessage')}
                    action={
                      <Link to="/check-in">
                        <Button size="sm">
                          <LogIn className="h-4 w-4" /> {t('reception.checkInAVisitor')}
                        </Button>
                      </Link>
                    }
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
                              {visit.visitorId?.organization || t('reception.individualVisitor')}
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
                        <span className="whitespace-nowrap text-sm text-slate-700 dark:text-slate-300">
                          {formatTime(visit.checkInAt)}
                        </span>
                      </Td>
                      <Td>
                        <span className="inline-flex whitespace-nowrap rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          {elapsedSince(visit.checkInAt)}
                        </span>
                      </Td>
                      <Td>
                        <div className="flex flex-col items-start gap-1">
                          <VisitStatusBadge status={visit.status} />
                          <StaffResponseBadge response={visit.staffResponse} />
                        </div>
                      </Td>
                      <Td>
                        <div className="flex flex-wrap items-center justify-end gap-1">
                          <Button variant="ghost" size="sm" onClick={() => setDetailVisit(visit)}>
                            <Eye className="h-4 w-4" /> {t('common.details')}
                          </Button>
                          <Button size="sm" variant="secondary" onClick={() => setConfirmVisit(visit)}>
                            <DoorOpen className="h-4 w-4" /> {t('common.checkOut')}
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

      <ConfirmDialog
        open={Boolean(confirmVisit)}
        title={t('reception.confirmCheckOutTitle')}
        message={
          confirmVisit
            ? t('reception.confirmCheckOutMessage', {
                name: confirmVisit.visitorId?.fullName || t('common.visitor'),
                duration: elapsedSince(confirmVisit.checkInAt),
              })
            : ''
        }
        confirmLabel={t('reception.confirmCheckOut')}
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
