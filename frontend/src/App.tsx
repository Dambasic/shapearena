import { useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { AboutUsPage } from './components/AboutUsPage';
import { AdminPanel } from './components/AdminPanel';
import { ContactSection } from './components/ContactSection';
import { FacilitiesSection } from './components/FacilitiesSection';
import { FeaturedInstagramSection } from './components/FeaturedInstagramSection';
import { Footer } from './components/Footer';
import { GallerySection } from './components/GallerySection';
import { HeroSection } from './components/HeroSection';
import { LocationSection } from './components/LocationSection';
import { type ActivePage, Navbar } from './components/Navbar';
import { PlansSection } from './components/PlansSection';
import { ReviewsSection } from './components/ReviewsSection';
import { StudioAssistant } from './components/StudioAssistant';
import { SiteConfigProvider } from './context/SiteConfigContext';

function resolveRoute(): ActivePage {
  if (typeof window === 'undefined') return 'home';
  const { pathname, hash } = window.location;
  if (pathname === '/admin' || hash === '#/admin' || hash === '#admin') return 'admin';
  if (pathname === '/about' || hash === '#/about' || hash === '#about') return 'about';
  return 'home';
}

export function App() {
  const [activePage, setActivePage] = useState<ActivePage>(resolveRoute);
  const [pendingScrollId, setPendingScrollId] = useState<string | null>(null);

  useEffect(() => {
    const syncRoute = () => setActivePage(resolveRoute());
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    return () => {
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
    };
  }, []);

  useEffect(() => {
    if (activePage !== 'home' || !pendingScrollId) return;
    const id = pendingScrollId;
    setPendingScrollId(null);
    window.requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    });
  }, [activePage, pendingScrollId]);

  const navigatePage = (page: 'home' | 'about') => {
    if (window.location.pathname !== '/') {
      window.history.pushState({}, '', '/');
    }
    window.location.hash = page === 'home' ? '#home' : '#/about';
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateSection = (sectionId: string) => {
    if (window.location.pathname !== '/') {
      window.history.pushState({}, '', '/');
    }
    window.location.hash = `#${sectionId}`;
    if (activePage !== 'home') {
      setPendingScrollId(sectionId);
      setActivePage('home');
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const openAdmin = () => {
    window.location.hash = '#/admin';
    setActivePage('admin');
    window.scrollTo({ top: 0 });
  };

  const exitAdmin = () => {
    navigatePage('home');
  };

  return (
    <SiteConfigProvider>
      <MotionConfig reducedMotion="user">
        {activePage === 'admin' ? (
          <AdminPanel onExitAdmin={exitAdmin} />
        ) : (
          <div className="min-h-screen bg-[#0A0A0A] text-white">
            <a
              href="#main-content"
              className="visually-hidden focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-[#F5C542] focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-[#0A0A0A]"
            >
              Skip to main content
            </a>

            <Navbar
              activePage={activePage}
              onNavigatePage={navigatePage}
              onNavigateSection={navigateSection}
            />

            <main id="main-content">
              {activePage === 'about' ? (
                <AboutUsPage
                  onNavigateToFacilities={() => navigateSection('facilities')}
                  onNavigateToSection={navigateSection}
                />
              ) : (
                <>
                  <HeroSection />
                  <FacilitiesSection />
                  <GallerySection />
                  <PlansSection />
                  <ReviewsSection />
                  <FeaturedInstagramSection />
                  <ContactSection />
                  <LocationSection />
                </>
              )}
            </main>

            <Footer
              onOpenAdmin={openAdmin}
              onNavigatePage={navigatePage}
              onNavigateSection={navigateSection}
            />

            <StudioAssistant
              onNavigatePage={navigatePage}
              onNavigateSection={navigateSection}
            />
          </div>
        )}
      </MotionConfig>
    </SiteConfigProvider>
  );
}

export default App;
