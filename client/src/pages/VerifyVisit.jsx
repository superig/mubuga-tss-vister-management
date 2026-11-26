import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Building2,
  CalendarClock,
  CheckCircle2,
  Clock3,
  QrCode,
  ScanLine,
  Search,
  ShieldCheck,
  ShieldX,
  UserCheck,
} from 'lucide-react';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import BrandLogo from '../components/ui/BrandLogo';
import LanguageSwitcher from '../components/layout/LanguageSwitcher';
import ThemeSwitcher from '../components/layout/ThemeSwitcher';
import { VisitStatusBadge } from '../components/ui/StatusBadges';
import { InlineLoader } from '../components/ui/EmptyState';
import { useSettings } from '../context/SettingsContext';
import { useI18n } from '../i18n/LanguageContext';
import api, { getErrorMessage } from '../services/api';
import { formatDateTime } from '../utils/format';

export default function VerifyVisit() {
  const { reference } = useParams();
  const { settings } = useSettings();
  const { t } = useI18n();
  const [input, setInput] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(Boolean(reference));

  useEffect(() => {
    if (!reference) return undefined;
    let cancelled = false;
    setLoading(true);
    setError('');
    setResult(null);
    api
      .get(`/public/verify/${reference}`)
      .then(({ data }) => {
        if (!cancelled) setResult(data.data);
      })
      .catch((err) => {
        if (!cancelled) setError(getErrorMessage(err));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [reference]);

  const current = result;
  const schoolName = current?.school || settings.schoolName;

  return (
    <div className="flex min-h-screen flex-col bg-slate-100 dark:bg-slate-950">
      <header className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-3 px-4 py-4 sm:px-5">
          <div className="flex min-w-0 items-center gap-3">
            <BrandLogo size="md" tone="light" />
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-bold tracking-wide text-slate-900 dark:text-slate-100">
                {schoolName}
              </p>
              <p className="truncate text-[10px] font-medium uppercase tracking-[0.16em] text-slate-400 dark:text-slate-500">
                {t('auth.verify.badgeVerification')}
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <LanguageSwitcher />
            <ThemeSwitcher />
            <Link
              to="/login"
              className="ml-1 hidden text-xs font-semibold text-navy-700 hover:text-navy-900 sm:block dark:text-navy-300 dark:hover:text-navy-100"
            >
              {t('auth.verify.staffSignIn')}
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-5 sm:py-12">
        <div className="mb-6 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-navy-700 ring-1 ring-inset ring-slate-200 dark:bg-slate-900 dark:text-navy-200 dark:ring-slate-700">
            <ScanLine className="h-3.5 w-3.5" /> {t('auth.verify.badgeVerification')}
          </span>
          <h1 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            {t('auth.verify.title')}
          </h1>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500 dark:text-slate-400">{t('auth.verify.subtitle')}</p>
          <Link
            to="/login"
            className="mt-3 inline-block text-xs font-semibold text-navy-700 hover:text-navy-900 sm:hidden dark:text-navy-300 dark:hover:text-navy-100"
          >
            {t('auth.verify.staffSignIn')}
          </Link>
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (!input.trim()) return;
            window.location.assign(`/verify/${input.trim().toUpperCase()}`);
          }}
          className="mx-auto flex max-w-md flex-col gap-2 sm:flex-row"
        >
          <Input
            icon={QrCode}
            value={input}
            onChange={(event) => setInput(event.target.value.toUpperCase())}
            placeholder="MTSS-20260101-ABCD"
            aria-label={t('auth.verify.visitRef')}
            inputClassName="font-mono tracking-wide"
          />
          <Button type="submit" size="lg" className="shrink-0">
            <Search className="h-4 w-4" /> {t('auth.verify.verify')}
          </Button>
        </form>

        <div className="mx-auto mt-8 max-w-xl">
          {loading ? (
            <div className="rounded-2xl border border-slate-200 bg-white shadow-card dark:border-slate-800 dark:bg-slate-900">
              <InlineLoader label={t('auth.verify.checking')} />
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-rose-200 bg-white p-6 shadow-card dark:border-rose-900/60 dark:bg-slate-900">
              <div className="flex items-start gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400">
                  <ShieldX className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-display text-base font-bold text-slate-900 dark:text-white">
                    {t('auth.verify.notVerifiedTitle')}
                  </p>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{error}</p>
                  <p className="mt-3 text-xs text-slate-400 dark:text-slate-500">{t('auth.verify.notVerifiedHint')}</p>
                </div>
              </div>
            </div>
          ) : current ? (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between gap-3 bg-emerald-600 px-5 py-4 text-white">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-5 w-5" />
                  <div>
                    <p className="text-sm font-bold">{t('auth.verify.genuinePass')}</p>
                    <p className="text-[11px] text-emerald-100">{t('auth.verify.issuedBy', { school: current.school })}</p>
                  </div>
                </div>
                <VisitStatusBadge status={current.status} />
              </div>

              <div className="space-y-4 p-5">
                <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-navy-900 text-sm font-bold text-white">
                    <UserCheck className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">
                      {t('auth.verify.visitor')}
                    </p>
                    <p className="font-display text-base font-bold text-slate-900 dark:text-white">{current.visitorName}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {current.organization || t('auth.verify.individualVisitor')}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">
                      {t('auth.verify.badgeNo')}
                    </p>
                    <p className="font-mono text-xs font-bold text-slate-700 dark:text-slate-200">{current.badgeNumber}</p>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
                    <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">
                      <UserCheck className="h-3.5 w-3.5" /> {t('auth.verify.host')}
                    </p>
                    <p className="mt-1 text-sm font-medium text-slate-800 dark:text-slate-200">{current.host || '—'}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{current.hostTitle}</p>
                  </div>
                  <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
                    <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">
                      <Building2 className="h-3.5 w-3.5" /> {t('auth.verify.department')}
                    </p>
                    <p className="mt-1 text-sm font-medium text-slate-800 dark:text-slate-200">{current.department || '—'}</p>
                  </div>
                  <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
                    <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">
                      <CalendarClock className="h-3.5 w-3.5" /> {t('auth.verify.checkedIn')}
                    </p>
                    <p className="mt-1 text-sm font-medium text-slate-800 dark:text-slate-200">
                      {formatDateTime(current.checkInAt)}
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
                    <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">
                      <Clock3 className="h-3.5 w-3.5" /> {t('auth.verify.checkedOut')}
                    </p>
                    <p className="mt-1 text-sm font-medium text-slate-800 dark:text-slate-200">
                      {current.checkOutAt ? formatDateTime(current.checkOutAt) : t('auth.verify.stillOnCampus')}
                    </p>
                  </div>
                </div>

                <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-800/60">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">
                    {t('auth.verify.purposeOfVisit')}
                  </p>
                  <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">{current.purpose}</p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-[10px] text-slate-400 dark:border-slate-800 dark:text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <ShieldCheck className="h-3.5 w-3.5" /> {t('auth.verify.visitRef')} {current.reference}
                  </span>
                  <span>{t('auth.verify.verifiedAt', { date: formatDateTime(current.verifiedAt) })}</span>
                </div>
                <p className="text-[10px] leading-relaxed text-slate-400 dark:text-slate-500">{t('auth.verify.privacyNote')}</p>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white/60 p-8 text-center dark:border-slate-700 dark:bg-slate-900/60">
              <QrCode className="mx-auto h-10 w-10 text-slate-300 dark:text-slate-600" />
              <p className="mt-3 text-sm font-semibold text-slate-700 dark:text-slate-200">{t('auth.verify.waitingTitle')}</p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {t('auth.verify.waitingHint', { year: new Date().getFullYear() })}
              </p>
            </div>
          )}
        </div>
      </main>

      <footer className="pb-6 text-center text-[11px] text-slate-400 dark:text-slate-500">
        {t('common.footer', { year: new Date().getFullYear(), school: schoolName })}
      </footer>
    </div>
  );
}
