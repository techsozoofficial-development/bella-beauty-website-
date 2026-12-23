import { useMemo, useState } from 'react';
import { GalleryCard } from '../components/GalleryCard';
import { HeartIcon, HeroSparkles, HeroWave } from '../components/Icons';
import { Ornament } from '../components/Ornament';
import { useSalon } from '../context/SalonContext';
import {
  GALLERY_FILTERS,
  GALLERY_PHOTOS,
  SALON_INSTAGRAM_HANDLE,
  SALON_INSTAGRAM_URL,
  type GalleryFilter,
} from '../data/gallery';
import { useReveal } from '../hooks/useReveal';

type GridViewMode = 'editorial' | 'grid';

export function GalleryPage() {
  const { favorites, openLightbox, openBooking } = useSalon();
  const [activeFilter, setActiveFilter] = useState<GalleryFilter>('All');
  const [viewMode, setViewMode] = useState<GridViewMode>('editorial');

  const counts = useMemo(() => {
    const map: Record<GalleryFilter, number> = {
      All: GALLERY_PHOTOS.length,
      Bridal: 0,
      Makeup: 0,
      Hair: 0,
      Skin: 0,
      Nails: 0,
      Favourites: favorites.size,
    };
    for (const photo of GALLERY_PHOTOS) {
      map[photo.category] += 1;
    }
    return map;
  }, [favorites]);

  const visiblePhotos = useMemo(() => {
    return GALLERY_PHOTOS.filter((photo) => {
      if (activeFilter === 'All') return true;
      if (activeFilter === 'Favourites') return favorites.has(photo.id);
      return photo.category === activeFilter;
    });
  }, [activeFilter, favorites]);

  const visibleIds = useMemo(() => visiblePhotos.map((p) => p.id), [visiblePhotos]);

  useReveal([activeFilter, viewMode, visibleIds.length]);

  const isEditorialAll = viewMode === 'editorial' && activeFilter === 'All';

  return (
    <>
      {/* Animated Gallery Hero */}
      <section className="intro-bg relative isolate overflow-hidden text-center -mt-[80px] min-[761px]:-mt-[96px] pt-[104px] min-[761px]:pt-[134px] pb-[68px] min-[761px]:pb-[96px]">
        <div
          aria-hidden="true"
          className="anim-hero-orb-a pointer-events-none absolute -left-20 top-[14%] w-[260px] h-[260px] min-[761px]:w-[380px] min-[761px]:h-[380px] rounded-full bg-[#e9c8f4]/40 blur-3xl z-[-1]"
        />
        <div
          aria-hidden="true"
          className="anim-hero-orb-b pointer-events-none absolute -right-16 top-[22%] w-[240px] h-[240px] min-[761px]:w-[340px] min-[761px]:h-[340px] rounded-full bg-[#efd6a8]/35 blur-3xl z-[-1]"
        />

        {/* Subtle decorative framing photo accents on wide screens */}
        <div
          aria-hidden="true"
          style={{ animationDelay: '0.35s' }}
          className="anim-rise hidden min-[1140px]:block pointer-events-none absolute left-[4.5%] top-[146px] w-[142px] aspect-[3/4] rounded-t-full rounded-b-[18px] overflow-hidden border border-white/80 shadow-[0_18px_40px_-14px_rgba(54,24,63,0.2)] -rotate-6 z-[-1]"
        >
          <img
            src="/party.webp"
            alt=""
            className="anim-portrait w-full h-full object-cover object-center"
          />
        </div>
        <div
          aria-hidden="true"
          style={{ animationDelay: '0.48s' }}
          className="anim-rise hidden min-[1140px]:block pointer-events-none absolute right-[4.5%] top-[156px] w-[142px] aspect-[3/4] rounded-t-full rounded-b-[18px] overflow-hidden border border-white/80 shadow-[0_18px_40px_-14px_rgba(54,24,63,0.2)] rotate-6 z-[-1]"
        >
          <img
            src="/drape.webp"
            alt=""
            className="anim-portrait w-full h-full object-cover object-center"
          />
        </div>

        <div className="salon-wrap max-w-[780px] relative flex flex-col items-center">
          <Ornament />

          <div
            style={{ animationDelay: '0.08s' }}
            className="anim-rise mt-3.5 inline-flex items-center gap-2.5 text-[0.73rem] min-[761px]:text-[0.8rem] uppercase tracking-[0.2em] text-purple-kicker font-bold leading-none"
          >
            <span>Lookbook</span>
            <span aria-hidden="true" className="w-1 h-1 rounded-full bg-gold" />
            <span>{GALLERY_PHOTOS.length} Curated Looks</span>
            {favorites.size > 0 && (
              <>
                <span aria-hidden="true" className="w-1 h-1 rounded-full bg-gold" />
                <span>{favorites.size} Saved</span>
              </>
            )}
          </div>

          <h1 className="relative inline-block mt-4 mb-5 text-[clamp(3rem,10.5vw,5.4rem)] leading-[0.95] tracking-[-0.04em] text-heading">
            <span className="block overflow-hidden pb-[0.06em] -mb-[0.06em]">
              <span style={{ animationDelay: '0.14s' }} className="anim-hero-line block">
                Style
              </span>
            </span>
            <span className="block overflow-hidden pb-[0.14em] -mb-[0.14em] pr-[0.08em]">
              <em
                style={{ animationDelay: '0.28s' }}
                className="anim-hero-line anim-hero-shimmer inline-block text-purple-em italic pr-[0.04em]"
              >
                inspiration.
              </em>
            </span>
            <HeroSparkles className="anim-twinkle absolute w-[0.38em] -right-[0.32em] top-[0.92em] text-gold pointer-events-none" />
          </h1>

          <p
            style={{ animationDelay: '0.4s' }}
            className="anim-rise max-w-[54ch] text-[0.98rem] min-[761px]:text-[1.08rem] text-purple-muted leading-[1.68] text-balance"
          >
            Explore bridal makeup, floral hairstyles, facials, mehendi and nail art. Open any look for details, tap the heart to save your favourites, or enquire directly on WhatsApp.
          </p>
        </div>

        <HeroWave className="absolute right-0 -bottom-px w-full h-[38px] min-[761px]:h-[clamp(46px,4.5vw,72px)] pointer-events-none" />
      </section>

      {/* Filter Toolbar & Gallery Grid */}
      <section className="salon-wrap max-w-[1220px] pt-7 min-[761px]:pt-10 pb-12 min-[761px]:pb-16">
        <div className="flex flex-col min-[901px]:flex-row items-center justify-between gap-4 mb-7 min-[761px]:mb-9 rounded-3xl min-[901px]:rounded-full bg-white/85 backdrop-blur-md border border-[#ecdfef] p-2.5 min-[901px]:pl-3 min-[901px]:pr-3 shadow-[0_10px_30px_-18px_rgba(54,24,63,0.16)]">
          <div
            role="group"
            aria-label="Filter gallery by category"
            className="flex flex-wrap justify-center min-[901px]:justify-start gap-1.5"
          >
            {GALLERY_FILTERS.map((filter) => {
              const pressed = activeFilter === filter;
              const isFavFilter = filter === 'Favourites';
              return (
                <button
                  key={filter}
                  type="button"
                  aria-pressed={pressed}
                  onClick={() => setActiveFilter(filter)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 min-[761px]:px-4 py-2 text-[0.86rem] min-[761px]:text-[0.9rem] transition-all duration-200 ${
                    pressed
                      ? 'bg-purple text-white shadow-[0_6px_16px_-6px_rgba(105,5,140,0.45)]'
                      : 'text-[#49324e] hover:bg-[#f6eef9] hover:text-purple'
                  }`}
                >
                  {isFavFilter && (
                    <HeartIcon
                      filled={pressed || favorites.size > 0}
                      className={`w-3.5 h-3.5 ${pressed ? 'text-[#f6dfa8]' : 'text-purple'}`}
                    />
                  )}
                  <span>{filter}</span>
                  <span
                    className={`text-[0.72rem] tabular-nums rounded-full px-1.5 py-px ${
                      pressed ? 'bg-white/20 text-white' : 'bg-[#f4e8f8] text-purple-soft'
                    }`}
                  >
                    {counts[filter]}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Layout mode switch on tablet/desktop */}
          <div
            role="group"
            aria-label="Gallery layout"
            className="hidden min-[761px]:inline-flex items-center gap-1 rounded-full bg-[#f6eef9] p-1 border border-[#e7d8ee] shrink-0"
          >
            <button
              type="button"
              aria-pressed={viewMode === 'editorial'}
              onClick={() => setViewMode('editorial')}
              className={`rounded-full px-3 py-1.5 text-[0.82rem] transition-all ${
                viewMode === 'editorial'
                  ? 'bg-white text-purple font-medium shadow-sm'
                  : 'text-purple-soft hover:text-purple'
              }`}
            >
              Editorial
            </button>
            <button
              type="button"
              aria-pressed={viewMode === 'grid'}
              onClick={() => setViewMode('grid')}
              className={`rounded-full px-3 py-1.5 text-[0.82rem] transition-all ${
                viewMode === 'grid'
                  ? 'bg-white text-purple font-medium shadow-sm'
                  : 'text-purple-soft hover:text-purple'
              }`}
            >
              Grid
            </button>
          </div>
        </div>

        {/* Status line */}
        <p role="status" className="text-[0.88rem] text-purple-soft mb-5 text-center min-[901px]:text-left px-1">
          {visiblePhotos.length > 0
            ? `Showing ${visiblePhotos.length} ${visiblePhotos.length === 1 ? 'look' : 'looks'}${
                activeFilter === 'All' ? '' : ` in ${activeFilter}`
              } · Click a look to open the lightbox`
            : ''}
        </p>

        {/* Gallery Grid */}
        {visiblePhotos.length > 0 ? (
          <div
            className={`grid grid-cols-2 min-[761px]:grid-cols-3 gap-3.5 min-[761px]:gap-5 min-[1081px]:gap-6 ${
              isEditorialAll ? 'min-[761px]:auto-rows-[280px] min-[1081px]:auto-rows-[320px]' : ''
            }`}
          >
            {visiblePhotos.map((photo, index) => {
              // Featured editorial spanning on desktop when viewing "All"
              const spanClass = isEditorialAll
                ? index === 4
                  ? 'min-[761px]:col-span-2 min-[761px]:row-span-2'
                  : index === 0
                    ? 'max-[760px]:col-span-full min-[761px]:row-span-2'
                    : ''
                : '';

              const imgClass = isEditorialAll
                ? index === 0
                  ? 'max-[760px]:aspect-[1.45] max-[760px]:object-[center_35%] object-[60%_20%]'
                  : index === 4
                    ? 'object-[58%_18%]'
                    : 'object-[64%_25%]'
                : 'aspect-[4/5] min-[761px]:aspect-[1/1.08] object-[64%_25%]';

              return (
                <GalleryCard
                  key={`${activeFilter}-${viewMode}-${photo.id}`}
                  photo={photo}
                  onOpen={() => openLightbox(visibleIds, index)}
                  className={spanClass}
                  imageClassName={imgClass}
                  animationDelay={`${Math.min(index, 7) * 55}ms`}
                  showMeta
                />
              );
            })}
          </div>
        ) : (
          <div className="anim-panel rounded-[26px] border border-dashed border-[#d9c3df] bg-[#fcf8fd] px-6 py-16 text-center">
            <span className="w-14 h-14 mx-auto rounded-full bg-[#f4e6f8] text-purple grid place-items-center mb-4">
              <HeartIcon className="w-6 h-6" />
            </span>
            <h2 className="text-[2rem] text-heading mb-2">No favourites saved yet</h2>
            <p className="text-purple-muted max-w-[44ch] mx-auto mb-6">
              Tap the heart icon on any look to save it here on this device and compare styles before booking.
            </p>
            <button
              type="button"
              onClick={() => setActiveFilter('All')}
              className="btn-primary min-h-[48px] px-6"
            >
              Browse all looks
            </button>
          </div>
        )}
      </section>

      {/* Instagram & Reference CTA Banner */}
      <section className="salon-wrap max-w-[1220px] pb-14 min-[761px]:pb-20">
        <div className="reveal relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#3c0750] via-[#5d0f77] to-[#340645] text-white px-6 py-11 min-[761px]:px-14 min-[761px]:py-12 flex flex-col min-[901px]:flex-row items-center justify-between gap-6 text-center min-[901px]:text-left shadow-[0_24px_56px_-18px_rgba(54,24,63,0.42)]">
          <div>
            <p className="text-[0.76rem] uppercase tracking-[0.2em] text-[#f2d69b] font-bold">
              Share your vision
            </p>
            <h2 className="text-[2.2rem] min-[761px]:text-[clamp(2.4rem,3.6vw,3.4rem)] leading-[1.04] mt-1.5">
              Have a reference <em className="text-[#f5dfa9] italic">look in mind?</em>
            </h2>
            <p className="mt-3 text-white/85 max-w-[50ch] text-[0.96rem] min-[761px]:text-[1.02rem] leading-[1.6]">
              Send your favourite inspiration photos directly on WhatsApp or see more recent bridal and occasion work on Instagram.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => openBooking()}
              className="btn-primary hero-cta-sheen !bg-none !bg-paper !text-purple-deep hover:!bg-white min-h-[48px] px-6 font-medium"
            >
              Book a look
            </button>
            <a
              href={SALON_INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost !text-white !border-white/40 hover:!bg-white/10 min-h-[48px] px-6"
            >
              {SALON_INSTAGRAM_HANDLE}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}

