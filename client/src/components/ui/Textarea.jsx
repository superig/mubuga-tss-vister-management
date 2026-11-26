import { useId } from 'react';
import { cn } from '../../utils/cn';

export default function Textarea({ label, error, hint, id, className, rows = 3, required, ...props }) {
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
      <textarea
        id={fieldId}
        rows={rows}
        className={cn(
          'field-input resize-y leading-relaxed',
          error && 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/10 dark:border-rose-500/70 dark:focus:ring-rose-500/20'
        )}
        aria-invalid={Boolean(error)}
        required={required}
        {...props}
      />
      {error ? (
        <p className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">{hint}</p>
      ) : null}
    </div>
  );
}
