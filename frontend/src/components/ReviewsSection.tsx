import { ArrowUpRight, Instagram, MessageSquareQuote, Play } from 'lucide-react';
import { useSiteConfig } from '../context/SiteConfigContext';

export function ReviewsSection() {
  const { config } = useSiteConfig();

  return (
    <section
      id="reviews"
      className="bg-[#FAF7F0] py-20 text-[#141414] sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold tracking-[0.24em] uppercase text-[#A47212]">
            Community Voices
          </p>
          <h2 className="font-display mt-3 text-3xl font-bold tracking-tight text-[#0A0A0A] sm:text-4xl lg:text-5xl">
            Real Women. Real Progress. Real Confidence.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-neutral-700 sm:text-lg">
            Discover the experiences of women who have made fitness a part of their lifestyle.
          </p>
        </div>

        {/* Video Reviews (Instagram Reel Cover Cards) */}
        {config.videoReviews.length > 0 && (
          <div className="mt-12">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A47212]">
                  Instagram Video Reviews
                </p>
                <h3 className="font-display mt-1 text-2xl font-bold text-[#0A0A0A]">
                  Watch Member Stories on Instagram
                </h3>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D9CEB8] bg-white px-3.5 py-1.5 text-xs font-semibold text-neutral-700">
                <Instagram className="h-3.5 w-3.5 text-[#A47212]" aria-hidden="true" />
                <span>Tap any video cover to watch on Instagram</span>
              </span>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {config.videoReviews.map((video) => (
                <a
                  key={video.id}
                  href={video.instagramVideoUrl || config.contact.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Watch ${video.memberName} video review on Instagram`}
                  className="group relative block overflow-hidden rounded-2xl border border-[#E5D9C3] bg-[#0F0F0F] shadow-[0_14px_40px_rgba(10,10,10,0.12)] transition-transform duration-300 hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A47212]"
                >
                  <div className="relative aspect-[4/5] w-full overflow-hidden">
                    <img
                      src={video.coverImageUrl}
                      alt={`${video.memberName} video review cover`}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />

                    {/* Cinematic dark gradient */}
                    <div
                      className="absolute inset-0 bg-gradient-to-t from-[#080808] via-[#080808]/35 to-[#080808]/20"
                      aria-hidden="true"
                    />

                    {/* Top badges */}
                    <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5B84B]/50 bg-[#0A0A0A]/80 px-3 py-1 text-xs font-semibold text-[#FCE38A] backdrop-blur-sm">
                        <Instagram className="h-3.5 w-3.5 text-[#F5C542]" aria-hidden="true" />
                        <span>{video.programTag}</span>
                      </span>

                      {video.durationLabel && (
                        <span className="rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
                          {video.durationLabel}
                        </span>
                      )}
                    </div>

                    {/* Centered Gold Play Button */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#FCE38A] bg-[#0A0A0A]/75 text-[#F5C542] shadow-[0_0_30px_rgba(245,197,66,0.45)] backdrop-blur-sm transition-all duration-300 group-hover:scale-110 group-hover:bg-[#F5C542] group-hover:text-[#0A0A0A]">
                        <Play className="ml-0.5 h-7 w-7 fill-current" aria-hidden="true" />
                      </span>
                    </div>

                    {/* Bottom overlay caption */}
                    <div className="absolute inset-x-5 bottom-5 text-white">
                      {video.isPlaceholder && (
                        <span className="mb-2 inline-block rounded bg-[#F5C542]/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#FCE38A]">
                          Editable Video Template
                        </span>
                      )}
                      <p className="text-sm leading-relaxed text-neutral-100 line-clamp-2">
                        &ldquo;{video.quote}&rdquo;
                      </p>
                      <div className="mt-3 flex items-center justify-between border-t border-white/15 pt-3">
                        <div>
                          <p className="text-sm font-bold text-[#FCE38A]">{video.memberName}</p>
                          <p className="text-xs text-neutral-300">{video.instagramHandle}</p>
                        </div>
                        <span className="inline-flex items-center gap-1 rounded-full bg-gold-gradient px-3 py-1 text-[11px] font-bold text-[#0A0A0A]">
                          <span>Watch</span>
                          <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                        </span>
                      </div>
                    </div>
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Written Member Reviews */}
        <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-3">
          {config.reviews.map((review) => (
            <article
              key={review.id}
              className={`flex flex-col justify-between rounded-2xl p-6 sm:p-7 ${
                review.isPlaceholder
                  ? 'border border-dashed border-[#C8922B]/55 bg-white/80'
                  : 'border border-[#E5D9C3] bg-white shadow-[0_12px_36px_rgba(10,10,10,0.06)]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#0A0A0A] text-[#F5C542]">
                    <MessageSquareQuote className="h-5 w-5" aria-hidden="true" />
                  </span>

                  {review.programTag && (
                    <span className="rounded-full border border-[#D9C79E] bg-[#FAF4E4] px-3 py-1 text-xs font-semibold text-[#8A5E0B]">
                      {review.programTag}
                    </span>
                  )}
                </div>

                {review.isPlaceholder && (
                  <p className="mt-4 inline-block rounded bg-[#0A0A0A]/5 px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#8A5E0B]">
                    Editable Review Placeholder
                  </p>
                )}

                <blockquote className="mt-4 text-sm leading-relaxed text-neutral-700 sm:text-base">
                  &ldquo;{review.reviewText}&rdquo;
                </blockquote>
              </div>

              <div className="mt-6 flex items-center justify-between gap-3 border-t border-[#ECE4D4] pt-4">
                <div className="flex items-center gap-3">
                  {review.avatarUrl ? (
                    <img
                      src={review.avatarUrl}
                      alt={review.memberName}
                      loading="lazy"
                      className="h-10 w-10 rounded-full object-cover"
                    />
                  ) : (
                    <span
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-[#D4AF37]/40 bg-[#0A0A0A] font-display text-sm font-bold text-[#FCE38A]"
                      aria-hidden="true"
                    >
                      SA
                    </span>
                  )}

                  <div>
                    <p className="text-sm font-bold text-[#0A0A0A]">{review.memberName}</p>
                    {review.instagramHandle && (
                      <p className="text-xs text-neutral-600">{review.instagramHandle}</p>
                    )}
                  </div>
                </div>

                {review.instagramPostUrl && (
                  <a
                    href={review.instagramPostUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`View ${review.memberName} review on Instagram`}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E5D9C3] text-neutral-700 transition-colors hover:border-[#A47212] hover:text-[#A47212]"
                  >
                    <Instagram className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>

        {/* Official Instagram Reviews CTA */}
        <div className="mt-12 text-center">
          <a
            href={config.contact.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-full bg-[#0A0A0A] px-7 py-3.5 text-sm font-bold text-[#FCE38A] shadow-[0_12px_30px_rgba(10,10,10,0.18)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#1A1A1A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A47212] sm:text-base"
          >
            <Instagram className="h-4 w-4 text-[#F5C542]" aria-hidden="true" />
            <span>Read More Reviews on Instagram</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
