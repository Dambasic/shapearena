import { Instagram, MapPin, MessageCircle, Phone, Settings } from 'lucide-react';
import { buildGeneralEnquiryMessage, buildWhatsAppUrl } from '../config/siteConfig';
import { useSiteConfig } from '../context/SiteConfigContext';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  onOpenAdmin: () => void;
  onNavigatePage: (page: 'home' | 'about') => void;
  onNavigateSection: (sectionId: string) => void;
}

export function Footer({ onOpenAdmin, onNavigatePage, onNavigateSection }: FooterProps) {
  const { config } = useSiteConfig();
  const { brand, contact, location, credit } = config;
  const whatsappHref = buildWhatsAppUrl(buildGeneralEnquiryMessage(config), config);

  return (
    <footer className="border-t border-[#E5B84B]/25 bg-[#070707] text-white">
      <div className="mx-auto max-w-7xl px-4 pb-24 pt-14 sm:px-6 sm:pb-20 lg:px-8 lg:pt-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="space-y-4 md:col-span-5">
            <BrandLogo variant="footer" />
            <p className="max-w-sm text-sm leading-relaxed text-neutral-300">
              {brand.tagline} A dedicated women-only fitness and wellness club built to help every
              woman build strength, confidence, and lasting healthy habits.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href={contact.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-white/15 bg-[#121212] px-4 py-2 text-xs font-semibold text-neutral-200 transition-colors hover:border-[#F5C542] hover:text-[#FCE38A]"
              >
                <Instagram className="h-4 w-4 text-[#F5C542]" aria-hidden="true" />
                <span>Instagram</span>
              </a>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-gold-gradient px-4 py-2 text-xs font-bold text-[#0A0A0A] transition-all hover:brightness-105"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>WhatsApp Enquiry</span>
              </a>
            </div>
          </div>

          <div className="md:col-span-3">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-[#E5B84B]">
              Quick Links
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <a
                  href="#home"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateSection('home');
                  }}
                  className="text-neutral-300 transition-colors hover:text-[#F5C542]"
                >
                  Home
                </a>
              </li>
              <li>
                <a
                  href="#facilities"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateSection('facilities');
                  }}
                  className="text-neutral-300 transition-colors hover:text-[#F5C542]"
                >
                  Facilities
                </a>
              </li>
              <li>
                <a
                  href="#gallery"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateSection('gallery');
                  }}
                  className="text-neutral-300 transition-colors hover:text-[#F5C542]"
                >
                  Gallery
                </a>
              </li>
              <li>
                <a
                  href="#plans"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateSection('plans');
                  }}
                  className="text-neutral-300 transition-colors hover:text-[#F5C542]"
                >
                  Our Plans
                </a>
              </li>
              <li>
                <a
                  href="#reviews"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateSection('reviews');
                  }}
                  className="text-neutral-300 transition-colors hover:text-[#F5C542]"
                >
                  Reviews
                </a>
              </li>
              <li>
                <a
                  href="#/about"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigatePage('about');
                  }}
                  className="text-neutral-300 transition-colors hover:text-[#F5C542]"
                >
                  About Us
                </a>
              </li>
              <li>
                <a
                  href="#contact"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateSection('contact');
                  }}
                  className="text-neutral-300 transition-colors hover:text-[#F5C542]"
                >
                  Contact
                </a>
              </li>
              <li className="pt-1">
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E5B84B]/85 transition-colors hover:text-[#F5C542] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5C542]"
                >
                  <Settings className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Studio Admin Portal</span>
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-[#E5B84B]">
              Studio Contact
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-neutral-300">
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#F5C542]" aria-hidden="true" />
                <span>{contact.phoneDisplay}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#25D366]" aria-hidden="true" />
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#25D366] hover:underline"
                >
                  {contact.whatsappDisplay}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#F5C542]" aria-hidden="true" />
                <span>{location.addressLines.join(', ')}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-white/10 pt-6 text-center text-xs text-neutral-400">
          <p className="leading-relaxed">
            &copy; {new Date().getFullYear()} {brand.name}. All rights reserved.{' '}
            <span className="mx-1.5 text-neutral-600" aria-hidden="true">
              |
            </span>{' '}
            {credit.label}{' '}
            <a
              href={credit.agencyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-neutral-200 underline decoration-[#E5B84B]/40 underline-offset-4 transition-colors duration-200 hover:text-[#F5C542] hover:decoration-[#F5C542] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5C542]"
            >
              {credit.agencyName}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
