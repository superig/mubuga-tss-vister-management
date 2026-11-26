import { useSettings } from '../../context/SettingsContext';
import { cn } from '../../utils/cn';

const SIZES = {
  sm: { box: 'h-9 w-9', text: 'text-base', pad: 'p-1' },
  md: { box: 'h-11 w-11', text: 'text-lg', pad: 'p-1.5' },
  lg: { box: 'h-12 w-12', text: 'text-xl', pad: 'p-1.5' },
  xl: { box: 'h-16 w-16', text: 'text-2xl', pad: 'p-2' },
};

const TONES = {
  brand: 'border border-gold-400/40 bg-white/5 text-gold-400',
  light: 'border border-slate-200 bg-white text-navy-800',
  plain: 'bg-navy-950 text-gold-400',
};

export default function BrandLogo({ size = 'md', tone = 'brand', className, src, name }) {
  const { settings } = useSettings();
  const sizing = SIZES[size] || SIZES.md;
  const logoUrl = src === undefined ? settings.logoUrl : src;
  const source = name || settings.shortName || settings.schoolName || 'M';
  const letter = source.trim().charAt(0).toUpperCase() || 'M';

  return (
    <div
      className={cn(
        'flex shrink-0 items-center justify-center overflow-hidden rounded-xl',
        sizing.box,
        TONES[tone] || TONES.brand,
        className
      )}
    >
      {logoUrl ? (
        <img
          src={logoUrl}
          alt={`${name || settings.schoolName} logo`}
          className={cn('h-full w-full object-contain', sizing.pad)}
          loading="lazy"
        />
      ) : (
        <span className={cn('font-display font-extrabold', sizing.text)}>{letter}</span>
      )}
    </div>
  );
}
