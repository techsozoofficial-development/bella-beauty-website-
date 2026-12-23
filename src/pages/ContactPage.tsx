import { useEffect, useState } from 'react';
import { CalendarIcon, HeroSparkles, HeroWave, PinIcon } from '../components/Icons';
import { Ornament } from '../components/Ornament';
import { useSalon } from '../context/SalonContext';
import {
  SALON_ADDRESS,
  SALON_DIRECTIONS_URL,
  SALON_INSTAGRAM_HANDLE,
  SALON_INSTAGRAM_URL,
  SALON_MAPS_EMBED_URL,
  SALON_MAPS_URL,
  SALON_PHONE,
  SALON_PHONE_HREF,
  SALON_WHATSAPP_URL,
} from '../data/gallery';
import { useReveal } from '../hooks/useReveal';

function getIsOpenNowIST(): boolean {
  try {
    const hourStr = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      hour12: false,
    }).format(new Date());
    const hour = Number(hourStr);
    return hour >= 9 && hour < 21;
  } catch {
    return true;
  }
}

function PhoneIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  );
}

function MessageIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
    </svg>
  );
}

function InstagramIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}

function ClockIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}

function CopyIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

function NavigationIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polygon points="3 11 22 2 13 21 11 13 3 11" />
    </svg>
  );
}

