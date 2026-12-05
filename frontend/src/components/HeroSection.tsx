import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  ChevronDown,
  Dumbbell,
  HeartPulse,
  MessageCircle,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  buildGeneralEnquiryMessage,
  buildWhatsAppUrl,
  clampDarkness,
  type HeroBackgroundPosition,
  normalizeHeroPosition,
  type SiteConfig,
} from '../config/siteConfig';
import { useSiteConfig } from '../context/SiteConfigContext';

const BENEFITS = [
  { icon: Dumbbell, label: 'Build Strength' },
  { icon: HeartPulse, label: 'Improve Heart Health' },
  { icon: ShieldCheck, label: 'Manage Weight' },
  { icon: Sparkles, label: 'Feel Confident' },
] as const;

const POSITION_CLASS: Record<HeroBackgroundPosition, string> = {
  center: 'object-center',
  left: 'object-left',
  right: 'object-right',
};

interface HeroViewProps {
  siteData: SiteConfig;
  isPreview?: boolean;
  previewDevice?: 'desktop' | 'mobile';
}

export function HeroView({
  siteData,
  isPreview = false,
  previewDevice = 'desktop',
}: HeroViewProps) {
  const prefersReducedMotion = useReducedMotion();
  const whatsappHref = buildWhatsAppUrl(buildGeneralEnquiryMessage(siteData), siteData);
  const isMobilePreview = isPreview && previewDevice === 'mobile';

  const darkness = clampDarkness(siteData.media.heroBackgroundDarkness, 45);
  const overlayOpacity = darkness / 100;
  const position = normalizeHeroPosition(siteData.media.heroBackgroundPosition);
  const positionClass = POSITION_CLASS[position];

  const scrollToNextSection = () => {
    if (isPreview) return;
    document.getElementById('facilities')?.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <section
      id={isPreview ? undefined : 'home'}
      aria-label={isPreview ? 'Hero Section Live Preview' : undefined}
      className={`relative isolate flex flex-col justify-between overflow-hidden bg-[#141414] ${
        isPreview
          ? isMobilePreview
            ? 'min-h-[540px] rounded-2xl border border-white/15 px-4 py-6'
            : 'min-h-[420px] rounded-2xl border border-white/15 px-5 py-8 sm:px-8 sm:py-10'
          : 'min-h-[calc(100svh-4.5rem)] pb-24 pt-6 sm:pb-16 sm:pt-20 lg:pb-16 lg:pt-24'
      }`}
    >
      {/* Background Image Layer (unmodified opacity; darkness controlled strictly by separate overlay layer) */}
      <img
        src={siteData.media.heroImageUrl}
        alt={siteData.media.heroImageAlt}
        fetchPriority={isPreview ? undefined : 'high'}
        width={1600}
        height={900}
        data-testid={isPreview ? 'hero-preview-image' : 'hero-background-image'}
        className={`absolute inset-0 -z-20 h-full w-full object-cover ${positionClass} transition-[object-position] duration-300`}
      />

      {/* Separate Black Overlay Layer: opacity = darknessPercentage / 100 */}
      <div
        data-testid={isPreview ? 'hero-preview-overlay' : 'hero-darkness-overlay'}
        className="pointer-events-none absolute inset-0 -z-10 transition-colors duration-150"
        style={{ backgroundColor: `rgba(0, 0, 0, ${overlayOpacity})` }}
        aria-hidden="true"
      />

      {/* Main Content Container (sits cleanly above the overlay so text/buttons stay 100% crisp) */}
      <div
        className={`relative z-10 mx-auto my-auto w-full ${
          isPreview ? '' : 'max-w-7xl px-4 sm:px-6 lg:px-8'
        }`}
      >
        <div
          className={`grid items-center gap-5 sm:gap-8 ${
            isPreview
              ? isMobilePreview
                ? 'grid-cols-1 gap-5'
                : 'md:grid-cols-12'
              : 'lg:grid-cols-12 lg:gap-12'
          }`}
        >
          {/* Left Column: Headline, Copy, Primary CTAs */}
          <motion.div
            initial={prefersReducedMotion || isPreview ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: 'easeOut' }}
            className={isPreview ? (isMobilePreview ? 'col-span-1' : 'md:col-span-7') : 'lg:col-span-7'}
          >
            <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.18em] uppercase text-[#FCE38A] drop-shadow-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-[#F5C542]" aria-hidden="true" />
              <span>{siteData.brand.positioning}</span>
            </p>

            <h1
              className={`font-display mt-2.5 sm:mt-4 font-bold leading-[1.08] tracking-tight text-white drop-shadow-[0_2px_14px_rgba(0,0,0,0.45)] ${
                isPreview
                  ? isMobilePreview
                    ? 'text-3xl'
                    : 'text-3xl sm:text-4xl'
                  : 'text-4xl sm:text-5xl md:text-6xl lg:text-[4.15rem]'
              }`}
            >
              Stay <span className="italic text-gold-gradient">Fit.</span>{' '}
              <br className="hidden sm:inline" />
              Stay <span className="italic text-gold-gradient">Healthy.</span>{' '}
              <br />
              Stay <span className="italic text-gold-gradient">Happy.</span>
            </h1>

            <div
              className="mt-3.5 sm:mt-5 h-[2px] w-24 rounded-full bg-gold-gradient"
              aria-hidden="true"
            />

            <p
              className={`mt-3.5 sm:mt-5 max-w-xl leading-relaxed text-[#F3F4F6] drop-shadow-[0_1px_8px_rgba(0,0,0,0.5)] ${
                isPreview ? 'text-sm' : 'text-base sm:text-lg'
              }`}
            >
              Your fitness journey starts here. Build strength, improve your health, and feel more
              confident with{' '}
              <span className="font-semibold text-[#FCE38A]">{siteData.brand.name}</span>.
            </p>

            {/* Primary & Secondary CTAs */}
            <div
              className={`mt-4 sm:mt-7 flex gap-3 sm:gap-3.5 ${
                isMobilePreview
                  ? 'flex-col pointer-events-none'
                  : isPreview
                    ? 'flex-col sm:flex-row sm:items-center pointer-events-none'
                    : 'flex-col sm:flex-row sm:items-center'
              }`}
            >
              <a
                href="#plans"
                tabIndex={isPreview ? -1 : undefined}
                className={`inline-flex items-center justify-center gap-2.5 rounded-full bg-gold-gradient font-bold text-[#111111] shadow-[0_10px_28px_rgba(245,197,66,0.34)] transition-all duration-200 hover:-translate-y-0.5 hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FCE38A] ${
                  isPreview ? 'px-5 py-2.5 text-xs' : 'min-h-[46px] sm:min-h-[48px] px-7 py-3 sm:py-3.5 text-sm sm:text-base'
                }`}
              >
                <span>Explore Our Plans</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>

              <a
                href={whatsappHref}
                target={isPreview ? undefined : '_blank'}
                rel={isPreview ? undefined : 'noopener noreferrer'}
                tabIndex={isPreview ? -1 : undefined}
                className={`inline-flex items-center justify-center gap-2.5 rounded-full border border-white/25 bg-[#181818]/80 font-semibold text-white backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[#F5C542] hover:text-[#FCE38A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5C542] ${
                  isPreview ? 'px-5 py-2.5 text-xs' : 'min-h-[46px] sm:min-h-[48px] px-7 py-3 sm:py-3.5 text-sm sm:text-base'
                }`}
              >
                <MessageCircle className="h-4 w-4 text-[#F5C542]" aria-hidden="true" />
                <span>Enquire on WhatsApp</span>
              </a>
            </div>

            <p className="mt-4 sm:mt-7 inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.13em] uppercase text-[#FCE38A] drop-shadow-sm sm:text-sm sm:tracking-[0.2em]">
              <Sparkles className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 text-[#F5C542]" aria-hidden="true" />
              <span>{siteData.brand.highlightPill}</span>
            </p>
          </motion.div>

          {/* Right Column: Lighter, Compact "Why Women Choose Us" Card */}
          <motion.div
            initial={prefersReducedMotion || isPreview ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.1, ease: 'easeOut' }}
            className={isPreview ? (isMobilePreview ? 'col-span-1' : 'md:col-span-5') : 'lg:col-span-5'}
          >
            <div
              className={`rounded-2xl border border-white/15 bg-[#161616]/82 backdrop-blur-md shadow-[0_20px_50px_rgba(0,0,0,0.45)] ${
                isPreview ? 'p-4' : 'mx-auto max-w-md p-4 lg:ml-auto lg:mr-0 sm:p-7'
              }`}
            >
              <p className="text-xs font-semibold tracking-wide text-[#F5C542]">
                Why Women Choose Us
              </p>
              <h2
                className={`font-display mt-1 font-bold leading-snug text-white ${
                  isPreview ? 'text-base' : 'text-lg sm:text-2xl'
                }`}
              >
                Empowering Workouts in a Supportive Space
              </h2>

              {/* Clean, unboxed 2x2 benefit grid */}
              <div className="mt-3.5 grid grid-cols-2 gap-x-3 gap-y-2.5 sm:mt-5 sm:gap-x-4 sm:gap-y-3.5">
                {BENEFITS.map(({ icon: Icon, label }) => (
                  <div key={label} className="flex items-center gap-2 sm:gap-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F5C542]/15 text-[#F5C542] sm:h-9 sm:w-9">
                      <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                    </span>
                    <span
                      className={`font-medium text-neutral-100 ${
                        isPreview ? 'text-xs' : 'text-xs sm:text-sm'
                      }`}
                    >
                      {label}
                    </span>
                  </div>
                ))}
              </div>

              <p
                className={`mt-3.5 border-t border-white/10 pt-3 leading-relaxed text-neutral-300 sm:mt-5 sm:pt-4 ${
                  isPreview ? 'text-[11px]' : 'text-xs sm:text-sm'
                }`}
              >
                Zumba, aerobics, stepper, yoga, mat workouts, cardio, and strength floor — tailored
                for every stage of your fitness journey.
              </p>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Simple Scroll Indicator */}
      {!isPreview && (
        <div className="relative z-10 mt-10 flex justify-center">
          <button
            type="button"
            onClick={scrollToNextSection}
            aria-label="Scroll down to explore our facilities"
            className="group inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/20 bg-[#181818]/70 px-4 py-2 text-xs font-medium text-neutral-200 backdrop-blur-sm transition-colors hover:border-[#F5C542]/60 hover:text-[#FCE38A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5C542]"
          >
            <span>Scroll to explore</span>
            <ChevronDown
              className="h-4 w-4 text-[#F5C542] motion-safe:animate-bounce"
              aria-hidden="true"
            />
          </button>
        </div>
      )}
    </section>
  );
}

export function HeroSection() {
  const { config } = useSiteConfig();
  return <HeroView siteData={config} />;
}
