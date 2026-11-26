import { cn } from '../../utils/cn';

export default function Badge({ children, className, dot, dotClass }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium',
        className
      )}
    >
      {dot && <span className={cn('h-1.5 w-1.5 rounded-full', dotClass)} />}
      {children}
    </span>
  );
}