export function ContactPage() {
  const { openBooking } = useSalon();
  const [copied, setCopied] = useState(false);
  const [isOpenNow, setIsOpenNow] = useState(() => getIsOpenNowIST());

  useReveal([]);

  useEffect(() => {
    const id = window.setInterval(() => setIsOpenNow(getIsOpenNowIST()), 60000);
    return () => window.clearInterval(id);
  }, []);

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(SALON_ADDRESS);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback if clipboard API unavailable
      setCopied(false);
    }
  };

  return (
    <>
      {/* Animated Contact Hero */}
      <section className="intro-bg relative isolate overflow-hidden text-center -mt-[80px] min-[761px]:-mt-[96px] pt-[104px] min-[761px]:pt-[134px] pb-[68px] min-[761px]:pb-[96px]">
        <div
          aria-hidden="true"
          className="anim-hero-orb-a pointer-events-none absolute -left-20 top-[14%] w-[260px] h-[260px] min-[761px]:w-[380px] min-[761px]:h-[380px] rounded-full bg-[#e9c8f4]/40 blur-3xl z-[-1]"
        />
        <div
          aria-hidden="true"
          className="anim-hero-orb-b pointer-events-none absolute -right-16 top-[22%] w-[240px] h-[240px] min-[761px]:w-[340px] min-[761px]:h-[340px] rounded-full bg-[#efd6a8]/35 blur-3xl z-[-1]"
        />

        <div className="salon-wrap max-w-[780px] relative flex flex-col items-center">
          <Ornament />

          {/* Live salon open status badge */}
          <div
            style={{ animationDelay: '0.08s' }}
            className="anim-rise mt-3.5 inline-flex items-center gap-2 rounded-full bg-paper/85 backdrop-blur-md border border-[#e7d8ee] px-3.5 py-1.5 text-[0.76rem] min-[761px]:text-[0.8rem] font-semibold tracking-[0.14em] uppercase text-purple-kicker shadow-sm"
          >
            <span
              aria-hidden="true"
              className={`w-2 h-2 rounded-full ${
                isOpenNow ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
              }`}
            />
            <span>{isOpenNow ? 'Open now · Until 9 PM IST' : 'Opens daily at 9 AM IST'}</span>
          </div>

          <h1 className="relative inline-block mt-4 mb-5 text-[clamp(3rem,10.5vw,5.4rem)] leading-[0.95] tracking-[-0.04em] text-heading">
            <span className="block overflow-hidden pb-[0.06em] -mb-[0.06em]">
              <span style={{ animationDelay: '0.14s' }} className="anim-hero-line block">
                Visit
              </span>
            </span>
            <span className="block overflow-hidden pb-[0.14em] -mb-[0.14em] pr-[0.08em]">
              <em
                style={{ animationDelay: '0.28s' }}
                className="anim-hero-line anim-hero-shimmer inline-block text-purple-em italic pr-[0.04em]"
              >
                Bella Beauty.
              </em>
            </span>
            <HeroSparkles className="anim-twinkle absolute w-[0.38em] -right-[0.32em] top-[0.92em] text-gold pointer-events-none" />
          </h1>

          <p
            style={{ animationDelay: '0.4s' }}
            className="anim-rise max-w-[54ch] text-[0.98rem] min-[761px]:text-[1.08rem] text-purple-muted leading-[1.68] text-balance"
          >
            Find us in Ranga Nagar, Srirangam. Call directly to discuss a look, message us on WhatsApp, or follow the exact map pin below.
          </p>
        </div>

        <HeroWave className="absolute right-0 -bottom-px w-full h-[38px] min-[761px]:h-[clamp(46px,4.5vw,72px)] pointer-events-none" />
      </section>

      {/* Interactive Quick Contact Cards */}
      <section className="salon-wrap max-w-[1180px] pt-8 min-[761px]:pt-12 pb-6">
        <div className="grid grid-cols-1 min-[580px]:grid-cols-2 min-[1040px]:grid-cols-4 gap-4 min-[761px]:gap-5">
          <a
            href={SALON_PHONE_HREF}
            className="reveal group rounded-[22px] bg-white border border-[#ecdfef] p-5 min-[761px]:p-6 shadow-[0_10px_28px_-18px_rgba(54,24,63,0.16)] transition-all duration-300 hover:-translate-y-1 hover:border-purple/40 hover:shadow-[0_18px_36px_-18px_rgba(105,5,140,0.22)]"
          >
            <span className="w-11 h-11 rounded-2xl bg-[#f5e7fa] text-purple grid place-items-center transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
              <PhoneIcon />
            </span>
            <p className="mt-4 text-[0.74rem] uppercase tracking-[0.16em] text-purple-kicker font-bold">
              Phone
            </p>
            <p className="mt-1 text-[1.05rem] font-medium text-heading group-hover:text-purple transition-colors">
              {SALON_PHONE}
            </p>
            <span className="mt-2 inline-flex items-center gap-1 text-[0.84rem] text-purple-soft group-hover:text-purple">
              Call now <span className="transition-transform group-hover:translate-x-1">→</span>
            </span>
          </a>

          <a
            href={SALON_WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="reveal group rounded-[22px] bg-white border border-[#ecdfef] p-5 min-[761px]:p-6 shadow-[0_10px_28px_-18px_rgba(54,24,63,0.16)] transition-all duration-300 hover:-translate-y-1 hover:border-purple/40 hover:shadow-[0_18px_36px_-18px_rgba(105,5,140,0.22)]"
          >
            <span className="w-11 h-11 rounded-2xl bg-[#f5e7fa] text-purple grid place-items-center transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3">
              <MessageIcon />
            </span>
            <p className="mt-4 text-[0.74rem] uppercase tracking-[0.16em] text-purple-kicker font-bold">
              WhatsApp
            </p>
            <p className="mt-1 text-[1.05rem] font-medium text-heading group-hover:text-purple transition-colors">
              Quick booking chat
            </p>
            <span className="mt-2 inline-flex items-center gap-1 text-[0.84rem] text-purple-soft group-hover:text-purple">
              Open WhatsApp <span className="transition-transform group-hover:translate-x-1">→</span>
            </span>
          </a>

          <a
            href={SALON_INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="reveal group rounded-[22px] bg-white border border-[#ecdfef] p-5 min-[761px]:p-6 shadow-[0_10px_28px_-18px_rgba(54,24,63,0.16)] transition-all duration-300 hover:-translate-y-1 hover:border-purple/40 hover:shadow-[0_18px_36px_-18px_rgba(105,5,140,0.22)]"
          >
            <span className="w-11 h-11 rounded-2xl bg-[#f5e7fa] text-purple grid place-items-center transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
              <InstagramIcon />
            </span>
            <p className="mt-4 text-[0.74rem] uppercase tracking-[0.16em] text-purple-kicker font-bold">
              Instagram
            </p>
            <p className="mt-1 text-[1.05rem] font-medium text-heading group-hover:text-purple transition-colors truncate">
              {SALON_INSTAGRAM_HANDLE}
            </p>
            <span className="mt-2 inline-flex items-center gap-1 text-[0.84rem] text-purple-soft group-hover:text-purple">
              View looks <span className="transition-transform group-hover:translate-x-1">→</span>
            </span>
          </a>

          <div className="reveal rounded-[22px] bg-white border border-[#ecdfef] p-5 min-[761px]:p-6 shadow-[0_10px_28px_-18px_rgba(54,24,63,0.16)]">
            <span className="w-11 h-11 rounded-2xl bg-[#fbf2e2] text-gold-dark grid place-items-center">
              <ClockIcon />
            </span>
            <p className="mt-4 text-[0.74rem] uppercase tracking-[0.16em] text-purple-kicker font-bold">
              Salon Hours
            </p>
            <p className="mt-1 text-[1.05rem] font-medium text-heading">9 AM – 9 PM</p>
            <p className="mt-2 text-[0.84rem] text-purple-soft">Open Monday – Sunday</p>
          </div>
        </div>
      </section>

      {/* Interactive Exact Location Map & Plan Visit Card */}
      <section className="salon-wrap max-w-[1180px] py-8 min-[761px]:py-12 pb-16 min-[761px]:pb-24">
        <div className="grid grid-cols-1 min-[960px]:grid-cols-12 gap-6 min-[761px]:gap-7 items-stretch">
          {/* Exact Google Map Card */}
          <div className="reveal-left min-[960px]:col-span-7 flex flex-col rounded-[26px] overflow-hidden bg-white border border-[#e7d8ee] shadow-[0_18px_46px_-20px_rgba(54,24,63,0.2)]">
            <div className="relative flex-1 min-h-[340px] min-[761px]:min-h-[420px] bg-[#f6eef9]">
              <iframe
                title="Bella Beauty Salon exact location on Google Maps"
                src={SALON_MAPS_EMBED_URL}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
                className="w-full h-full min-h-[340px] min-[761px]:min-h-[420px] border-0 block"
              />

              {/* Subtle floating pin badge top-left */}
              <div className="pointer-events-none absolute top-3.5 left-3.5 inline-flex items-center gap-2 rounded-full bg-paper/95 backdrop-blur-md border border-gold/35 px-3.5 py-1.5 text-[0.78rem] font-medium text-heading shadow-md">
                <PinIcon className="w-4 h-4 text-purple shrink-0" />
                <span>Ranga Nagar, Srirangam</span>
              </div>
            </div>

            {/* Address & Map Actions Footer */}
            <div className="p-5 min-[761px]:p-6 bg-paper border-t border-[#efe4f1] flex flex-col min-[640px]:flex-row min-[640px]:items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-[0.72rem] uppercase tracking-[0.16em] font-bold text-purple-kicker">
                  Exact Salon Location
                </p>
                <p className="mt-1 text-[0.98rem] text-heading leading-snug">
                  VM4Q+8VR, Ranga Nagar, Srirangam,
                  <br className="hidden min-[640px]:inline" /> Tiruchirappalli, Tamil Nadu 620006
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <a
                  href={SALON_DIRECTIONS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary hero-cta-sheen min-h-[44px] px-4 py-2 text-[0.88rem]"
                >
                  <NavigationIcon className="w-4 h-4 mr-2 shrink-0" />
                  Directions
                </a>
                <button
                  type="button"
                  onClick={handleCopyAddress}
                  className="btn-ghost min-h-[44px] px-4 py-2 text-[0.88rem]"
                >
                  <CopyIcon className="w-4 h-4 mr-1.5 shrink-0" />
                  {copied ? 'Copied!' : 'Copy'}
                </button>
              </div>
            </div>
          </div>

          {/* Plan Your Visit Card */}
          <div className="reveal-right min-[960px]:col-span-5 flex flex-col rounded-[26px] bg-gradient-to-b from-[#faf1fb] to-[#f4e6f8] border border-[#eadced] overflow-hidden shadow-[0_18px_46px_-22px_rgba(54,24,63,0.18)]">
            <div className="relative h-56 min-[761px]:h-64 overflow-hidden group">
              <img
                src="/hair.webp"
                alt="Flower details in a half-up hairstyle"
                className="anim-portrait w-full h-full object-cover object-[50%_35%] transition-transform duration-700 group-hover:scale-105"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#36183f55] via-transparent to-transparent"
              />
            </div>

            <div className="flex-1 flex flex-col justify-between p-6 min-[761px]:p-8">
              <div>
                <p className="text-[0.74rem] uppercase tracking-[0.18em] text-purple-kicker font-bold">
                  Appointments
                </p>
                <h2 className="text-[2.2rem] min-[761px]:text-[2.5rem] leading-[1.02] mt-1.5 mb-3">
                  Plan your <em className="text-purple-em italic">visit</em>
                </h2>
                <p className="text-[0.96rem] min-[761px]:text-[1.02rem] text-purple-muted leading-[1.65]">
                  Select your preferred services, date and time. Send the draft on WhatsApp and our salon team will confirm your slot promptly.
                </p>
              </div>

              <div className="mt-7 space-y-2.5">
                <button
                  type="button"
                  onClick={() => openBooking()}
                  className="btn-primary hero-cta-sheen w-full min-h-[50px]"
                >
                  <CalendarIcon className="w-[18px] h-[18px] mr-2 shrink-0" />
                  Book Appointment
                </button>
                <a
                  href={SALON_MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-ghost w-full min-h-[46px] text-[0.92rem]"
                >
                  Open in Google Maps
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
