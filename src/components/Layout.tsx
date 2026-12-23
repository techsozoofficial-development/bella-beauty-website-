import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { BookingModal } from './BookingModal';
import { FloatingActions } from './FloatingActions';
import { Footer } from './Footer';
import { Header } from './Header';
import { LightboxModal } from './LightboxModal';
import { ServiceDetailModal } from './ServiceDetailModal';
import { WebsiteTour } from './WebsiteTour';

const PAGE_TITLES: Record<string, string> = {
  '/': 'Home · Bella Beauty Salon · Srirangam, Trichy',
  '/services/': 'Services · Bella Beauty Salon · Srirangam, Trichy',
  '/memberships/': 'Memberships · Bella Beauty Salon · Srirangam, Trichy',
  '/about/': 'About · Bella Beauty Salon · Srirangam, Trichy',
  '/gallery/': 'Gallery · Bella Beauty Salon · Srirangam, Trichy',
  '/contact/': 'Contact · Bella Beauty Salon · Srirangam, Trichy',
};

export function Layout() {
  const { pathname, hash } = useLocation();
  const normalizedPath = pathname.endsWith('/') ? pathname : `${pathname}/`;

  useEffect(() => {
    document.title = PAGE_TITLES[normalizedPath] ?? PAGE_TITLES['/'];

    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [normalizedPath, hash]);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main key={normalizedPath} className="anim-page-enter flex-1">
        <Outlet />
      </main>
      <Footer />
      <FloatingActions />
      <ServiceDetailModal />
      <LightboxModal />
      <BookingModal />
      <WebsiteTour />
    </div>
  );
}
