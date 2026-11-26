import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Monitor, Moon, Sun } from 'lucide-react';
import { useI18n } from '../../i18n/LanguageContext';
import { useTheme, THEMES } from '../../theme/ThemeContext';
import { cn } from '../../utils/cn';

const ICONS = { light: Sun, dark: Moon, system: Monitor };

export default function ThemeSwitcher({ variant = 'compact', align = 'right', className }) {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const CurrentIcon = theme === 'system' ? Monitor : resolvedTheme === 'dark' ? Moon : Sun;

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
        aria-label={t('common.theme')}
        title={t('common.theme')}
      >
        <CurrentIcon className="h-4 w-4" />
        {variant === 'full' && <span className="text-[13px]">{t(`common.${theme}`)}</span>}
        {variant === 'full' && <ChevronDown className="h-3.5 w-3.5 opacity-70" />}
      </button>

      {open && (
        <div
          role="menu"
          className={cn(
            'absolute top-full z-[80] mt-2 w-40 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-lift animate-scale-in dark:border-slate-700 dark:bg-slate-900',
            align === 'left' ? 'left-0' : 'right-0'
          )}
        >
          {THEMES.map((item) => {
            const Icon = ICONS[item.code];
            const active = item.code === theme;
            return (
              <button
                key={item.code}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                onClick={() => {
                  setTheme(item.code);
                  setOpen(false);
                }}
                className={cn(
                  'flex w-full items-center justify-between gap-2 px-3.5 py-2 text-left text-sm transition',
                  active
                    ? 'bg-navy-50 font-semibold text-navy-800 dark:bg-navy-900/60 dark:text-navy-100'
                    : 'text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800'
                )}
              >
                <span className="flex items-center gap-2">
                  <Icon className="h-4 w-4" /> {t(item.labelKey)}
                </span>
                {active && <Check className="h-4 w-4 text-navy-600 dark:text-gold-400" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
