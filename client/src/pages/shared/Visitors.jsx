import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, LogIn, Pencil, Plus, RefreshCw, Users } from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Avatar from '../../components/ui/Avatar';
import SearchInput from '../../components/ui/SearchInput';
import Pagination from '../../components/ui/Pagination';
import Modal from '../../components/ui/Modal';
import EmptyState, { InlineLoader } from '../../components/ui/EmptyState';
import { Table, Th, Td, TableEmpty } from '../../components/ui/Table';
import VisitorDetailModal from '../../components/visitors/VisitorDetailModal';
import VisitorForm from '../../components/visitors/VisitorForm';
import usePagedList from '../../hooks/usePagedList';
import useRealtimeEvent from '../../hooks/useRealtimeEvent';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import { formatDate, formatDateTime } from '../../utils/format';
import { useI18n } from '../../i18n/LanguageContext';

export default function Visitors() {
  const { t } = useI18n();
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [detailId, setDetailId] = useState(null);
  const [editVisitor, setEditVisitor] = useState(null);
  const [saving, setSaving] = useState(false);

  const { data, meta, loading, error, refetch } = usePagedList('/visitors', {
    page,
    limit: 10,
    search: search || undefined,
  });

  useEffect(() => {
    setPage(1);
  }, [search]);

  useRealtimeEvent('visits:changed', refetch);

  const canManage = user?.role === 'ADMIN' || user?.role === 'RECEPTIONIST';

  const handleEdit = async (payload) => {
    if (!editVisitor) return;
    setSaving(true);
    try {
      await api.patch(`/visitors/${editVisitor._id}`, payload);
      toast.success(t('visitors.visitorUpdated'), t('visitors.visitorUpdatedToast', { name: payload.fullName }));
      setEditVisitor(null);
      refetch();
    } catch (err) {
      toast.error(t('visitors.couldNotUpdate'), getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <PageHeader
        eyebrow={t('visitors.eyebrow')}
        title={t('visitors.title')}
        description={t('visitors.description')}
        actions={
          <>
            <Button variant="outline" onClick={refetch}>
              <RefreshCw className="h-4 w-4" /> {t('common.refresh')}
            </Button>
            <Link to="/visitors/register">
              <Button>
                <Plus className="h-4 w-4" /> {t('reception.registerTitle')}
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
            placeholder={t('visitors.searchPlaceholder')}
            className="sm:max-w-sm"
          />
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {meta
              ? meta.total === 1
                ? t('visitors.oneOnRecord')
                : t('visitors.onRecord', { count: meta.total })
              : t('visitors.loading')}
          </p>
        </div>

        {loading ? (
          <InlineLoader label={t('visitors.loading')} />
        ) : error ? (
          <EmptyState
            icon={Users}
            title={t('visitors.couldNotLoad')}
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
                  <Th>{t('visitors.contact')}</Th>
                  <Th>{t('common.organization')}</Th>
                  <Th className="text-center">{t('visitors.visitsCount')}</Th>
                  <Th>{t('visitors.lastVisit')}</Th>
                  <Th>{t('visitors.registered')}</Th>
                  <Th className="text-right">{t('common.actions')}</Th>
                </tr>
              </thead>
              <tbody>
                {!data.length ? (
                  <TableEmpty
                    colSpan={7}
                    icon={Users}
                    title={search ? t('visitors.noMatching') : t('visitors.noneRegistered')}
                    message={search ? t('visitors.noMatchingMessage') : t('visitors.noneRegisteredMessage')}
                    action={
                      <Link to="/visitors/register">
                        <Button size="sm">
                          <Plus className="h-4 w-4" /> {t('reception.registerTitle')}
                        </Button>
                      </Link>
                    }
                  />
                ) : (
                  data.map((visitor) => (
                    <tr key={visitor._id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/50">
                      <Td>
                        <div className="flex items-center gap-2.5">
                          <Avatar name={visitor.fullName} src={visitor.photo} size="sm" />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
                              {visitor.fullName}
                            </p>
                            <p className="text-xs text-slate-400 dark:text-slate-500">
                              {visitor.email || t('visitors.noEmail')}
                            </p>
                          </div>
                        </div>
                      </Td>
                      <Td>
                        <span className="whitespace-nowrap text-sm text-slate-700 dark:text-slate-300">
                          {visitor.phone}
                        </span>
                      </Td>
                      <Td>
                        <span className="text-sm text-slate-600 dark:text-slate-400">
                          {visitor.organization || '—'}
                        </span>
                      </Td>
                      <Td className="text-center">
                        <span className="inline-flex min-w-7 items-center justify-center rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          {visitor.visitCount || 0}
                        </span>
                      </Td>
                      <Td>
                        <span className="whitespace-nowrap text-sm text-slate-600 dark:text-slate-400">
                          {visitor.lastVisit ? formatDateTime(visitor.lastVisit) : t('visitors.never')}
                        </span>
                      </Td>
                      <Td>
                        <span className="whitespace-nowrap text-sm text-slate-600 dark:text-slate-400">
                          {formatDate(visitor.createdAt)}
                        </span>
                      </Td>
                      <Td>
                        <div className="flex flex-wrap items-center justify-end gap-1">
                          <Button variant="ghost" size="sm" onClick={() => setDetailId(visitor._id)}>
                            <Eye className="h-4 w-4" /> {t('common.view')}
                          </Button>
                          {canManage && (
                            <>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setEditVisitor(visitor)}
                                title={t('common.edit')}
                                aria-label={t('common.edit')}
                              >
                                <Pencil className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => navigate(`/check-in?visitorId=${visitor._id}`)}
                              >
                                <LogIn className="h-4 w-4" /> {t('common.checkIn')}
                              </Button>
                            </>
                          )}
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

      <VisitorDetailModal
        open={Boolean(detailId)}
        visitorId={detailId}
        onClose={() => setDetailId(null)}
        canManage={canManage}
        onCheckIn={(visitor) => {
          setDetailId(null);
          navigate(`/check-in?visitorId=${visitor._id}`);
        }}
        onEdit={(visitor) => {
          setDetailId(null);
          setEditVisitor(visitor);
        }}
      />

      <Modal
        open={Boolean(editVisitor)}
        onClose={() => setEditVisitor(null)}
        title={t('visitors.editTitle')}
        description={editVisitor?.fullName}
        size="lg"
      >
        {editVisitor && (
          <VisitorForm
            initial={editVisitor}
            submitting={saving}
            allowPhotos
            submitLabel={t('visitors.saveChanges')}
            onCancel={() => setEditVisitor(null)}
            onSubmit={handleEdit}
          />
        )}
      </Modal>
    </div>
  );
}
