import { useEffect, useState } from 'react';
import { Building2, CalendarClock, IdCard, LogIn, Mail, Phone, Pencil, ShieldAlert } from 'lucide-react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import Avatar from '../ui/Avatar';
import { VisitStatusBadge } from '../ui/StatusBadges';
import { InlineLoader } from '../ui/EmptyState';
import { Table, Th, Td, TableEmpty } from '../ui/Table';
import api from '../../services/api';
import { formatDate, formatDateTime, formatDuration } from '../../utils/format';
import { useI18n } from '../../i18n/LanguageContext';

export default function VisitorDetailModal({ open, visitorId, onClose, onCheckIn, onEdit, canManage }) {
  const { t } = useI18n();
  const [visitor, setVisitor] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!open || !visitorId) return undefined;
    let cancelled = false;
    setLoading(true);
    setError(false);
    api
      .get(`/visitors/${visitorId}`)
      .then(({ data }) => {
        if (!cancelled) setVisitor(data.data);
      })
      .catch(() => {
        if (!cancelled) setError(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, visitorId]);

  const idTypeLabel = (value) => {
    if (!value) return t('visitorDetail.notRecorded');
    const key = 'idTypes.' + value;
    const label = t(key);
    return label === key ? value : label;
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={t('visitorDetail.title')}
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            {t('common.close')}
          </Button>
          {canManage && visitor && (
            <Button variant="secondary" onClick={() => onEdit?.(visitor)}>
              <Pencil className="h-4 w-4" /> {t('visitorDetail.editRecord')}
            </Button>
          )}
          {canManage && visitor && visitor.stats?.insideNow === 0 && (
            <Button onClick={() => onCheckIn?.(visitor)}>
              <LogIn className="h-4 w-4" /> {t('common.checkIn')}
            </Button>
          )}
        </>
      }
    >
      {loading ? (
        <InlineLoader label={t('visitorDetail.loading')} />
      ) : error ? (
        <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">{t('visitorDetail.loadError')}</p>
      ) : visitor ? (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
            <Avatar name={visitor.fullName} src={visitor.photo} size="lg" />
            <div className="min-w-0 flex-1">
              <p className="font-display text-lg font-bold text-slate-900 dark:text-white">{visitor.fullName}</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {visitor.organization || t('visitorDetail.individualVisitor')}
              </p>
              <div className="mt-2 flex flex-wrap gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 font-medium text-slate-600 ring-1 ring-inset ring-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700">
                  <Mail className="h-3.5 w-3.5" /> {visitor.email || t('visitorDetail.noEmail')}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 font-medium text-slate-600 ring-1 ring-inset ring-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700">
                  <Phone className="h-3.5 w-3.5" /> {visitor.phone}
                </span>
              </div>
            </div>
            <div className="flex gap-2">
              <div className="rounded-lg bg-white px-3 py-2 text-center ring-1 ring-inset ring-slate-200 dark:bg-slate-900 dark:ring-slate-700">
                <p className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  {visitor.stats?.totalVisits ?? 0}
                </p>
                <p className="text-[10px] uppercase tracking-wide text-slate-400 dark:text-slate-500">
                  {t('visitorDetail.visits')}
                </p>
              </div>
              <div className="rounded-lg bg-white px-3 py-2 text-center ring-1 ring-inset ring-slate-200 dark:bg-slate-900 dark:ring-slate-700">
                <p className="font-display text-lg font-bold text-emerald-600 dark:text-emerald-400">
                  {visitor.stats?.insideNow ?? 0}
                </p>
                <p className="text-[10px] uppercase tracking-wide text-slate-400 dark:text-slate-500">
                  {t('visitorDetail.inside')}
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
              <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">
                <IdCard className="h-3.5 w-3.5" /> {t('visitorDetail.identification')}
              </p>
              <p className="mt-1 text-sm font-medium text-slate-800 dark:text-slate-200">
                {idTypeLabel(visitor.identificationType)}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{visitor.identificationReference || '—'}</p>
            </div>
            <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
              <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">
                <CalendarClock className="h-3.5 w-3.5" /> {t('visitorDetail.registered')}
              </p>
              <p className="mt-1 text-sm font-medium text-slate-800 dark:text-slate-200">
                {formatDate(visitor.createdAt)}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
              <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">
                <Building2 className="h-3.5 w-3.5" /> {t('visitorDetail.photoConsent')}
              </p>
              <p className="mt-1 text-sm font-medium text-slate-800 dark:text-slate-200">
                {visitor.photo
                  ? visitor.photoConsent
                    ? t('visitorDetail.consentGiven')
                    : t('visitorDetail.notRecorded')
                  : t('visitorDetail.noPhotoStored')}
              </p>
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{t('visitorDetail.recentVisits')}</h3>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {t('visitorDetail.lastRecords', { count: visitor.recentVisits?.length || 0 })}
              </span>
            </div>
            <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
              <Table>
                <thead>
                  <tr>
                    <Th>{t('common.reference')}</Th>
                    <Th>{t('common.host')}</Th>
                    <Th>{t('visitDetail.checkedIn')}</Th>
                    <Th>{t('common.duration')}</Th>
                    <Th>{t('common.status')}</Th>
                  </tr>
                </thead>
                <tbody>
                  {!visitor.recentVisits?.length ? (
                    <TableEmpty
                      colSpan={5}
                      title={t('visitorDetail.noVisits')}
                      message={t('visitorDetail.noVisitsMessage')}
                    />
                  ) : (
                    visitor.recentVisits.map((visit) => (
                      <tr
                        key={visit._id}
                        className="hover:bg-slate-50/60 dark:hover:bg-slate-800/50"
                      >
                        <Td>
                          <span className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-200">
                            {visit.visitReference}
                          </span>
                        </Td>
                        <Td>
                          <span className="text-sm text-slate-700 dark:text-slate-300">
                            {visit.staffId?.fullName || '—'}
                          </span>
                          <span className="block text-xs text-slate-400 dark:text-slate-500">
                            {visit.department?.name || ''}
                          </span>
                        </Td>
                        <Td>{formatDateTime(visit.checkInAt)}</Td>
                        <Td>{visit.duration ? formatDuration(visit.duration) : '—'}</Td>
                        <Td>
                          <VisitStatusBadge status={visit.status} />
                        </Td>
                      </tr>
                    ))
                  )}
                </tbody>
              </Table>
            </div>
          </div>

          {visitor.photo && !visitor.photoConsent && (
            <p className="flex items-start gap-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
              {t('visitorDetail.consentWarning')}
            </p>
          )}
        </div>
      ) : null}
    </Modal>
  );
}
