import { Loader2 } from 'lucide-react';
import { cn } from '../../utils/cn';

const VARIANTS = {
  primary:
    'bg-navy-900 text-white shadow-sm hover:bg-navy-800 focus-visible:ring-navy-900/30 dark:bg-navy-700 dark:text-white dark:hover:bg-navy-600 dark:focus-visible:ring-navy-400/30',
  secondary:
    'bg-navy-50 text-navy-800 hover:bg-navy-100 focus-visible:ring-navy-700/20 dark:bg-navy-900/60 dark:text-navy-200 dark:hover:bg-navy-800 dark:hover:text-white dark:focus-visible:ring-navy-400/20',
  outline:
    'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 focus-visible:ring-slate-400/30 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-white dark:focus-visible:ring-navy-400/20',
  ghost:
    'text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus-visible:ring-slate-400/30 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white dark:focus-visible:ring-navy-400/20',
  danger:
    'bg-rose-600 text-white shadow-sm hover:bg-rose-500 focus-visible:ring-rose-600/30 dark:bg-rose-600 dark:hover:bg-rose-500 dark:focus-visible:ring-rose-400/30',
  gold: 'bg-gold-500 text-navy-950 shadow-sm hover:bg-gold-400 focus-visible:ring-gold-500/30',
};

const SIZES = {
  sm: 'h-9 gap-1.5 px-3 text-xs',
  md: 'h-10 gap-2 px-4 text-sm',
  lg: 'h-11 gap-2 px-5 text-sm',
  icon: 'h-10 w-10',
};

export function buttonStyles({ variant = 'primary', size = 'md', className } = {}) {
  return cn(
    'inline-flex select-none items-center justify-center rounded-lg font-medium transition focus:outline-none focus-visible:ring-4 disabled:cursor-not-allowed disabled:opacity-60 dark:disabled:opacity-40',
    VARIANTS[variant],
    SIZES[size],
    className
  );
}

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className,
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      className={buttonStyles({ variant, size, className })}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}
