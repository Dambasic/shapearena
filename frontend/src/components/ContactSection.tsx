import { Clock, Instagram, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { buildGeneralEnquiryMessage, buildWhatsAppUrl } from '../config/siteConfig';
import { useSiteConfig } from '../context/SiteConfigContext';
import { QuotationForm } from './QuotationForm';

export function ContactSection() {
  const { config } = useSiteConfig();
  const { contact, location } = config;
  const whatsappHref = buildWhatsAppUrl(buildGeneralEnquiryMessage(config), config);

  return (
    <section
      id="contact"
      className="relative overflow-hidden bg-[#161616] py-20 text-white sm:py-24 lg:py-28"
    >
      <div
        className="pointer-events-none absolute -right-28 bottom-0 h-80 w-80 rounded-full bg-[#F5C542]/8 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold tracking-[0.24em] uppercase text-[#E5B84B]">
            Get In Touch
          </p>
          <h2 className="font-display mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
            Ready to Begin Your Fitness Journey?
          </h2>
          <p className="mt-4 text-base leading-relaxed text-neutral-300 sm:text-lg">
            Tell us what you&apos;re looking for, and our team will help you choose the right
            fitness plan.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          <div className="space-y-6 rounded-2xl border border-white/15 bg-[#161616] p-6 sm:p-8 lg:col-span-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E5B84B]">
                Direct Contact
              </p>
              <h3 className="font-display mt-1.5 text-2xl font-bold text-white">
                {config.brand.name}
              </h3>
              <p className="mt-2 text-sm text-neutral-300">
                Reach out to our women-led studio team for batch availability, trial studio visits,
                and membership guidance.
              </p>
              {contact.isContactPlaceholder && (
                <p className="mt-3 inline-block rounded-lg border border-[#E5B84B]/35 bg-[#E5B84B]/10 px-3 py-1.5 text-xs font-medium text-[#FCE38A]">
                  Placeholder contact info — update official details in Admin Panel
                </p>
              )}
            </div>

            <dl className="space-y-5 border-t border-white/10 pt-5 text-sm">
              <div className="flex items-start gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#E5B84B]/35 bg-[#0A0A0A] text-[#F5C542]">
                  <Phone className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-neutral-400">
                    Phone Number
                  </dt>
                  <dd className="mt-1 font-medium text-white">
                    {contact.phoneHref ? (
                      <a
                        href={contact.phoneHref}
                        className="hover:text-[#F5C542] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5C542]"
                      >
                        {contact.phoneDisplay}
                      </a>
                    ) : (
                      <span>{contact.phoneDisplay}</span>
                    )}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#E5B84B]/35 bg-[#0A0A0A] text-[#F5C542]">
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-neutral-400">
                    WhatsApp Enquiries
                  </dt>
                  <dd className="mt-1 font-medium text-white">
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#FCE38A] underline decoration-[#E5B84B]/50 underline-offset-4 hover:text-[#F5C542]"
                    >
                      {contact.whatsappDisplay}
                    </a>
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#E5B84B]/35 bg-[#0A0A0A] text-[#F5C542]">
                  <Instagram className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-neutral-400">
                    Instagram Profile
                  </dt>
                  <dd className="mt-1 font-medium text-white">
                    <a
                      href={contact.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#FCE38A] underline decoration-[#E5B84B]/50 underline-offset-4 hover:text-[#F5C542]"
                    >
                      {contact.instagramHandle}
                    </a>
                  </dd>
                </div>
              </div>

              {contact.email && (
                <div className="flex items-start gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#E5B84B]/35 bg-[#0A0A0A] text-[#F5C542]">
                    <Mail className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-neutral-400">
                      Email Address
                    </dt>
                    <dd className="mt-1 font-medium text-white">
                      <a href={`mailto:${contact.email}`} className="hover:text-[#F5C542]">
                        {contact.email}
                      </a>
                    </dd>
                  </div>
                </div>
              )}

              <div className="flex items-start gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#E5B84B]/35 bg-[#0A0A0A] text-[#F5C542]">
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-neutral-400">
                    Studio Address
                  </dt>
                  <dd className="mt-1 space-y-0.5 text-neutral-200">
                    {location.addressLines.map((line, i) => (
                      <p key={`${line}-${i}`}>{line}</p>
                    ))}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#E5B84B]/35 bg-[#0A0A0A] text-[#F5C542]">
                  <Clock className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-neutral-400">
                    Studio Hours
                  </dt>
                  <dd className="mt-1 text-neutral-200">{contact.studioHours}</dd>
                </div>
              </div>
            </dl>
          </div>

          <div className="lg:col-span-7">
            <QuotationForm />
          </div>
        </div>
      </div>
    </section>
  );
}
