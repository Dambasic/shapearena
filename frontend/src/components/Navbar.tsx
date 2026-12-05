import { useEffect, useRef, useState } from 'react';
import { Menu, MessageCircle, X } from 'lucide-react';
import { buildGeneralEnquiryMessage, buildWhatsAppUrl } from '../config/siteConfig';
import { useSiteConfig } from '../context/SiteConfigContext';
import { BrandLogo } from './BrandLogo';

export type ActivePage = 'home' | 'about' | 'admin';

interface NavEntry {
  id: string;
  label: string;
  type: 'page' | 'section';
  target: string;
  href: string;
}

const NAV_ITEMS: NavEntry[] = [
  { id: 'home', label: 'Home', type: 'section', target: 'home', href: '#home' },
  { id: 'facilities', label: 'Facilities', type: 'section', target: 'facilities', href: '#facilities' },
  { id: 'gallery', label: 'Gallery', type: 'section', target: 'gallery', href: '#gallery' },
  { id: 'plans', label: 'Our Plans', type: 'section', target: 'plans', href: '#plans' },
  { id: 'reviews', label: 'Reviews', type: 'section', target: 'reviews', href: '#reviews' },
  { id: 'about', label: 'About Us', type: 'page', target: 'about', href: '#/about' },
];

interface NavbarProps {
  activePage: ActivePage;
  onNavigatePage: (page: 'home' | 'about') => void;
  onNavigateSection: (sectionId: string) => void;
}

