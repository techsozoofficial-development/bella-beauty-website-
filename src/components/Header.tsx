import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useSalon } from '../context/SalonContext';
import {
  SALON_INSTAGRAM_HANDLE,
  SALON_INSTAGRAM_URL,
  SALON_PHONE,
  SALON_PHONE_HREF,
} from '../data/gallery';
import { CalendarIcon } from './Icons';

interface NavEntry {
  to: string;
  label: string;
  hash?: string;
}

const NAV_LINKS: readonly NavEntry[] = [
  { to: '/', label: 'Home' },
  { to: '/services/', label: 'Services' },
  { to: '/memberships/', label: 'Memberships' },
  { to: '/about/', label: 'About' },
  { to: '/gallery/', label: 'Gallery' },
  { to: '/contact/', label: 'Contact' },
];

export function Header() {
  const { pathname } = useLocation();
  const { openBooking } = useSalon();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const [onMemberships, setOnMemberships] = useState(false);

  const normalizedPath = pathname.endsWith('/') ? pathname : `${pathname}/`;

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    let rafId = 0;
    const update = () => {
      rafId = 0;
      const y = window.scrollY;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setProgress(Math.min(1, y / maxScroll));
      setScrolled(y > 24);

      const membersEl = document.getElementById('memberships');
      if (membersEl && normalizedPath === '/') {
        const rect = membersEl.getBoundingClientRect();
        setOnMemberships(rect.top < window.innerHeight * 0.4 && rect.bottom > window.innerHeight * 0.4);
      } else {
        setOnMemberships(false);
      }
    };

    const queue = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    update();

    return () => {
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [normalizedPath]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  const isCurrent = (item: NavEntry): boolean => {
    if (normalizedPath === '/') {
      if (item.to === '/') return !onMemberships;
      if (item.to === '/memberships/') return onMemberships;
      return false;
    }
    return item.to === normalizedPath;
  };

  return (
    <header
      className={`sticky top-0 z-20 pointer-events-none transition-all duration-300 ${
        scrolled ? 'pt-2 pb-2 min-[761px]:pt-2.5' : 'pt-2.5 pb-2 min-[761px]:pt-3.5 min-[761px]:pb-2.5'
      }`}
    >
      <div className="salon-wrap max-w-[1380px] pointer-events-auto">
        {/* Floating glass navigation bar */}
        <div
          className={`relative flex items-center justify-between gap-2 min-[951px]:gap-4 rounded-full pl-2 pr-2 min-[761px]:pl-3.5 min-[761px]:pr-2.5 transition-all duration-300 border backdrop-blur-xl ${
            scrolled
              ? 'h-[60px] min-[761px]:h-[68px] bg-paper/90 border-gold/30 shadow-[0_14px_38px_-14px_rgba(54,24,63,0.22),0_2px_8px_rgba(199,151,80,0.08)]'
              : 'h-[62px] min-[761px]:h-[72px] bg-paper/78 border-[#e9dceb] shadow-[0_8px_28px_-14px_rgba(54,24,63,0.14)]'
          }`}
        >
          {/* Brand logo */}
          <Link
            to="/"
            onClick={() => setMenuOpen(false)}
            className="flex items-center pl-2 min-[761px]:pl-3 pr-2 shrink-0 group rounded-full"
          >
            <img
              src="/logo.png"
              alt="Bella Beauty home"
              className="h-[36px] min-[761px]:h-[46px] w-auto object-contain transition-transform duration-300 group-hover:scale-105"
            />
          </Link>

          {/* Desktop center pill nav */}
          <nav
            data-tour="nav"
            aria-label="Main"
            className="hidden min-[951px]:flex items-center gap-0.5 rounded-full bg-[#f6eef9]/80 border border-[#e7d8ee]/80 p-1 shadow-[inset_0_1px_2px_rgba(54,24,63,0.04)]"
          >
            {NAV_LINKS.map((item) => {
              const current = isCurrent(item);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-current={current ? 'page' : undefined}
                  className={`relative flex items-center gap-1.5 rounded-full px-3.5 min-[1140px]:px-4 py-2 text-[0.88rem] min-[1140px]:text-[0.92rem] whitespace-nowrap transition-all duration-200 ${
                    current
                      ? 'bg-white text-purple font-medium shadow-[0_2px_10px_rgba(105,5,140,0.12)]'
                      : 'text-[#49324e] hover:text-purple hover:bg-white/60'
                  }`}
                >
                  {current && (
                    <span
                      aria-hidden="true"
                      className="w-1.5 h-1.5 rounded-full bg-gold shrink-0"
                    />
                  )}
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-1.5 min-[761px]:gap-2 shrink-0">
            <button
              type="button"
              data-tour="book-btn"
              onClick={() => openBooking()}
              className="btn-primary min-h-[42px] min-[761px]:min-h-[48px] px-3.5 min-[761px]:px-5 py-2 text-[0.85rem] min-[761px]:text-[0.92rem] shadow-[0_8px_20px_-6px_rgba(105,5,140,0.4)] hover:shadow-[0_10px_24px_-6px_rgba(105,5,140,0.5)]"
            >
              <CalendarIcon className="w-4 h-4 min-[761px]:w-[18px] min-[761px]:h-[18px] mr-1.5 min-[761px]:mr-2 shrink-0" />
              <span>Book</span>
              <span className="hidden min-[1080px]:inline">&nbsp;Appointment</span>
              <span className="inline min-[1080px]:hidden">&nbsp;Now</span>
            </button>

            <button
              type="button"
              data-tour="mobile-menu-btn"
              aria-label="Toggle menu"
              aria-expanded={menuOpen}
              aria-controls="mobile-nav"
              onClick={() => setMenuOpen((prev) => !prev)}
              className={`inline-flex min-[951px]:hidden w-[42px] h-[42px] min-[761px]:w-[46px] min-[761px]:h-[46px] items-center justify-center rounded-full border transition-all duration-200 ${
                menuOpen
                  ? 'bg-purple text-white border-purple'
                  : 'bg-[#f6eef9] text-ink border-[#e5d5eb] hover:border-purple/40'
              }`}
            >
              <span className="relative w-[18px] h-[14px]" aria-hidden="true">
                <span
                  className={`absolute left-0 right-0 h-[1.8px] rounded-full bg-current transition-all duration-250 ${
                    menuOpen ? 'top-[6px] rotate-45' : 'top-0'
                  }`}
                />
                <span
                  className={`absolute left-0 right-0 top-[6px] h-[1.8px] rounded-full bg-current transition-opacity duration-200 ${
                    menuOpen ? 'opacity-0' : 'opacity-100'
                  }`}
                />
                <span
                  className={`absolute left-0 right-0 h-[1.8px] rounded-full bg-current transition-all duration-250 ${
                    menuOpen ? 'top-[6px] -rotate-45' : 'top-[12px]'
                  }`}
                />
              </span>
            </button>
          </div>

          {/* Subtle scroll progress bar along the pill rim */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-5 right-5 h-[2px] overflow-hidden rounded-full"
          >
            <span
              className="block h-full w-full bg-gradient-to-r from-[#b560c7] via-purple to-gold-light origin-left"
              style={{ transform: `scaleX(${progress})` }}
            />
          </span>
        </div>

        {/* Mobile frosted glass dropdown panel */}
        {menuOpen && (
          <div
            id="mobile-nav"
            className="anim-panel min-[951px]:hidden mt-2.5 rounded-[24px] bg-paper/95 backdrop-blur-xl border border-[#e7d8ee] p-3 shadow-[0_22px_48px_-14px_rgba(54,24,63,0.28)]"
          >
            <nav aria-label="Mobile" className="grid gap-1">
              {NAV_LINKS.map((item) => {
                const current = isCurrent(item);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    aria-current={current ? 'page' : undefined}
                    onClick={() => setMenuOpen(false)}
                    className={`flex items-center justify-between rounded-2xl px-4 py-3 text-[1rem] transition-colors ${
                      current
                        ? 'bg-[#f4e6f8] text-purple font-medium'
                        : 'text-[#3c2742] hover:bg-[#faf5fc] hover:text-purple'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className={`w-1.5 h-1.5 rounded-full ${
                          current ? 'bg-gold' : 'bg-[#d9c3df]'
                        }`}
                      />
                      {item.label}
                    </span>
                    <span aria-hidden="true" className="text-gold-dark text-sm">
                      →
                    </span>
                  </Link>
                );
              })}
            </nav>

            <div className="mt-3 pt-3 px-3 border-t border-[#ecdfef] flex flex-wrap items-center justify-between gap-2 text-[0.86rem] text-purple-soft">
              <a href={SALON_PHONE_HREF} className="hover:text-purple font-medium">
                {SALON_PHONE}
              </a>
              <a
                href={SALON_INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-purple"
              >
                {SALON_INSTAGRAM_HANDLE}
              </a>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}

