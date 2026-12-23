import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useSalon } from '../context/SalonContext';
import { CalendarIcon, LotusIcon } from './Icons';

interface TourStep {
  selector?: string;
  mobileSelector?: string;
  title: string;
  description: string;
  badge: string;
  padding?: number;
  align?: 'header' | 'section';
}

const TOUR_STEPS: readonly TourStep[] = [
  {
    badge: 'Welcome',
    title: 'Welcome to Bella Beauty Salon',
    description:
      'Take a quick guided tour to discover our salon menu, 12-month memberships, style lookbook, and instant WhatsApp booking.',
  },
  {
    selector: '[data-tour="nav"]',
    mobileSelector: '[data-tour="mobile-menu-btn"]',
    badge: 'Navigation',
    title: 'Explore every section',
    description:
      'Jump smoothly between Home, Services, Memberships, About, Gallery, and Contact from our navigation bar.',
    padding: 8,
    align: 'header',
  },
  {
    selector: '[data-tour="book-btn"]',
    badge: 'Quick Booking',
    title: 'Instant WhatsApp booking',
    description:
      'Tap Book Appointment anytime to select services, see your live estimate, pick a time slot, and send your enquiry on WhatsApp.',
    padding: 8,
    align: 'header',
  },
  {
    selector: '[data-tour="services"]',
    badge: 'Our Services',
    title: 'Curated beauty treatments',
    description:
      'Browse bridal makeup, hair styling, facials, waxing, threading, nail care, mehendi and saree draping—tap any card for details.',
    padding: 8,
    align: 'section',
  },
  {
    selector: '[data-tour="memberships"]',
    badge: 'Save More',
    title: '12-month salon memberships',
    description:
      'Enjoy 10%, 15%, or 20% off salon services for a full year (excludes makeup) with Silver, Gold, and Platinum plans.',
    padding: 8,
    align: 'section',
  },
  {
    selector: '[data-tour="gallery"]',
    badge: 'Lookbook',
    title: 'Save your favourite looks',
    description:
      'Tap the heart on any photo to save inspiration on your device, open the lightbox for details, or enquire about that exact look.',
    padding: 8,
    align: 'section',
  },
];

interface SpotRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

const TOUR_STORAGE_KEY = 'bellaTourSeen';
const VIEWPORT_MARGIN = 14;
const CARD_GAP = 16;

function findVisibleTarget(step: TourStep | undefined): HTMLElement | null {
  if (!step?.selector && !step?.mobileSelector) return null;
  const candidates = [step.selector, step.mobileSelector].filter(
    (sel): sel is string => Boolean(sel),
  );
  for (const sel of candidates) {
    const el = document.querySelector<HTMLElement>(sel);
    if (!el) continue;
    const style = window.getComputedStyle(el);
    const rect = el.getBoundingClientRect();
    if (
      style.display !== 'none' &&
      style.visibility !== 'hidden' &&
      rect.width > 0 &&
      rect.height > 0
    ) {
      return el;
    }
  }
  return null;
}

function getHeaderBottom(): number {
  const header = document.querySelector<HTMLElement>('header');
  if (!header) return 0;
  return Math.max(0, header.getBoundingClientRect().bottom);
}

function forceRevealInside(el: HTMLElement) {
  if (
    el.classList.contains('reveal') ||
    el.classList.contains('reveal-left') ||
    el.classList.contains('reveal-right') ||
    el.classList.contains('reveal-zoom')
  ) {
    el.classList.add('visible');
    el.classList.remove('is-above');
  }
  el.querySelectorAll<HTMLElement>('.reveal, .reveal-left, .reveal-right, .reveal-zoom').forEach(
    (node) => {
      node.classList.add('visible');
      node.classList.remove('is-above');
    },
  );
}

