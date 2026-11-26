import { Inbox, Loader2 } from 'lucide-react';
import { cn } from '../../utils/cn';
import { useI18n } from '../../i18n/LanguageContext';

export default function EmptyState({ icon: Icon = Inbox, title, message, action, className }) {
  const { t } = useI18n();

  return (
    <div className={cn('flex flex-col items-center justify-center px-6 py-14 text-center', className)}>
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
        <Icon className="h-7 w-7" strokeWidth={1.6} />
      </span>
      <h3 className="mt-4 text-sm font-semibold text-slate-900 dark:text-white">{title ?? t('ui.notHere')}</h3>
      {message && <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">{message}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function InlineLoader({ label, className }) {
  const { t } = useI18n();

  return (
    <div
      className={cn(
        'flex items-center justify-center gap-2 py-14 text-sm text-slate-500 dark:text-slate-400',
        className
      )}
    >
      <Loader2 className="h-5 w-5 animate-spin text-navy-700 dark:text-navy-300" />
      {label ?? t('ui.spinnerLabel')}
    </div>
  );
}
