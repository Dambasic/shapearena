import { MapPin, MessageCircle, Navigation } from 'lucide-react';
import { buildGeneralEnquiryMessage, buildWhatsAppUrl, extractGoogleMapsEmbedSrc } from '../config/siteConfig';
import { useSiteConfig } from '../context/SiteConfigContext';

export function LocationSection() {
  const { config } = useSiteConfig();
  const { location } = config;
  const whatsappHref = buildWhatsAppUrl(buildGeneralEnquiryMessage(config), config);
  const mapEmbedSrc = extractGoogleMapsEmbedSrc(location.googleMapsEmbedUrl);
  const directionsHref =
    location.googleMapsDirectionsUrl ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location.studioName)}`;

  return (
    <section
      id="location"
      className="bg-[#FAF7F0] py-20 text-[#141414] sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold tracking-[0.24em] uppercase text-[#A47212]">
            Find Our Studio
          </p>
          <h2 className="font-display mt-3 text-3xl font-bold tracking-tight text-[#0A0A0A] sm:text-4xl lg:text-5xl">
            Visit Shape Arena
          </h2>
          <p className="mt-4 text-base leading-relaxed text-neutral-700 sm:text-lg">
            We would love to welcome you to our fitness studio.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 overflow-hidden rounded-3xl border border-[#E5D9C3] bg-white p-6 shadow-[0_18px_50px_rgba(10,10,10,0.08)] lg:grid-cols-12 lg:p-8">
          <div className="flex flex-col justify-between space-y-6 lg:col-span-5">
            <div>
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0A0A0A] text-[#F5C542]">
                <MapPin className="h-6 w-6" aria-hidden="true" />
              </div>

              <h3 className="font-display mt-5 text-2xl font-bold text-[#0A0A0A]">
                {location.studioName}
              </h3>

              <address className="mt-3 space-y-1 text-base not-italic leading-relaxed text-neutral-700">
                {location.addressLines.map((line, i) => (
                  <p key={`${line}-${i}`}>{line}</p>
                ))}
              </address>

              <p className="mt-3 text-sm text-neutral-600">{location.landmarkNote}</p>

              {location.isLocationPlaceholder && (
                <p className="mt-4 rounded-xl border border-dashed border-[#C8922B]/60 bg-[#FAF4E4] px-3.5 py-2.5 text-xs font-medium text-[#7B5208]">
                  Location Placeholder: Update address and Google Maps URLs inside the Admin Panel
                  before launch.
                </p>
              )}
            </div>

            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
              <a
                href={directionsHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#0A0A0A] px-6 py-3 text-sm font-bold text-[#FCE38A] transition-colors hover:bg-[#1E1E1E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A47212]"
              >
                <Navigation className="h-4 w-4 text-[#F5C542]" aria-hidden="true" />
                <span>Get Directions</span>
              </a>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-gold-gradient px-6 py-3 text-sm font-bold text-[#0A0A0A] shadow-sm transition-all hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A47212]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Enquire on WhatsApp</span>
              </a>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-[#E5D9C3] bg-[#111111] lg:col-span-7">
            {mapEmbedSrc ? (
              <iframe
                title={`${location.studioName} Location Map`}
                src={mapEmbedSrc}
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
                className="h-[320px] w-full border-0 sm:h-[380px] lg:h-full lg:min-h-[380px]"
              />
            ) : (
              <div className="flex h-[320px] w-full flex-col items-center justify-center bg-gradient-to-br from-[#141414] via-[#0D0D0D] to-[#1A160B] p-8 text-center text-white sm:h-[380px] lg:h-full lg:min-h-[380px]">
                <span className="flex h-14 w-14 items-center justify-center rounded-full border border-[#E5B84B]/50 bg-[#E5B84B]/10 text-[#F5C542]">
                  <MapPin className="h-7 w-7" aria-hidden="true" />
                </span>
                <p className="font-display mt-4 text-xl font-bold text-[#FCE38A]">
                  Google Maps Embed Ready
                </p>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-neutral-300">
                  No street address or random gym location has been invented. Add the official
                  Google Maps Embed URL in the Admin Panel to display the live interactive map here.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
