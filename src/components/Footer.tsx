import { Link } from 'react-router-dom';
import { useSalon } from '../context/SalonContext';
import {
  SALON_ADDRESS,
  SALON_DIRECTIONS_URL,
  SALON_INSTAGRAM_HANDLE,
  SALON_INSTAGRAM_URL,
  SALON_PHONE,
  SALON_PHONE_HREF,
  SALON_WHATSAPP_URL,
} from '../data/gallery';
import { CalendarIcon } from './Icons';

const EXPLORE_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/services/', label: 'Services' },
  { to: '/memberships/', label: 'Memberships' },
  { to: '/about/', label: 'About' },
  { to: '/gallery/', label: 'Gallery' },
  { to: '/contact/', label: 'Contact' },
];

const SIGNATURE_SERVICES = [
  'Bridal Makeup',
  'Hair Styling',
  'Gold & Hydra Facials',
  'Manicure & Pedicure',
  'Saree Draping',
  'Nail Art & Mehendi',
];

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

function InstagramOfficialIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="igGradFooter" cx="30%" cy="107%" r="150%">
          <stop offset="0%" stopColor="#fdf497" />
          <stop offset="5%" stopColor="#fdf497" />
          <stop offset="45%" stopColor="#fd5949" />
          <stop offset="60%" stopColor="#d6249f" />
          <stop offset="90%" stopColor="#285AEB" />
        </radialGradient>
      </defs>
      <rect width="24" height="24" rx="6" fill="url(#igGradFooter)" />
      <rect
        x="5"
        y="5"
        width="14"
        height="14"
        rx="4"
        stroke="#fff"
        strokeWidth="1.9"
        fill="none"
      />
      <circle cx="12" cy="12" r="3.3" stroke="#fff" strokeWidth="1.9" fill="none" />
      <circle cx="16.3" cy="7.7" r="1.05" fill="#fff" />
    </svg>
  );
}

function WhatsAppOfficialIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect width="24" height="24" rx="6" fill="#25D366" />
      <path
        fill="#fff"
        d="M12.04 4.5a7.34 7.34 0 0 0-6.35 11.02L4.5 19.5l4.1-1.08A7.34 7.34 0 1 0 12.04 4.5zm0 13.38a6.03 6.03 0 0 1-3.07-.84l-.22-.13-2.43.64.65-2.37-.15-.24a6.04 6.04 0 1 1 5.22 2.94zm3.31-4.52c-.18-.09-1.07-.53-1.24-.59-.17-.06-.29-.09-.41.09-.12.18-.47.59-.57.71-.11.12-.21.14-.39.05-.18-.09-.77-.28-1.46-.9-.54-.48-.9-1.07-1.01-1.25-.11-.18-.01-.28.08-.37.08-.08.18-.21.27-.32.09-.1.12-.18.18-.3.06-.12.03-.23-.02-.32-.05-.09-.41-.99-.56-1.35-.15-.35-.3-.31-.41-.31h-.35c-.12 0-.32.05-.49.23-.17.18-.64.62-.64 1.52 0 .9.65 1.76.74 1.88.09.12 1.29 1.97 3.12 2.76.44.19.77.3 1.04.39.44.14.84.12 1.15.07.35-.05 1.07-.44 1.22-.86.15-.42.15-.79.11-.86-.05-.08-.17-.12-.35-.21z"
      />
    </svg>
  );
}

function GoogleMapsOfficialIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect width="24" height="24" rx="6" fill="#fff" />
      <path
        fill="#34A853"
        d="M12 13.6c-1.8 0-3.4-1.3-3.6-3.1l-3.1 3.7c1.1 2.2 4.3 4.3 6.2 6.8.2.3.7.3.9 0 1.4-1.9 3.6-3.6 5-5.3l-2.8-2.6c-.7.3-1.6.5-2.6.5z"
      />
      <path
        fill="#FBBC04"
        d="M7.2 8.7L4.7 11.7c.1.9.3 1.7.6 2.5l3.1-3.7c-.1-.6-.1-1.3.2-1.8H7.2z"
      />
      <path
        fill="#4285F4"
        d="M17.8 9.2c0-1-.3-2-.7-2.8L12 12.6l5.4 3.1c.2-.5.4-1.1.4-1.7.6-1.5 0-3.3 0-4.8z"
      />
      <path
        fill="#EA4335"
        d="M12 3.3c-2.9 0-5.4 1.7-6.5 4.2l2.9 2.4c.5-1.6 2-2.7 3.6-2.7 2.1 0 3.8 1.7 3.8 3.8 0 .7-.2 1.3-.5 1.9l2.4-2.8c.2-.5.2-1 .2-1.5-.1-3-2.7-5.3-5.9-5.3z"
      />
      <circle cx="12" cy="9.9" r="2.3" fill="#fff" />
      <circle cx="12" cy="9.9" r="1.45" fill="#1A73E8" />
    </svg>
  );
}

function PhoneOfficialIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect width="24" height="24" rx="6" fill="#0F9D58" />
      <path
        fill="#fff"
        d="M8.55 11.08a11.4 11.4 0 0 0 4.37 4.37l1.46-1.46a.66.66 0 0 1 .68-.16c.74.25 1.54.38 2.37.38a.67.67 0 0 1 .67.67v2.33a.67.67 0 0 1-.67.67A11.33 11.33 0 0 1 6.08 6.53a.67.67 0 0 1 .67-.67h2.33a.67.67 0 0 1 .67.67c0 .83.13 1.63.38 2.37a.66.66 0 0 1-.16.68l-1.42 1.5z"
      />
    </svg>
  );
}

const SOCIAL_LINKS = [
  {
    name: 'Instagram',
    href: SALON_INSTAGRAM_URL,
    external: true,
    ariaLabel: 'Follow Bella Beauty on Instagram',
    hoverShadow: 'hover:shadow-[0_14px_28px_-6px_rgba(214,36,159,0.68)]',
    icon: <InstagramOfficialIcon className="w-11 h-11 block" />,
  },
  {
    name: 'WhatsApp',
    href: SALON_WHATSAPP_URL,
    external: true,
    ariaLabel: 'Chat with Bella Beauty on WhatsApp',
    hoverShadow: 'hover:shadow-[0_14px_28px_-6px_rgba(37,211,102,0.68)]',
    icon: <WhatsAppOfficialIcon className="w-11 h-11 block" />,
  },
  {
    name: 'Call',
    href: SALON_PHONE_HREF,
    external: false,
    ariaLabel: 'Call Bella Beauty Salon',
    hoverShadow: 'hover:shadow-[0_14px_28px_-6px_rgba(15,157,88,0.68)]',
    icon: <PhoneOfficialIcon className="w-11 h-11 block" />,
  },
  {
    name: 'Maps',
    href: SALON_DIRECTIONS_URL,
    external: true,
    ariaLabel: 'Open Bella Beauty location on Google Maps',
    hoverShadow: 'hover:shadow-[0_14px_28px_-6px_rgba(66,133,244,0.68)]',
    icon: <GoogleMapsOfficialIcon className="w-11 h-11 block" />,
  },
];

