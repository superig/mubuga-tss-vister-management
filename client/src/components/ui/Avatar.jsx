import { cn } from '../../utils/cn';
import { initials } from '../../utils/format';
import { useI18n } from '../../i18n/LanguageContext';

const SIZES = {
  xs: 'h-8 w-8 text-[10px]',
  sm: 'h-9 w-9 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-16 w-16 text-lg',
  xl: 'h-20 w-20 text-2xl',
};

export default function Avatar({ name = '', src, size = 'md', className }) {
  const { t } = useI18n();

  if (src) {
    return (
      <img
        src={src}
        alt={name || t('common.visitor')}
        className={cn(
          'shrink-0 rounded-full object-cover ring-2 ring-white shadow-sm dark:ring-slate-800',
          SIZES[size],
          className
        )}
      />
    );
  }
  return (
    <span
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full bg-navy-900 font-semibold tracking-wide text-white dark:bg-navy-700',
        SIZES[size],
        className
      )}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  );
}
