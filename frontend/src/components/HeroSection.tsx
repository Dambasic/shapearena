import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  ChevronDown,
  MessageCircle,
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
          : 'min-h-[calc(100svh-4.5rem)] pb-20 pt-10 sm:pb-16 sm:pt-20 lg:pb-16 lg:pt-24'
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

      {/* Main Content Container — positioned on the right side so hero subject on left stays open */}
      <div
        className={`relative z-10 mx-auto my-auto w-full ${
          isPreview ? '' : 'max-w-7xl px-4 sm:px-6 lg:px-8'
        }`}
      >
        <div
          className={`flex ${
            isMobilePreview ? 'justify-start' : 'justify-end'
          }`}
        >
          <motion.div
            initial={prefersReducedMotion || isPreview ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: 'easeOut' }}
            className={`w-full ${
              isPreview
                ? isMobilePreview
                  ? 'max-w-full'
                  : 'md:w-[58%] md:max-w-lg'
                : 'md:w-[58%] lg:w-[50%] lg:max-w-xl'
            }`}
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
              Stay <span className="text-gold-gradient">Fit.</span>{' '}
              <br className="hidden sm:inline" />
              Stay <span className="text-gold-gradient">Healthy.</span>{' '}
              <br />
              Stay <span className="text-gold-gradient">Happy.</span>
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
              className={`mt-5 sm:mt-7 flex gap-3 sm:gap-3.5 ${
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

            <p className="mt-5 sm:mt-7 inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.13em] uppercase text-[#FCE38A] drop-shadow-sm sm:text-sm sm:tracking-[0.2em]">
              <Sparkles className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 text-[#F5C542]" aria-hidden="true" />
              <span>{siteData.brand.highlightPill}</span>
            </p>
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
