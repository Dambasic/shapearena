import { ArrowUpRight, Instagram } from 'lucide-react';
import { useSiteConfig } from '../context/SiteConfigContext';

export function FeaturedInstagramSection() {
  const { config } = useSiteConfig();

  return (
    <section
      aria-labelledby="featured-cover-heading"
      className="border-t border-[#E4D8C1] bg-[#F2ECE0] py-16 text-white sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="group relative flex min-h-[430px] w-full items-end overflow-hidden rounded-3xl border border-[#E5B84B]/40 bg-[#121212] shadow-[0_24px_60px_rgba(10,10,10,0.18)] sm:min-h-[410px] sm:items-center lg:min-h-[440px]">
          <img
            src={config.media.coverImageUrl}
            alt={config.media.coverImageAlt}
            loading="lazy"
            decoding="async"
            width={1600}
            height={900}
            className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
          />

          <div
            className="absolute inset-0 bg-gradient-to-r from-[#080808]/92 via-[#0A0A0A]/75 to-[#0A0A0A]/45"
            aria-hidden="true"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#080808]/92 via-[#080808]/35 to-transparent sm:hidden"
            aria-hidden="true"
          />

          <div className="relative z-10 max-w-xl p-6 sm:p-10 lg:p-14">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#E5B84B]/50 bg-[#0A0A0A]/75 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-[#FCE38A] backdrop-blur-sm">
              <Instagram className="h-3.5 w-3.5 text-[#F5C542]" aria-hidden="true" />
              <span>{config.contact.instagramHandle}</span>
            </span>

            <h2
              id="featured-cover-heading"
              className="font-display mt-4 text-3xl font-bold leading-tight text-white sm:text-4xl lg:text-5xl"
            >
              Make Fitness a <span className="italic text-gold-gradient">Priority Again.</span>
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-neutral-200 sm:mt-4 sm:text-base">
              Your journey towards strength, confidence, and a healthier lifestyle begins here.
              Follow our daily studio energy, Zumba highlights, and community milestones.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-4">
              <a
                href={config.contact.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-full bg-gold-gradient px-6 py-3 text-sm font-bold text-[#0A0A0A] shadow-[0_8px_28px_rgba(245,197,66,0.3)] transition-all duration-200 hover:-translate-y-0.5 hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FCE38A]"
              >
                <Instagram className="h-4 w-4" aria-hidden="true" />
                <span>Discover Shape Arena on Instagram</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>

              {config.media.coverImageIsPlaceholder && (
                <span className="text-xs font-medium text-[#E5B84B]/90">
                  Cover image replaceable in Admin Panel
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
