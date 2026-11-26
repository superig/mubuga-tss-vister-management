import { useId } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '../../utils/cn';

export default function Select({ label, error, hint, id, className, children, required, ...props }) {
  const autoId = useId();
  const fieldId = id || autoId;

  return (
    <div className={cn('w-full', className)}>
      {label && (
        <label htmlFor={fieldId} className="field-label">
          {label}
          {required && <span className="ml-0.5 text-rose-500">*</span>}
        </label>
      )}
      <div className="relative">
        <select
          id={fieldId}
          className={cn(
            'field-input appearance-none pr-10',
            error && 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/10 dark:border-rose-500/70 dark:focus:ring-rose-500/20'
          )}
          aria-invalid={Boolean(error)}
          required={required}
          {...props}
        >
          {children}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
      </div>
      {error ? (
        <p className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">{hint}</p>
      ) : null}
    </div>
  );
}
