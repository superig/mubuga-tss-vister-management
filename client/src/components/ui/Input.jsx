import { useId } from 'react';
import { cn } from '../../utils/cn';

export default function Input({ label, error, hint, icon: Icon, id, className, inputClassName, required, ...props }) {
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
        {Icon && (
          <Icon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" aria-hidden="true" />
        )}
        <input
          id={fieldId}
          className={cn(
            'field-input',
            Icon && 'pl-10',
            error && 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/10 dark:border-rose-500/70 dark:focus:ring-rose-500/20',
            inputClassName
          )}
          aria-invalid={Boolean(error)}
          required={required}
          {...props}
        />
      </div>
      {error ? (
        <p className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">{hint}</p>
      ) : null}
    </div>
  );
}
