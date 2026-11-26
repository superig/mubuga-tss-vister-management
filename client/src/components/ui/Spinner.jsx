import { Loader2 } from 'lucide-react';
import { useI18n } from '../../i18n/LanguageContext';

export function Spinner({ className = 'h-5 w-5' }) {
  return <Loader2 className={`animate-spin text-navy-700 dark:text-navy-300 ${className}`} />;
}

export default function PageLoader({ label }) {
  const { t } = useI18n();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-5 bg-slate-50 dark:bg-slate-950">
      <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-navy-950 shadow-lift">
        <span className="font-display text-xl font-extrabold text-gold-400">M</span>
        <Loader2 className="absolute -bottom-2 -right-2 h-6 w-6 animate-spin rounded-full bg-white p-1 text-navy-700 dark:bg-slate-900 dark:text-navy-300" />
      </div>
      <p className="text-sm text-slate-500 dark:text-slate-400">{label ?? t('ui.pageLoaderLabel')}</p>
    </div>
  );
}
