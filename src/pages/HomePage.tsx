import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { GalleryCard } from '../components/GalleryCard';
import { CalendarIcon, HeroSparkles, HeroWave, PinIcon } from '../components/Icons';
import { Ornament } from '../components/Ornament';
import { useSalon } from '../context/SalonContext';
import { FEATURED_SERVICES, GALLERY_PHOTOS } from '../data/gallery';
import { MEMBERSHIP_TIERS } from '../data/salonMenu';
import { useReveal } from '../hooks/useReveal';

const HIGHLIGHT_PHOTOS = GALLERY_PHOTOS.slice(0, 3);
const HIGHLIGHT_IDS = HIGHLIGHT_PHOTOS.map((p) => p.id);

interface HeroSlide {
  id: string;
  label: string;
  image: string;
  objectPosition: string;
  alt: string;
  kicker: string;
  headlineTop: string;
  headlineEm: string;
  description: string;
  bookingService: string;
}

const HERO_SLIDES: readonly HeroSlide[] = [
  {
    id: 'bridal',
    label: 'Bridal',
    image: 'bride',
    objectPosition: 'object-[65%_16%]',
    alt: 'South Indian bridal look with gold jewellery, jasmine and a lilac saree',
    kicker: 'Signature Bridal Studio',
    headlineTop: 'Your beauty,',
    headlineEm: 'our artistry.',
    description:
      'Timeless South Indian bridal makeup, floral hair styling and silk saree draping crafted in the heart of Srirangam.',
    bookingService: 'Bridal Makeup',
  },
  {
    id: 'hair',
    label: 'Hair Styling',
    image: 'hair',
    objectPosition: 'object-[60%_28%]',
    alt: 'Soft waves and fresh floral details in a celebration hairstyle',
    kicker: 'Occasion Hair Artistry',
    headlineTop: 'Soft waves,',
    headlineEm: 'floral grace.',
    description:
      'From effortless everyday cuts to temple-jasmine bridal updos designed to complement your saree and jewellery.',
    bookingService: 'Hair Styling',
  },
  {
    id: 'makeup',
    label: 'HD Makeup',
    image: 'studio',
    objectPosition: 'object-[55%_25%]',
    alt: 'Makeup artist applying soft luminous blush during a bridal session',
    kicker: 'Luminous Finish',
    headlineTop: 'Radiant skin,',
    headlineEm: 'flawless glow.',
    description:
      'Mild, Kryolan, M.A.C, HD and Airbrush makeup tailored to your skin tone, lighting and ceremony hours.',
    bookingService: 'HD Makeup',
  },
  {
    id: 'drape',
    label: 'Saree Drape',
    image: 'drape',
    objectPosition: 'object-[55%_25%]',
    alt: 'Crisply pleated traditional silk saree draping',
    kicker: 'Final Pleat Perfection',
    headlineTop: 'Crisp pleats,',
    headlineEm: 'effortless poise.',
    description:
      'Pre-pleating and ceremony saree draping so you step into every celebration feeling comfortable and confident.',
    bookingService: 'Saree Draping',
  },
];