export function WebsiteTour() {
  const { tourOpen, startTour, closeTour, openBooking } = useSalon();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const [stepIndex, setStepIndex] = useState(0);
  const [spot, setSpot] = useState<SpotRect | null>(null);
  const [cardSize, setCardSize] = useState({ width: 360, height: 250 });
  const [vp, setVp] = useState(() => ({
    width: typeof window !== 'undefined' ? window.innerWidth : 1280,
    height: typeof window !== 'undefined' ? window.innerHeight : 800,
  }));
  const cardRef = useRef<HTMLDivElement>(null);

  // Auto-launch once for first-time visitors landing on "/"
  useEffect(() => {
    const normalized = pathname.endsWith('/') ? pathname : `${pathname}/`;
    if (normalized !== '/') return;
    try {
      if (localStorage.getItem(TOUR_STORAGE_KEY)) return;
    } catch {
      return;
    }
    const timer = window.setTimeout(() => {
      setStepIndex(0);
      startTour();
    }, 1150);
    return () => window.clearTimeout(timer);
  }, [pathname, startTour]);

  // Reset step and return to home only when tour opens
  useEffect(() => {
    if (!tourOpen) return;
    setStepIndex(0);
    const normalized = pathname.endsWith('/') ? pathname : `${pathname}/`;
    if (normalized !== '/') {
      navigate('/');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tourOpen]);

  const activeStep = TOUR_STEPS[stepIndex];

  // Measure actual rendered card size so placement never clips buttons off-screen
  useLayoutEffect(() => {
    if (!tourOpen || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      setCardSize((prev) =>
        Math.abs(prev.width - rect.width) > 2 || Math.abs(prev.height - rect.height) > 2
          ? { width: rect.width, height: rect.height }
          : prev,
      );
    }
  }, [tourOpen, stepIndex, spot, vp.width, vp.height]);

  const measureSpot = useCallback(() => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    setVp({ width: vw, height: vh });

    if (!tourOpen || !activeStep) {
      setSpot(null);
      return;
    }

    const el = findVisibleTarget(activeStep);
    if (!el) {
      setSpot(null);
      return;
    }

    // Ensure every element/card inside the spotlighted section is immediately crisp & visible
    forceRevealInside(el);

    const r = el.getBoundingClientRect();
    const pad = activeStep.padding ?? 8;
    const isHeaderStep = activeStep.align === 'header';

    // Keep section spotlight cleanly below the sticky navbar so it never cuts across the header
    const minTop = isHeaderStep ? 6 : Math.max(getHeaderBottom() + 8, 12);

    // Reserve enough vertical space so the tour card always fits without hiding controls
    const maxSpotHeight = isHeaderStep
      ? Math.max(40, vh - minTop - VIEWPORT_MARGIN)
      : Math.max(120, Math.min(vh * 0.56, vh - minTop - 250));

    const left = Math.max(VIEWPORT_MARGIN, r.left - pad);
    const top = Math.max(minTop, r.top - pad);
    const right = Math.min(vw - VIEWPORT_MARGIN, r.right + pad);
    const bottom = Math.min(vh - VIEWPORT_MARGIN, r.bottom + pad);

    const width = Math.max(44, right - left);
    const rawHeight = bottom - top;
    const height = Math.max(40, Math.min(rawHeight, maxSpotHeight));

    setSpot({ top, left, width, height });
  }, [tourOpen, activeStep]);

  // Smoothly scroll target into view just below the sticky header and keep spotlight synced
  useEffect(() => {
    if (!tourOpen) return;

    const el = findVisibleTarget(activeStep);
    if (el) {
      forceRevealInside(el);
      const isHeaderStep = activeStep.align === 'header';
      if (isHeaderStep) {
        if (window.scrollY > 24) {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      } else {
        const headerOffset = getHeaderBottom() + 14;
        const targetY = Math.max(
          0,
          window.scrollY + el.getBoundingClientRect().top - headerOffset,
        );
        window.scrollTo({ top: targetY, behavior: 'smooth' });
      }
    } else if (stepIndex === 0) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    measureSpot();
    const t1 = window.setTimeout(measureSpot, 240);
    const t2 = window.setTimeout(measureSpot, 520);
    const t3 = window.setTimeout(measureSpot, 820);

    let rafId = 0;
    const onScrollOrResize = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(() => {
          rafId = 0;
          measureSpot();
        });
      }
    };

    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [tourOpen, stepIndex, activeStep, measureSpot]);

  // Keyboard shortcuts
  useEffect(() => {
    if (!tourOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeTour();
      if (e.key === 'ArrowRight' || e.key === 'Enter') {
        e.preventDefault();
        if (stepIndex < TOUR_STEPS.length - 1) setStepIndex((i) => i + 1);
        else closeTour();
      }
      if (e.key === 'ArrowLeft' && stepIndex > 0) {
        setStepIndex((i) => i - 1);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [tourOpen, stepIndex, closeTour]);

  if (!tourOpen) return null;

  const isFirst = stepIndex === 0;
  const isLast = stepIndex === TOUR_STEPS.length - 1;
  const isMobile = vp.width < 768;
  const progressPct = ((stepIndex + 1) / TOUR_STEPS.length) * 100;
  const isCenteredCard = !spot;

  // Viewport-clamped card position — guarantees card & buttons are NEVER hidden/clipped
  const cardStyle: React.CSSProperties = (() => {
    if (isCenteredCard || !spot || isMobile) {
      return {};
    }
    const cardW = Math.min(370, vp.width - VIEWPORT_MARGIN * 2);
    const estH = cardSize.height;
    const left = Math.min(
      Math.max(VIEWPORT_MARGIN, spot.left + spot.width / 2 - cardW / 2),
      vp.width - cardW - VIEWPORT_MARGIN,
    );

    const spaceBelow = vp.height - (spot.top + spot.height) - VIEWPORT_MARGIN;
    const spaceAbove = spot.top - VIEWPORT_MARGIN;

    if (spaceBelow >= estH + CARD_GAP) {
      const top = Math.min(spot.top + spot.height + CARD_GAP, vp.height - estH - VIEWPORT_MARGIN);
      return { top: Math.max(VIEWPORT_MARGIN, top), left, width: cardW };
    }
    if (spaceAbove >= estH + CARD_GAP) {
      const top = Math.max(VIEWPORT_MARGIN, spot.top - estH - CARD_GAP);
      return { top, left, width: cardW };
    }
    // Safe fallback for short laptop viewports: dock cleanly bottom-right inside screen bounds
    return {
      bottom: VIEWPORT_MARGIN,
      right: VIEWPORT_MARGIN,
      width: cardW,
    };
  })();

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="websiteTourTitle"
      className="no-print fixed inset-0 z-50"
    >
      {/* Dim backdrop for centered Welcome card */}
      {isCenteredCard && (
        <div
          onClick={closeTour}
          className="absolute inset-0 bg-[#210627]/65 backdrop-blur-[3px] transition-opacity duration-400"
        />
      )}

      {/* Animated Spotlight Ring with outer scrim */}
      {spot && (
        <>
          <div
            onClick={closeTour}
            aria-hidden="true"
            className="absolute inset-0 cursor-pointer"
          />
          <div
            aria-hidden="true"
            style={{
              top: spot.top,
              left: spot.left,
              width: spot.width,
              height: spot.height,
              boxShadow:
                '0 0 0 9999px rgba(32, 6, 38, 0.58), 0 0 0 2px #d4af70, 0 0 28px 2px rgba(212, 175, 112, 0.45)',
              transition:
                'top 0.48s cubic-bezier(0.22, 1, 0.36, 1), left 0.48s cubic-bezier(0.22, 1, 0.36, 1), width 0.48s cubic-bezier(0.22, 1, 0.36, 1), height 0.48s cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            className="pointer-events-none fixed rounded-[20px]"
          />
        </>
      )}

      {/* Animated Tour Popover Card (always scrollable inside viewport if screen is very short) */}
      <div
        ref={cardRef}
        key={stepIndex}
        style={isCenteredCard ? undefined : cardStyle}
        className={`anim-panel fixed z-10 max-h-[calc(100dvh-28px)] overflow-y-auto overscroll-contain rounded-[24px] bg-paper/98 backdrop-blur-xl border border-gold/40 p-5 min-[761px]:p-6 shadow-[0_28px_64px_-16px_rgba(32,6,38,0.52)] ${
          isCenteredCard
            ? 'left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[min(420px,92vw)] text-center'
            : isMobile
              ? 'left-3.5 right-3.5 bottom-3.5'
              : ''
        }`}
      >
        {/* Top bar: badge + close button */}
        <div
          className={`flex items-center gap-3 ${
            isCenteredCard ? 'justify-center relative' : 'justify-between'
          }`}
        >
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f5e7fa] border border-[#e3d0ea] px-3 py-1 text-[0.7rem] uppercase tracking-[0.16em] font-bold text-purple">
            <span className="w-1.5 h-1.5 rounded-full bg-gold" aria-hidden="true" />
            {activeStep.badge} · {stepIndex + 1}/{TOUR_STEPS.length}
          </span>

          <button
            type="button"
            onClick={closeTour}
            aria-label="Close website tour"
            className={`w-8 h-8 rounded-full bg-[#f6eef9] text-ink hover:text-purple hover:bg-[#ecdcf2] grid place-items-center text-lg leading-none transition-colors shrink-0 ${
              isCenteredCard ? 'absolute right-0 top-0' : ''
            }`}
          >
            ×
          </button>
        </div>

        {/* Welcome lotus emblem */}
        {isFirst && (
          <div className="w-14 h-14 mx-auto mt-5 rounded-full bg-gradient-to-br from-[#f5e7fa] to-[#fcf2e2] border border-gold/30 text-purple grid place-items-center">
            <LotusIcon className="w-9 h-6" />
          </div>
        )}

        <h2
          id="websiteTourTitle"
          className={`font-display text-[1.85rem] min-[761px]:text-[2.1rem] leading-[1.08] text-heading ${
            isFirst ? 'mt-4' : 'mt-3.5'
          }`}
        >
          {activeStep.title}
        </h2>

        <p className="mt-2 text-[0.92rem] leading-[1.58] text-purple-muted">
          {activeStep.description}
        </p>

        {/* Animated progress bar */}
        <div className="mt-4 h-1.5 w-full rounded-full bg-[#f0e4f4] overflow-hidden">
          <div
            style={{ width: `${progressPct}%` }}
            className="h-full rounded-full bg-gradient-to-r from-purple via-[#9a28be] to-gold transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          />
        </div>

        {/* Controls */}
        <div
          className={`mt-4 flex items-center gap-2.5 ${
            isCenteredCard ? 'justify-center flex-wrap' : 'justify-between'
          }`}
        >
          <button
            type="button"
            onClick={closeTour}
            className="text-[0.86rem] text-purple-soft hover:text-purple underline underline-offset-4 px-1 py-1 whitespace-nowrap"
          >
            Skip tour
          </button>

          <div className="flex items-center gap-2">
            {!isFirst && (
              <button
                type="button"
                onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
                className="btn-ghost min-h-[40px] px-4 py-1.5 text-[0.86rem]"
              >
                Back
              </button>
            )}

            {isLast ? (
              <button
                type="button"
                onClick={() => {
                  closeTour();
                  openBooking();
                }}
                className="btn-primary hero-cta-sheen min-h-[40px] px-4 py-1.5 text-[0.86rem]"
              >
                <CalendarIcon className="w-4 h-4 mr-1.5 shrink-0" />
                Book now
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setStepIndex((i) => i + 1)}
                className="btn-primary hero-cta-sheen min-h-[40px] px-5 py-1.5 text-[0.88rem]"
              >
                {isFirst ? 'Start tour →' : 'Next →'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