export function Navbar({ activePage, onNavigatePage, onNavigateSection }: NavbarProps) {
  const { config } = useSiteConfig();
  const [activeSection, setActiveSection] = useState<string>('home');
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawerRef = useRef<HTMLDialogElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (activePage !== 'home') return;
    const sectionIds = ['home', 'facilities', 'gallery', 'plans', 'reviews'];
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      {
        rootMargin: '-25% 0px -55% 0px',
        threshold: [0.1, 0.35, 0.6],
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [activePage]);

  const openDrawer = () => {
    const dialog = drawerRef.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
    setDrawerOpen(true);
  };

  const closeDrawer = () => {
    const dialog = drawerRef.current;
    if (dialog?.open) {
      dialog.close();
    }
    setDrawerOpen(false);
  };

  const handleNavClick = (item: NavEntry, e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    closeDrawer();
    if (item.type === 'page') {
      onNavigatePage('about');
    } else {
      setActiveSection(item.target);
      onNavigateSection(item.target);
    }
  };

  const isItemActive = (item: NavEntry): boolean => {
    if (activePage === 'about') return item.id === 'about';
    if (activePage === 'home' && item.type === 'section') {
      return activeSection === item.target;
    }
    return false;
  };

  const whatsappHref = buildWhatsAppUrl(buildGeneralEnquiryMessage(config), config);

  return (
    <header
      className={`sticky top-0 z-40 transition-colors duration-300 ${
        scrolled
          ? 'border-b border-[#E5B84B]/20 bg-[#0A0A0A]/92 backdrop-blur-md shadow-[0_8px_30px_rgba(0,0,0,0.45)]'
          : 'border-b border-white/10 bg-[#0A0A0A]/80 backdrop-blur-md'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-3 sm:gap-4 sm:px-6 lg:px-8">
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            setActiveSection('home');
            onNavigateSection('home');
          }}
          className="min-w-0 shrink rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F5C542]"
          aria-label={`${config.brand.name} Home`}
        >
          <BrandLogo variant="navbar" />
        </a>

        {/* Desktop navigation */}
        <nav aria-label="Primary Navigation" className="hidden items-center gap-6 lg:flex">
          <ul className="flex items-center gap-5 xl:gap-6">
            {NAV_ITEMS.map((item) => {
              const isActive = isItemActive(item);
              return (
                <li key={item.id}>
                  <a
                    href={item.href}
                    onClick={(e) => handleNavClick(item, e)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`relative whitespace-nowrap py-2 text-sm font-medium tracking-wide transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F5C542] ${
                      isActive ? 'text-[#F5C542]' : 'text-neutral-200 hover:text-[#FCE38A]'
                    }`}
                  >
                    {item.label}
                    <span
                      className={`absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-gold-gradient transition-transform duration-300 ${
                        isActive ? 'scale-x-100' : 'scale-x-0'
                      }`}
                    />
                  </a>
                </li>
              );
            })}
          </ul>

          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-gold-gradient px-5 py-2.5 text-sm font-semibold text-[#0A0A0A] shadow-[0_6px_22px_rgba(245,197,66,0.28)] transition-all duration-200 hover:brightness-105 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FCE38A]"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>Enquire on WhatsApp</span>
          </a>
        </nav>

        {/* Mobile & Tablet actions */}
        <div className="flex shrink-0 items-center gap-2 lg:hidden">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-gold-gradient px-3 py-2 text-xs font-semibold text-[#0A0A0A] shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FCE38A] sm:px-4 sm:text-sm"
          >
            <MessageCircle className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Enquire on WhatsApp</span>
            <span className="sm:hidden">WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={openDrawer}
            aria-label="Open navigation menu"
            aria-expanded={drawerOpen}
            aria-controls="mobile-nav-drawer"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E5B84B]/40 bg-[#141414] text-[#FCE38A] transition-colors hover:border-[#F5C542] hover:bg-[#1E1E1E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5C542] sm:h-11 sm:w-11"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Native <dialog> mobile navigation drawer */}
      <dialog
        ref={drawerRef}
        id="mobile-nav-drawer"
        aria-label="Mobile Navigation"
        className="sa-drawer-dialog"
        onClose={() => setDrawerOpen(false)}
        onClick={(e) => {
          if (sheetRef.current && !sheetRef.current.contains(e.target as Node)) {
            closeDrawer();
          }
        }}
      >
        <div
          ref={sheetRef}
          className="flex h-[100svh] w-[min(21rem,84vw)] flex-col justify-between border-l border-[#E5B84B]/30 bg-[#0D0D0D] p-6 text-white shadow-2xl"
        >
          <div className="overflow-y-auto">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <BrandLogo variant="navbar" />
              <button
                type="button"
                onClick={closeDrawer}
                autoFocus
                aria-label="Close navigation menu"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/5 text-neutral-200 transition-colors hover:border-[#F5C542]/60 hover:text-[#F5C542] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5C542]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <nav aria-label="Mobile Menu Links" className="mt-6">
              <ul className="space-y-1.5">
                {NAV_ITEMS.map((item) => {
                  const isActive = isItemActive(item);
                  return (
                    <li key={item.id}>
                      <a
                        href={item.href}
                        onClick={(e) => handleNavClick(item, e)}
                        aria-current={isActive ? 'page' : undefined}
                        className={`flex min-h-[46px] items-center justify-between rounded-xl px-4 py-2.5 text-base font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5C542] ${
                          isActive
                            ? 'border border-[#E5B84B]/40 bg-[#E5B84B]/12 text-[#FCE38A]'
                            : 'text-neutral-200 hover:bg-white/5 hover:text-white'
                        }`}
                      >
                        <span>{item.label}</span>
                        {isActive && (
                          <span className="h-2 w-2 rounded-full bg-[#F5C542]" aria-hidden="true" />
                        )}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </div>

          <div className="space-y-4 border-t border-white/10 pt-5">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#E5B84B]">
              {config.brand.positioning}
            </p>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={closeDrawer}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-gold-gradient px-5 py-3 text-sm font-semibold text-[#0A0A0A] shadow-[0_6px_22px_rgba(245,197,66,0.28)]"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>Enquire on WhatsApp</span>
            </a>
          </div>
        </div>
      </dialog>
    </header>
  );
}
