import { cn } from '../../utils/cn';

export default function Card({ children, className, padded = true }) {
  return (
    <div
      className={cn(
        'rounded-xl border border-slate-200/80 bg-white shadow-card dark:border-slate-800 dark:bg-slate-900',
        padded && 'p-5',
        className
      )}
    >
      {children}
    </div>
  );
}
