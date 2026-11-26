import { cn } from '../../utils/cn';
import { useI18n } from '../../i18n/LanguageContext';

const TONES = {
  navy: 'bg-navy-50 text-navy-700 dark:bg-navy-900/60 dark:text-navy-200',
  emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-300',
  amber: 'bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-300',
  sky: 'bg-sky-50 text-sky-600 dark:bg-sky-950/50 dark:text-sky-300',
  rose: 'bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-300',
  violet: 'bg-violet-50 text-violet-600 dark:bg-violet-950/50 dark:text-violet-300',
  gold: 'bg-gold-100 text-gold-700 dark:bg-gold-500/15 dark:text-gold-300',
};

export default function StatCard({ label, value, hint, icon: Icon, tone = 'navy', trailing }) {
  return (
    <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[13px] font-medium text-slate-500 dark:text-slate-400">{label}</p>
          <p className="mt-2 font-display text-2xl font-bold tabular-nums tracking-tight text-slate-900 dark:text-white">
            {value}
          </p>
          {hint && <p className="mt-1.5 truncate text-xs text-slate-500 dark:text-slate-400">{hint}</p>}
        </div>
        {Icon && (
          <span className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-xl', TONES[tone])}>
            <Icon className="h-[22px] w-[22px]" strokeWidth={1.9} />
          </span>
        )}
        {trailing}
      </div>
    </div>
  );
}
