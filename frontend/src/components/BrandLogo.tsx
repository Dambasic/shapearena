import { useSiteConfig } from '../context/SiteConfigContext';

interface BrandLogoProps {
  variant?: 'navbar' | 'footer';
}

export function BrandLogo({ variant = 'navbar' }: BrandLogoProps) {
  const { config } = useSiteConfig();
  const { logoUrl, shortName, positioning, name } = config.brand;

  const badgeSize =
    variant === 'footer' ? 'h-12 w-12 sm:h-13 sm:w-13' : 'h-9 w-9 sm:h-11 sm:w-11';

  return (
    <span className="inline-flex items-center gap-2 sm:gap-3 group">
      <span
        className={`${badgeSize} relative flex shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#E5B84B]/80 bg-[#FAF7F0] p-1 shadow-[0_0_20px_rgba(245,197,66,0.28)] transition-transform duration-300 group-hover:scale-105`}
      >
        {logoUrl ? (
          <img
            src={logoUrl}
            alt={name}
            className="h-full w-full object-contain"
          />
        ) : (
          <span className="font-display text-sm font-bold text-[#141414]">SA</span>
        )}
      </span>

      <span className="flex flex-col leading-none">
        <span
          className={`font-display font-bold uppercase text-[#FCE38A] ${
            variant === 'footer'
              ? 'text-base sm:text-lg tracking-[0.14em]'
              : 'text-sm sm:text-lg tracking-[0.09em] sm:tracking-[0.14em]'
          }`}
        >
          {shortName}
        </span>
        <span
          className={`mt-0.5 font-medium uppercase text-neutral-300 ${
            variant === 'footer'
              ? 'text-[10px] sm:text-[11px] tracking-[0.22em]'
              : 'text-[9px] sm:text-[11px] tracking-[0.12em] sm:tracking-[0.22em]'
          }`}
        >
          Women&apos;s Fitness Club
        </span>
        {variant === 'footer' && (
          <span className="mt-1 text-[10px] font-semibold tracking-[0.2em] uppercase text-[#E5B84B]">
            {positioning}
          </span>
        )}
      </span>
    </span>
  );
}
