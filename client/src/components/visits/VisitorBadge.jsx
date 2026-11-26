import { QRCodeSVG } from 'qrcode.react';
import { formatDate, formatTime } from '../../utils/format';
import { useI18n } from '../../i18n/LanguageContext';

// This card is printed on paper: keep it light and do not add dark: variants.
export default function VisitorBadge({ data, className = '' }) {
  const { t } = useI18n();
  if (!data?.visit || !data?.school) return null;
  const { visit, school } = data;
  const visitor = visit.visitorId || {};
  const staff = visit.staffId || {};
  const department = visit.department || {};
  const verifyUrl = `${window.location.origin}/verify/${visit.visitReference}`;

  return (
    <div
      className={`relative w-[340px] overflow-hidden rounded-2xl border border-slate-300 bg-white shadow-lift ${className}`}
    >
      <div className="relative bg-navy-950 px-5 pb-4 pt-5 text-white">
        <div className="absolute inset-x-0 top-0 h-1 bg-gold-500" />
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-lg border border-gold-400/40 bg-white/5 font-display text-sm font-extrabold text-gold-400">
              {school.logoUrl ? (
                <img src={school.logoUrl} alt="" className="h-full w-full bg-white object-contain p-0.5" />
              ) : (
                (school.shortName || school.schoolName || 'M').slice(0, 1)
              )}
            </span>
            <div>
              <p className="font-display text-[13px] font-bold uppercase tracking-wide">{school.schoolName}</p>
              <p className="text-[9px] uppercase tracking-[0.16em] text-navy-200/80">{t('badge.visitorPass')}</p>
            </div>
          </div>
          <span className="rounded-full bg-gold-500 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wide text-navy-950">
            {visit.status === 'INSIDE' ? t('badge.validToday') : t('badge.used')}
          </span>
        </div>
        <p className="mt-3 text-[10px] leading-snug text-navy-200/80">{school.motto}</p>
      </div>

      <div className="px-5 py-4">
        <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-slate-400">{t('badge.visitor')}</p>
        <p className="mt-0.5 font-display text-xl font-extrabold leading-tight text-slate-900">
          {visitor.fullName || t('badge.visitor')}
        </p>
        <p className="text-xs text-slate-500">{visitor.organization || t('badge.individualVisitor')}</p>

        <div className="mt-3.5 grid grid-cols-2 gap-x-3 gap-y-2.5 text-[11px]">
          <div>
            <p className="font-semibold uppercase tracking-wide text-slate-400">{t('badge.host')}</p>
            <p className="font-medium text-slate-800">{staff.fullName || '—'}</p>
            <p className="text-[10px] text-slate-500">{staff.jobTitle || ''}</p>
          </div>
          <div>
            <p className="font-semibold uppercase tracking-wide text-slate-400">{t('badge.department')}</p>
            <p className="font-medium text-slate-800">{department.name || '—'}</p>
          </div>
          <div>
            <p className="font-semibold uppercase tracking-wide text-slate-400">{t('badge.date')}</p>
            <p className="font-medium text-slate-800">{formatDate(visit.checkInAt)}</p>
          </div>
          <div>
            <p className="font-semibold uppercase tracking-wide text-slate-400">{t('badge.checkedIn')}</p>
            <p className="font-medium text-slate-800">{formatTime(visit.checkInAt)}</p>
          </div>
        </div>

        <div className="mt-3.5 flex items-end justify-between gap-3 rounded-xl bg-slate-50 p-3">
          <div className="min-w-0 flex-1">
            <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-slate-400">{t('badge.badgeNo')}</p>
            <p className="font-mono text-sm font-bold text-slate-900">{visit.badgeNumber || '—'}</p>
            <p className="mt-1.5 text-[9px] font-semibold uppercase tracking-[0.16em] text-slate-400">
              {t('badge.reference')}
            </p>
            <p className="break-all font-mono text-[10px] font-semibold text-slate-700">{visit.visitReference}</p>
          </div>
          <div className="shrink-0 rounded-lg bg-white p-1.5 ring-1 ring-slate-200">
            <QRCodeSVG value={verifyUrl} size={76} level="M" bgColor="#ffffff" fgColor="#0f2557" />
          </div>
        </div>

        <p className="mt-3 text-[9px] leading-relaxed text-slate-500">{school.badgeNote}</p>
        <div className="mt-2.5 flex items-center justify-between border-t border-dashed border-slate-200 pt-2 text-[8px] uppercase tracking-wide text-slate-400">
          <span>{school.phone || school.email || t('badge.receptionDesk')}</span>
          <span>{t('badge.scanToVerify')}</span>
        </div>
      </div>
    </div>
  );
}