export function HomePage() {
  const { openBooking, openServiceDetail, openLightbox } = useSalon();
  const [activeSlide, setActiveSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  const heroBgRef = useRef<HTMLDivElement>(null);
  const spotlightFrameRef = useRef<HTMLDivElement>(null);

  useReveal([]);

  // Smooth auto-advance every 6 seconds unless paused/hovered
  useEffect(() => {
    if (paused) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motion.matches) return;
    const id = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6000);
    return () => window.clearInterval(id);
  }, [paused, activeSlide]);

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let rafId = 0;

    const animate = () => {
      rafId = 0;
      if (motion.matches) return;
      const y = window.scrollY;
      if (heroBgRef.current && y < 1200) {
        heroBgRef.current.style.translate = `0 ${Math.min(y * 0.14, 90)}px`;
      }
      if (spotlightFrameRef.current) {
        const r = spotlightFrameRef.current.getBoundingClientRect();
        const offset = Math.max(
          -9,
          Math.min(9, (window.innerHeight / 2 - r.top - r.height / 2) * 0.017),
        );
        spotlightFrameRef.current.style.setProperty('--offset', `${offset}%`);
      }
    };

    const queue = () => {
      if (!rafId) rafId = window.requestAnimationFrame(animate);
    };

    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    animate();

    return () => {
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const currentSlide = HERO_SLIDES[activeSlide];

  return (
    <>
      {/* Hero — Cinematic Full-Bleed Lookbook Switcher */}
      <section
        aria-labelledby="headline"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        className="relative isolate overflow-hidden flex flex-col justify-end min-h-[100svh] -mt-[80px] min-[761px]:-mt-[96px] pt-[100px] min-[761px]:pt-[120px] pb-[44px] min-[761px]:pb-[clamp(56px,5.5vw,84px)] bg-[#23062b] text-white"
      >
        {/* Crossfading full-bleed background images with scroll parallax */}
        <div
          ref={heroBgRef}
          className="pointer-events-none absolute inset-0 z-[-2] overflow-hidden will-change-transform"
        >
          {HERO_SLIDES.map((slide, i) => {
            const isActive = i === activeSlide;
            return (
              <img
                key={slide.id}
                src={`/${slide.image}.webp`}
                fetchPriority={i === 0 ? 'high' : 'auto'}
                alt={isActive ? slide.alt : ''}
                className={`absolute inset-0 w-full h-full object-cover ${slide.objectPosition} transition-all duration-[1100ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isActive
                    ? 'opacity-100 scale-[1.03]'
                    : 'opacity-0 scale-[1.09]'
                }`}
              />
            );
          })}
        </div>

        {/* Rich cinematic plum-noir vignette overlays for crisp text contrast */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[-1] bg-gradient-to-t from-[#1f0427f0] via-[#2c093694] to-[#26072f66]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[-1] bg-gradient-to-r from-[#1e0426e0] via-[#26072f75] to-transparent"
        />

        {/* Subtle warm antique-gold bottom aura */}
        <div
          aria-hidden="true"
          className="anim-hero-orb-a pointer-events-none absolute -left-20 bottom-12 w-[380px] h-[380px] rounded-full bg-[#c79750]/18 blur-3xl z-[-1]"
        />

        {/* Main Hero Content */}
        <div className="salon-wrap max-w-[1380px] relative flex flex-col justify-between gap-9 min-[761px]:gap-12 pt-10 min-[761px]:pt-16 pb-5 min-[761px]:pb-7">
          <div className="max-w-[680px]">
            {/* Eyebrow badge */}
            <div className="anim-rise inline-flex items-center gap-2.5 rounded-full bg-white/12 backdrop-blur-md border border-white/22 px-3.5 py-1.5 text-[0.72rem] min-[761px]:text-[0.76rem] uppercase tracking-[0.2em] font-semibold text-[#f5dfa9] leading-none">
              <PinIcon className="w-[15px] h-[15px] text-gold-light shrink-0" />
              <span>Srirangam, Trichy</span>
              <span aria-hidden="true" className="w-1 h-1 rounded-full bg-gold-light" />
              <span key={currentSlide.id} className="anim-rise text-white/90">
                {currentSlide.kicker}
              </span>
            </div>

            {/* Dynamic Editorial Headline */}
            <h1
              id="headline"
              key={`h-${currentSlide.id}`}
              className="relative inline-block mt-4 min-[761px]:mt-5 text-[clamp(3rem,12.5vw,4.6rem)] min-[761px]:text-[clamp(4rem,min(7.2vw,12.2svh),7.2rem)] leading-[0.94] tracking-[-0.04em] text-white"
            >
              <span className="block overflow-hidden pb-[0.06em] -mb-[0.06em]">
                <span className="anim-hero-line block">{currentSlide.headlineTop}</span>
              </span>
              <span className="block overflow-hidden pb-[0.14em] -mb-[0.14em] pr-[0.08em]">
                <em
                  style={{ animationDelay: '0.14s' }}
                  className="anim-hero-line anim-hero-shimmer-gold inline-block italic pr-[0.05em]"
                >
                  {currentSlide.headlineEm}
                </em>
              </span>
              <HeroSparkles className="anim-twinkle absolute w-[0.38em] -right-[0.3em] top-[0.9em] text-gold-light pointer-events-none" />
            </h1>

            {/* Subtitle */}
            <p
              key={`p-${currentSlide.id}`}
              style={{ animationDelay: '0.18s' }}
              className="anim-rise mt-4 min-[761px]:mt-5 max-w-[46ch] text-[0.98rem] min-[761px]:text-[1.1rem] text-white/85 leading-[1.65]"
            >
              {currentSlide.description}
            </p>

            {/* Buttons */}
            <div className="anim-rise flex flex-wrap items-center gap-3 mt-6 min-[761px]:mt-8">
              <button
                type="button"
                onClick={() => openBooking(currentSlide.bookingService)}
                className="btn-primary hero-cta-sheen !bg-none !bg-paper !text-purple-deep hover:!bg-white min-h-[48px] min-[761px]:min-h-[52px] px-5 min-[761px]:px-7 py-0 text-[0.9rem] min-[761px]:text-[0.96rem] font-medium shadow-[0_12px_30px_-8px_rgba(0,0,0,0.45)]"
              >
                <CalendarIcon className="w-[17px] h-[17px] min-[761px]:w-[18px] min-[761px]:h-[18px] mr-2 shrink-0" />
                <span>Book {currentSlide.label}</span>
              </button>
              <Link
                to="/services/"
                className="btn-ghost !text-white !border-white/35 !bg-white/10 backdrop-blur-md hover:!bg-white/20 min-h-[48px] min-[761px]:min-h-[52px] px-5 min-[761px]:px-7 py-0 text-[0.9rem] min-[761px]:text-[0.96rem]"
              >
                Explore Services
              </Link>
            </div>
          </div>

          {/* Interactive Glass Lookbook Switcher Strip */}
          <div className="flex flex-col min-[900px]:flex-row min-[900px]:items-end justify-between gap-4">
            <div
              role="tablist"
              aria-label="Featured salon looks"
              className="grid grid-cols-2 min-[640px]:grid-cols-4 gap-2 min-[761px]:gap-3 w-full max-w-[780px]"
            >
              {HERO_SLIDES.map((slide, i) => {
                const isActive = i === activeSlide;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveSlide(i)}
                    className={`relative overflow-hidden flex items-center gap-2.5 rounded-2xl p-2 text-left backdrop-blur-md border transition-all duration-300 ${
                      isActive
                        ? 'bg-paper/20 border-gold-light/70 text-white shadow-[0_12px_28px_-12px_rgba(0,0,0,0.5)]'
                        : 'bg-white/[0.07] border-white/15 text-white/75 hover:bg-white/14 hover:text-white'
                    }`}
                  >
                    <img
                      src={`/${slide.image}.webp`}
                      alt=""
                      className="w-10 h-10 min-[761px]:w-11 min-[761px]:h-11 rounded-xl object-cover object-top shrink-0"
                    />
                    <span className="min-w-0">
                      <span className="block text-[0.65rem] uppercase tracking-[0.16em] text-gold-light/90 tabular-nums leading-none">
                        0{i + 1}
                      </span>
                      <span className="block text-[0.82rem] min-[761px]:text-[0.88rem] font-medium truncate mt-1 leading-tight">
                        {slide.label}
                      </span>
                    </span>

                    {/* Auto-advance gold progress underline */}
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-white/15"
                      >
                        <span
                          key={`${slide.id}-${paused ? 'p' : 'r'}`}
                          style={{ animationPlayState: paused ? 'paused' : 'running' }}
                          className="anim-slide-progress block h-full w-full bg-gradient-to-r from-[#d4af70] to-[#fff1cf]"
                        />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <a
              href="#services"
              className="hidden min-[900px]:inline-flex items-center gap-2 text-[0.72rem] uppercase tracking-[0.22em] text-white/75 hover:text-[#f5dfa9] transition-colors shrink-0 pb-2"
            >
              <span>Scroll to explore</span>
              <span className="anim-hero-scroll text-gold-light" aria-hidden="true">
                ↓
              </span>
            </a>
          </div>
        </div>

        <HeroWave className="absolute right-0 -bottom-px w-full h-[38px] min-[761px]:h-[clamp(48px,5vw,82px)] pointer-events-none" />
      </section>

      {/* Our Services */}
      <section
        id="services"
        data-tour="services"
        className="salon-wrap text-center pt-[23px] pb-11 min-[761px]:pt-[34px] min-[761px]:pb-[78px]"
      >
        <Ornament />
        <h2 className="reveal text-[2.85rem] min-[761px]:text-[clamp(3rem,4.55vw,5.4rem)] mt-1 mb-[22px] min-[761px]:mt-[7px] min-[761px]:mb-8">
          Our <em className="text-purple-em italic">Services</em>
        </h2>

        <div className="grid grid-cols-2 min-[951px]:grid-cols-4 gap-x-3 gap-y-[22px] min-[761px]:gap-x-[clamp(16px,1.7vw,34px)] min-[761px]:gap-y-[26px]">
          {FEATURED_SERVICES.map((service, i) => (
            <button
              key={service.title}
              type="button"
              onClick={() => openServiceDetail(i)}
              className="reveal group block text-left"
            >
              <span className="reveal-photo-inner block overflow-hidden rounded-[13px_13px_3px_3px] min-[761px]:rounded-[20px_20px_4px_4px]">
                <img
                  loading="lazy"
                  src={`/${service.image}.webp`}
                  alt=""
                  className="w-full block object-cover object-[65%_28%] aspect-[0.88] min-[761px]:aspect-[1.08] transition-transform duration-600 group-hover:scale-105"
                />
              </span>
              <span className="flex justify-between items-center font-display text-[clamp(1.23rem,5.3vw,1.75rem)] min-[761px]:text-[clamp(1.6rem,2.25vw,2.4rem)] tracking-[-0.04em] mt-2 min-[761px]:mt-[15px] transition-colors group-hover:text-purple min-[371px]:after:content-['+'] min-[371px]:after:font-sans min-[371px]:after:text-[1.45rem] min-[371px]:after:text-purple">
                {service.title}
              </span>
            </button>
          ))}
        </div>

        <Link to="/services/" className="btn-ghost mt-[35px]">
          View all services
        </Link>
      </section>

      {/* Bridal Spotlight */}
      <section className="grid grid-cols-1 min-[761px]:grid-cols-2 items-center bg-blush overflow-hidden">
        <div ref={spotlightFrameRef} className="reveal-left overflow-hidden">
          <img
            src="/studio.webp"
            loading="lazy"
            alt="An artist applying blush for a special occasion"
            style={{ transform: 'scale(1.22) translateY(var(--offset, 0))' }}
            className="spotlight-parallax w-full block object-cover object-[center_45%] h-[80vw] max-h-[410px] min-[761px]:max-h-none min-[761px]:h-[530px] min-[1081px]:h-[clamp(490px,42vw,700px)]"
          />
        </div>
        <div className="reveal-right px-[7%] pt-9 pb-11 min-[761px]:p-[34px] min-[1081px]:py-[58px] min-[1081px]:pr-[7vw] min-[1081px]:pl-[6vw]">
          <span className="text-[0.82rem] tracking-[0.15em] font-bold uppercase text-purple-kicker">
            Bridal beauty
          </span>
          <h2 className="text-[2.8rem] min-[761px]:text-[clamp(3rem,4.2vw,5.4rem)] my-[15px] mb-[22px] leading-none">
            From the first brush
            <br />
            to the <em className="text-purple-em italic">final pleat.</em>
          </h2>
          <p className="text-[1rem] min-[761px]:text-[1.07rem] text-purple-muted leading-[1.65]">
            Bring your saree colours, jewellery and a favourite reference photo. We’ll help you pair your makeup with a hairstyle and drape for the ceremony.
          </p>
          <button
            type="button"
            onClick={() => openBooking('Bridal Makeup')}
            className="btn-primary mt-6"
          >
            Plan your bridal look
          </button>
        </div>
      </section>

      {/* Salon Memberships */}
      <section
        id="memberships"
        data-tour="memberships"
        className="memberships-bg text-center pt-10 pb-11 min-[761px]:pt-[62px] min-[761px]:pb-[78px]"
      >
        <div className="salon-wrap">
          <Ornament />
          <h2 className="reveal text-[2.85rem] min-[761px]:text-[clamp(3rem,4.55vw,5.4rem)] mt-1 min-[761px]:mt-[7px] mb-[15px]">
            Salon <em className="text-purple-em italic">Memberships</em>
          </h2>
          <p className="text-ink">
            Enjoy 12 months of savings on hair, skin, nails, mehendi and saree draping. Excludes makeup services.
          </p>

          <div className="grid grid-cols-1 min-[761px]:grid-cols-3 gap-3 min-[761px]:gap-[clamp(16px,1.7vw,34px)] max-w-[1000px] mx-auto my-6 min-[761px]:my-9">
            {MEMBERSHIP_TIERS.map((tier) => (
              <article
                key={tier.name}
                className="reveal grid grid-cols-[24px_1fr_auto] min-[761px]:block items-center text-left min-[761px]:text-center gap-x-2.5 px-[18px] py-[18px] min-[761px]:px-2.5 min-[761px]:pt-[30px] min-[761px]:pb-8 bg-[#ffffffbd] border border-white rounded-[18px] transition-shadow duration-300 hover:shadow-[0_12px_25px_#48145312]"
              >
                <i
                  aria-hidden="true"
                  className={`block w-6 h-6 min-[761px]:w-[34px] min-[761px]:h-[34px] min-[761px]:mx-auto rounded-full ${tier.badgeClass}`}
                />
                <h3 className="text-[1.9rem] min-[761px]:text-[2.4rem] m-0 min-[761px]:my-2.5">
                  {tier.name}
                </h3>
                <strong className="text-purple text-[1.05rem] min-[761px]:text-[1.25rem]">
                  {tier.discount}
                </strong>
                <p className="col-start-2 col-end-[-1] m-0 min-[761px]:mt-[5px]">
                  {tier.price}
                </p>
                <button
                  type="button"
                  onClick={() => openBooking(tier.enquiryName)}
                  className="text-link col-start-2 col-end-[-1] text-left min-[761px]:text-center mt-2.5 min-[761px]:mt-[18px] inline-block"
                >
                  Enquire about {tier.name}
                </button>
              </article>
            ))}
          </div>

          <p className="text-[1rem] text-purple-muted leading-[1.65] max-w-[600px] mx-auto">
            Membership discounts can be combined with special offers on eligible non-makeup services. Ask us about current offers when booking.
          </p>

          <Link to="/memberships/" className="btn-ghost mt-7">
            Compare plans &amp; savings
          </Link>
        </div>
      </section>

      {/* Style inspiration highlights */}
      <section
        data-tour="gallery"
        className="salon-wrap text-center pt-[66px] pb-11 min-[761px]:pb-[78px]"
      >
        <Ornament />
        <h2 className="reveal text-[2.85rem] min-[761px]:text-[clamp(3rem,4.55vw,5.4rem)] mt-1 mb-[22px] min-[761px]:mt-[7px] min-[761px]:mb-8">
          Style <em className="text-purple-em italic">inspiration</em>
        </h2>

        <div className="grid grid-cols-2 min-[761px]:grid-cols-3 gap-3 min-[761px]:gap-[15px] min-[1081px]:gap-6">
          {HIGHLIGHT_PHOTOS.map((photo, index) => (
            <GalleryCard
              key={photo.id}
              photo={photo}
              onOpen={() => openLightbox(HIGHLIGHT_IDS, index)}
              className={index === 0 ? 'max-[760px]:col-span-full' : ''}
              imageClassName={
                index === 0
                  ? 'max-[760px]:aspect-[1.45] max-[760px]:object-[center_37%] aspect-[1/1.08] object-[64%_center]'
                  : 'aspect-[4/5] min-[761px]:aspect-[1/1.08] object-[64%_center]'
              }
            />
          ))}
        </div>

        <Link to="/gallery/" className="btn-ghost mt-[35px]">
          Explore the gallery
        </Link>
      </section>
    </>
  );
}