export function Footer() {
  const { openBooking, startTour } = useSalon();
  const year = new Date().getFullYear();
  const isOpenNow = getIsOpenNowIST();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer
      id="contact"
      className="relative isolate overflow-hidden bg-gradient-to-b from-[#2b053d] via-[#310746] to-[#1e032b] text-white"
    >
      {/* Seamless top curve transitioning from cream page into velvet plum footer */}
      <div aria-hidden="true" className="w-full overflow-hidden leading-none bg-paper">
        <svg
          viewBox="0 0 1440 72"
          preserveAspectRatio="none"
          className="block w-full h-[34px] min-[761px]:h-[56px]"
        >
          <path d="M0 16C360 76 1080 -18 1440 38V72H0Z" fill="#2b053d" />
          <path
            d="M0 16C360 76 1080 -18 1440 38"
            fill="none"
            stroke="#d4af70"
            strokeWidth="1.5"
            opacity="0.7"
          />
        </svg>
      </div>

      {/* Soft ambient plum & gold glow orbs */}
      <div
        aria-hidden="true"
        className="anim-hero-orb-a pointer-events-none absolute -left-24 top-24 w-[340px] h-[340px] rounded-full bg-[#9a32c7]/18 blur-3xl z-[-1]"
      />
      <div
        aria-hidden="true"
        className="anim-hero-orb-b pointer-events-none absolute -right-20 bottom-10 w-[320px] h-[320px] rounded-full bg-[#d4af70]/14 blur-3xl z-[-1]"
      />

      <div className="salon-wrap max-w-[1280px] pt-10 min-[761px]:pt-12 pb-8">
        {/* Grand Booking Highlight Strip */}
        <div className="relative overflow-hidden rounded-[26px] bg-gradient-to-r from-white/[0.09] via-white/[0.05] to-[#d4af70]/[0.09] border border-gold/25 backdrop-blur-md px-6 py-7 min-[761px]:px-10 min-[761px]:py-8 flex flex-col min-[880px]:flex-row items-center justify-between gap-6 text-center min-[880px]:text-left shadow-[0_24px_60px_-24px_rgba(0,0,0,0.5)] mb-12 min-[761px]:mb-14">
          <div>
            <p className="text-[0.72rem] uppercase tracking-[0.22em] text-[#f2d69b] font-bold">
              Reserve your experience
            </p>
            <h2 className="text-[2rem] min-[761px]:text-[2.7rem] leading-[1.04] mt-1.5">
              Ready to step into <em className="text-[#f5dfa9] italic">your glow?</em>
            </h2>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => openBooking()}
              className="btn-primary hero-cta-sheen !bg-none !bg-paper !text-purple-deep hover:!bg-white min-h-[48px] px-6 font-medium shadow-lg"
            >
              <CalendarIcon className="w-[18px] h-[18px] mr-2 shrink-0" />
              Book Appointment
            </button>
            <a
              href={SALON_WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost !text-white !border-white/30 hover:!bg-white/12 min-h-[48px] px-5"
            >
              WhatsApp Chat
            </a>
          </div>
        </div>

        {/* Main 4-Column Editorial Grid */}
        <div className="grid grid-cols-1 min-[620px]:grid-cols-2 min-[1060px]:grid-cols-12 gap-10 min-[1060px]:gap-8 pb-12 border-b border-white/15">
          {/* Brand Card & Official Animated Social Logos */}
          <div className="min-[1060px]:col-span-4">
            <Link to="/" className="inline-flex items-center group">
              <span className="inline-flex items-center rounded-2xl bg-paper px-4 py-2.5 shadow-[0_10px_28px_-10px_rgba(0,0,0,0.4)] transition-transform duration-300 group-hover:scale-[1.03]">
                <img
                  src="/logo.png"
                  alt="Bella Beauty Salon"
                  className="h-[48px] w-auto object-contain"
                />
              </span>
            </Link>

            <p className="mt-4 text-[0.94rem] leading-[1.68] text-white/75 max-w-[35ch]">
              Luxury bridal makeup, hair styling, glowing facials, nail care, mehendi and silk saree draping in Srirangam, Trichy.
            </p>

            {/* Official Original-Color Social Media Icons with Hover Labels */}
            <div className="mt-6">
              <p className="text-[0.72rem] uppercase tracking-[0.2em] text-[#f2d69b] font-bold mb-3.5">
                Connect with us
              </p>
              <div className="flex flex-wrap items-center gap-3.5">
                {SOCIAL_LINKS.map((social) => (
                  <a
                    key={social.name}
                    href={social.href}
                    target={social.external ? '_blank' : undefined}
                    rel={social.external ? 'noopener noreferrer' : undefined}
                    aria-label={social.ariaLabel}
                    className={`group relative rounded-[14px] overflow-visible transition-all duration-300 hover:-translate-y-1.5 hover:scale-110 active:scale-95 ${social.hoverShadow}`}
                  >
                    <span className="block rounded-[14px] overflow-hidden ring-1 ring-white/20">
                      {social.icon}
                    </span>
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-paper text-purple-deep text-[0.7rem] font-semibold px-2.5 py-0.5 shadow-md opacity-0 translate-y-1 transition-all duration-200 group-hover:opacity-100 group-hover:translate-y-0"
                    >
                      {social.name}
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Explore Links */}
          <div className="min-[1060px]:col-span-2">
            <h3 className="text-[1.45rem] text-[#f4dcab] mb-4">Explore</h3>
            <ul className="space-y-2.5 text-[0.94rem]">
              {EXPLORE_LINKS.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="group inline-flex items-center gap-2 text-white/80 hover:text-white transition-colors"
                  >
                    <span
                      aria-hidden="true"
                      className="text-gold-light opacity-0 -ml-3 transition-all duration-200 group-hover:opacity-100 group-hover:ml-0"
                    >
                      →
                    </span>
                    <span>{link.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Signature Services */}
          <div className="min-[1060px]:col-span-3">
            <h3 className="text-[1.45rem] text-[#f4dcab] mb-4">Signature Services</h3>
            <ul className="space-y-2.5 text-[0.94rem]">
              {SIGNATURE_SERVICES.map((service) => (
                <li key={service}>
                  <Link
                    to="/services/"
                    className="group inline-flex items-center gap-2.5 text-white/80 hover:text-white transition-colors"
                  >
                    <span
                      aria-hidden="true"
                      className="w-1.5 h-1.5 rounded-full bg-gold-light/65 group-hover:bg-gold-light group-hover:scale-125 transition-all"
                    />
                    <span>{service}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Visit & Live Hours */}
          <div className="min-[1060px]:col-span-3">
            <h3 className="text-[1.45rem] text-[#f4dcab] mb-4">Visit the Salon</h3>
            <div className="space-y-3 text-[0.93rem] text-white/80 leading-[1.62]">
              <p>{SALON_ADDRESS}</p>

              <p className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-[0.82rem] text-white">
                <span
                  aria-hidden="true"
                  className={`w-2 h-2 rounded-full shrink-0 ${
                    isOpenNow ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
                  }`}
                />
                {isOpenNow ? 'Open now · 9 AM – 9 PM' : 'Daily · 9 AM – 9 PM'}
              </p>

              <div className="space-y-1.5 pt-1">
                <a
                  href={SALON_PHONE_HREF}
                  className="block text-white hover:text-[#f4dcab] transition-colors"
                >
                  {SALON_PHONE}
                </a>
                <a
                  href={SALON_INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block text-white hover:text-[#f4dcab] transition-colors"
                >
                  {SALON_INSTAGRAM_HANDLE}
                </a>
                <a
                  href={SALON_DIRECTIONS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#f2d69b] hover:text-white transition-colors pt-1 font-medium"
                >
                  Get directions <span aria-hidden="true">→</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Legal & Utility Bar */}
        <div className="pt-6 flex flex-col min-[640px]:flex-row items-center justify-between gap-3 text-[0.84rem] text-white/65">
          <p>© {year} Bella Beauty Salon · Srirangam, Trichy</p>

          <div className="flex flex-wrap items-center justify-center gap-4 min-[640px]:gap-5">
            <button
              type="button"
              onClick={startTour}
              className="hover:text-white transition-colors"
            >
              Take a tour
            </button>
            <Link to="/login/" className="hover:text-white transition-colors">
              Salon desk
            </Link>
            <button
              type="button"
              onClick={scrollToTop}
              className="group inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/8 px-3.5 py-1.5 text-[#f4dcab] hover:bg-white/15 hover:text-white transition-all"
            >
              <span>Back to top</span>
              <span
                aria-hidden="true"
                className="transition-transform duration-200 group-hover:-translate-y-0.5"
              >
                ↑
              </span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
