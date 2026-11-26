import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../../utils/cn';
import { useI18n } from '../../i18n/LanguageContext';

export default function Pagination({ meta, onPageChange, className, noun }) {
  const { t } = useI18n();
  if (!meta || !meta.total) return null;
  const { page, pages, total, limit } = meta;
  const from = (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);
  const nounLabel = noun || t('ui.records');

  const windowSize = Math.min(5, pages);
  const start = Math.max(1, Math.min(page - Math.floor(windowSize / 2), pages - windowSize + 1));
  const numbers = Array.from({ length: windowSize }, (_, index) => start + index);

  const rangeLabel = t('ui.showRange', { from, to, total, noun: nounLabel });

  return (
    <div
      className={cn(
        'flex flex-col gap-3 border-t border-slate-100 px-4 py-3.5 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between',
        className
      )}
    >
      <p className="text-xs text-slate-500 dark:text-slate-400">{rangeLabel}</p>
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200 dark:disabled:hover:bg-transparent"
          aria-label={t('ui.previousPage')}
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        {numbers.map((number) => (
          <button
            key={number}
            type="button"
            onClick={() => onPageChange(number)}
            className={cn(
              'h-8 min-w-8 rounded-lg px-2 text-xs font-semibold transition',
              number === page
                ? 'bg-navy-900 text-white dark:bg-navy-600'
                : 'border border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
            )}
          >
            {number}
          </button>
        ))}
        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= pages}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200 dark:disabled:hover:bg-transparent"
          aria-label={t('ui.nextPage')}
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
