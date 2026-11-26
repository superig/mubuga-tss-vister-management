import { useEffect, useState } from 'react';
import {
  Building2,
  CalendarClock,
  CheckCheck,
  DoorOpen,
  Mail,
  Phone,
  Printer,
  ShieldCheck,
  Timer,
  User,
} from 'lucide-react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import Avatar from '../ui/Avatar';
import { VisitStatusBadge, StaffResponseBadge } from '../ui/StatusBadges';
import { InlineLoader } from '../ui/EmptyState';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import { useI18n } from '../../i18n/LanguageContext';
import { formatDate, formatDateTime, formatDuration } from '../../utils/format';
import { useNavigate } from 'react-router-dom';

function DetailRow({ icon: Icon, label, children }) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0">
        <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500">{label}</p>
        <div className="mt-0.5 text-sm font-medium text-slate-800 dark:text-slate-200">{children || '—'}</div>
      </div>
    </div>
  );
}

export default function VisitDetailModal({ open, visit, onClose, onChanged }) {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const { t } = useI18n();
  const [detail, setDetail] = useState(visit);
  const [loading, setLoading] = useState(false);
  const [action, setAction] = useState(null);

  const canManage = user?.role === 'ADMIN' || user?.role === 'RECEPTIONIST';
  const isStaffViewer = user?.role === 'STAFF';

  useEffect(() => {
    if (!open || !visit?._id) return undefined;
    setDetail(visit);
    let cancelled = false;
    setLoading(true);
    api
      .get(`/visits/${visit._id}`)
      .then(({ data }) => {
        if (!cancelled) setDetail(data.data);
      })
      .catch(() => {
        // The list payload is enough to show the dialog.
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, visit?._id]);

  if (!visit) return null;

  const current = detail || visit;
  const visitor = current.visitorId || {};
  const staff = current.staffId || {};
  const department = current.department || {};

  const handleCheckOut = async () => {
    setAction('check-out');
    try {
      const { data } = await api.post(`/visits/${current._id}/check-out`);
      setDetail(data.data);
      toast.success(
        t('visitDetail.checkedOutToast'),
        t('visitDetail.checkedOutToastMessage', { name: visitor.fullName || t('common.visitor') })
      );
      onChanged?.(data.data);
    } catch (error) {
      toast.error(t('visitDetail.checkOutFailed'), getErrorMessage(error));
    } finally {
      setAction(null);
    }
  };

  const handleAcknowledge = async () => {
    setAction('acknowledge');
    try {
      const { data } = await api.post(`/visits/${current._id}/acknowledge`);
      setDetail(data.data);
      toast.success(t('visitDetail.responseRecorded'), t('visitDetail.responseRecordedMessage'));
      onChanged?.(data.data);
    } catch (error) {
      toast.error(t('visitDetail.responseFailed'), getErrorMessage(error));
    } finally {
      setAction(null);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={t('visitDetail.title')}
      description={current.visitReference}
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            {t('common.close')}
          </Button>
          <Button
            variant="secondary"
            onClick={() => navigate(`/visits/${current._id}/badge`)}
          >
            <Printer className="h-4 w-4" /> {t('visitDetail.printBadge')}
          </Button>
          {isStaffViewer && current.status === 'INSIDE' && current.staffResponse === 'PENDING' && (
            <Button onClick={handleAcknowledge} loading={action === 'acknowledge'}>
              <CheckCheck className="h-4 w-4" /> {t('visitDetail.iAmReady')}
            </Button>
          )}
          {canManage && current.status === 'INSIDE' && (
            <Button onClick={handleCheckOut} loading={action === 'check-out'}>
              <DoorOpen className="h-4 w-4" /> {t('visitDetail.checkOut')}
            </Button>
          )}
        </>
      }
    >
      {loading && !detail?.visitorId?.fullName ? (
        <InlineLoader label={t('visitDetail.loading')} />
      ) : (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
            <div className="flex items-center gap-3">
              <Avatar name={visitor.fullName} src={visitor.photo} size="md" />
              <div>
                <p className="font-display text-base font-bold text-slate-900 dark:text-white">
                  {visitor.fullName || t('common.visitor')}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {visitor.organization || t('visitDetail.walkInVisitor')}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <VisitStatusBadge status={current.status} />
              {current.status === 'INSIDE' && <StaffResponseBadge response={current.staffResponse} />}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <DetailRow icon={User} label={t('visitDetail.hostStaff')}>
              {staff.fullName}
              {staff.jobTitle ? (
                <span className="block text-xs font-normal text-slate-500 dark:text-slate-400">{staff.jobTitle}</span>
              ) : null}
            </DetailRow>
            <DetailRow icon={Building2} label={t('common.department')}>
              {department.name}
            </DetailRow>
            <DetailRow icon={CalendarClock} label={t('visitDetail.checkedIn')}>
              {formatDateTime(current.checkInAt)}
              <span className="block text-xs font-normal text-slate-500 dark:text-slate-400">
                {formatDate(current.checkInAt)}
              </span>
            </DetailRow>
            <DetailRow icon={CalendarClock} label={t('visitDetail.checkedOut')}>
              {current.checkOutAt
                ? formatDateTime(current.checkOutAt)
                : current.status === 'INSIDE'
                  ? t('visitDetail.stillInside')
                  : '—'}
            </DetailRow>
            <DetailRow icon={Timer} label={t('visitDetail.duration')}>
              {current.duration
                ? formatDuration(current.duration)
                : current.status === 'INSIDE'
                  ? t('visitDetail.inProgress')
                  : '—'}
            </DetailRow>
            <DetailRow icon={ShieldCheck} label={t('visitDetail.badgeNumber')}>{current.badgeNumber}</DetailRow>
            <DetailRow icon={Phone} label={t('visitDetail.visitorPhone')}>{visitor.phone}</DetailRow>
            <DetailRow icon={Mail} label={t('visitDetail.visitorEmail')}>{visitor.email}</DetailRow>
          </div>

          <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500">
              {t('visitDetail.purposeOfVisit')}
            </p>
            <p className="mt-1 text-sm leading-relaxed text-slate-700 dark:text-slate-300">{current.purpose}</p>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-1.5 border-t border-slate-100 pt-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
            <span>
              {t('visitDetail.registeredBy')}{' '}
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                {current.registeredBy?.fullName || t('visitDetail.reception')}
              </span>
            </span>
            <span>
              {t('visitDetail.reference')}{' '}
              <span className="font-mono font-semibold text-slate-700 dark:text-slate-200">
                {current.visitReference}
              </span>
            </span>
            {current.staffRespondedAt && (
              <span>{t('visitDetail.hostConfirmed', { time: formatDateTime(current.staffRespondedAt) })}</span>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
}
