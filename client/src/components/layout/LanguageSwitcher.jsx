import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Languages } from 'lucide-react';
import { useI18n } from '../../i18n/LanguageContext';
import { cn } from '../../utils/cn';

export default function LanguageSwitcher({ variant = 'compact', align = 'right', className }) {
  const { lang, setLang, languages, t } = useI18n();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const current = languages.find((item) => item.code === lang) || languages[0];

  useEffect(() => {
    if (!open) return undefined;
    const onPointer = (event) => {
      if (ref.current && !ref.current.contains(event.target)) setOpen(false);
    };
    const onKey = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className={cn('relative', className)} ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="inline-flex items-center gap-1.5 rounded-lg px-2 py-2 text-xs font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t('common.language')}
        title={t('common.language')}
      >
        <Languages className="h-4 w-4" />
        {variant !== 'icon' && (
          <span className={variant === 'full' ? 'text-[13px]' : 'hidden sm:inline'}>{current.native}</span>
        )}
        {variant !== 'icon' && <ChevronDown className="hidden h-3.5 w-3.5 opacity-70 sm:block" />}
      </button>

      {open && (
        <div
          role="menu"
          className={cn(
            'absolute top-full z-[80] mt-2 w-48 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-lift animate-scale-in dark:border-slate-700 dark:bg-slate-900',
            align === 'left' ? 'left-0' : 'right-0'
          )}
        >
          {languages.map((item) => (
            <button
              key={item.code}
              type="button"
              role="menuitemradio"
              aria-checked={item.code === lang}
              onClick={() => {
                setLang(item.code);
                setOpen(false);
              }}
              className={cn(
                'flex w-full items-center justify-between gap-2 px-3.5 py-2 text-left text-sm transition',
                item.code === lang
                  ? 'bg-navy-50 font-semibold text-navy-800 dark:bg-navy-900/60 dark:text-navy-100'
                  : 'text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800'
              )}
            >
              <span className="flex items-center gap-2">
                <span className="w-6 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  {item.short}
                </span>
                {item.native}
              </span>
              {item.code === lang && <Check className="h-4 w-4 text-navy-600 dark:text-gold-400" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
