import { Link } from 'react-router-dom';
import { BadgeCheck, QrCode, ShieldCheck, Users } from 'lucide-react';
import BrandLogo from '../components/ui/BrandLogo';
import LanguageSwitcher from '../components/layout/LanguageSwitcher';
import ThemeSwitcher from '../components/layout/ThemeSwitcher';
import { useSettings } from '../context/SettingsContext';
import { useI18n } from '../i18n/LanguageContext';

export default function AuthLayout({ children }) {
  const { settings } = useSettings();
  const { t } = useI18n();
  const schoolName = settings.schoolName || settings.shortName || 'MUBUGA TSS';

  const features = [
    { icon: Users, title: t('auth.pointWelcomeTitle'), text: t('auth.pointWelcomeText') },
    { icon: ShieldCheck, title: t('auth.pointAuditTitle'), text: t('auth.pointAuditText') },
    { icon: QrCode, title: t('auth.pointBadgeTitle'), text: t('auth.pointBadgeText') },
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 lg:grid lg:grid-cols-[1.08fr_1fr]">
      <aside className="relative hidden overflow-hidden bg-navy-950 p-12 text-white lg:flex lg:flex-col lg:justify-between xl:p-16">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage:
              'radial-gradient(circle at 18% 22%, rgba(192,149,60,0.35) 0, transparent 34%), radial-gradient(circle at 85% 12%, rgba(60,100,182,0.45) 0, transparent 40%), radial-gradient(circle at 70% 90%, rgba(192,149,60,0.18) 0, transparent 45%)',
          }}
        />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.08]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
            backgroundSize: '56px 56px',
          }}
        />

        <div className="relative">
          <Link to="/" className="flex items-center gap-3.5">
            <BrandLogo size="lg" tone="brand" className="h-12 w-12" />
            <div>
              <p className="font-display text-base font-bold tracking-wide">{schoolName}</p>
              <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-navy-200/80">
                {t('auth.schoolType')}
              </p>
            </div>
          </Link>
        </div>

        <div className="relative max-w-lg">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-gold-400/30 bg-gold-400/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-gold-300">
            <BadgeCheck className="h-3.5 w-3.5" /> {t('common.appName')}
          </span>
          <h1 className="mt-5 font-display text-4xl font-extrabold leading-[1.15] tracking-tight xl:text-[44px]">
            {t('auth.heroTitle')}
          </h1>
          <p className="mt-4 text-[15px] leading-relaxed text-navy-100/80">{t('auth.heroSubtitle')}</p>

          <div className="mt-9 space-y-4">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <div key={feature.title} className="flex gap-3.5">
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/8 ring-1 ring-white/10">
                    <Icon className="h-4 w-4 text-gold-300" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-white">{feature.title}</p>
                    <p className="mt-0.5 text-[13px] leading-snug text-navy-200/75">{feature.text}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="relative flex items-center justify-between border-t border-white/10 pt-6 text-[11px] text-navy-300/70">
          <span>{t('common.location')}</span>
          <span>{t('auth.authorised')}</span>
        </div>
      </aside>

      <main className="relative flex min-h-screen flex-col items-center justify-center px-5 py-16 sm:px-10">
        <div className="absolute right-3 top-3 flex items-center gap-1 sm:right-6 sm:top-5">
          <LanguageSwitcher />
          <ThemeSwitcher />
        </div>

        <div className="w-full max-w-[420px]">
          <div className="mb-7 flex items-center gap-3 lg:hidden">
            <BrandLogo size="md" tone="light" />
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-bold tracking-wide text-slate-900 dark:text-slate-100">
                {schoolName}
              </p>
              <p className="truncate text-[11px] font-medium uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                {t('auth.schoolType')}
              </p>
            </div>
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
