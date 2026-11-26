import { useEffect, useState } from 'react';
import { Search, X } from 'lucide-react';
import { cn } from '../../utils/cn';
import { useI18n } from '../../i18n/LanguageContext';

export default function SearchInput({ value = '', onChange, placeholder, className, delay = 350 }) {
  const { t } = useI18n();
  const [local, setLocal] = useState(value);
  const label = placeholder ?? t('common.searchPlaceholder');

  useEffect(() => {
    setLocal(value);
  }, [value]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (local !== value) onChange(local);
    }, delay);
    return () => clearTimeout(timer);
  }, [local, value, onChange, delay]);

  return (
    <div className={cn('relative w-full sm:max-w-xs', className)}>
      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
      <input
        type="search"
        value={local}
        onChange={(event) => setLocal(event.target.value)}
        placeholder={label}
        className="field-input py-2 pl-10 pr-9"
        aria-label={label}
      />
      {local && (
        <button
          type="button"
          onClick={() => {
            setLocal('');
            onChange('');
          }}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-200"
          aria-label={t('ui.clearSearch')}
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
