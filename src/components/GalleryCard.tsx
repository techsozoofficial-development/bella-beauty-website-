import { useSalon } from '../context/SalonContext';
import type { GalleryPhoto } from '../data/gallery';
import { HeartIcon } from './Icons';

interface GalleryCardProps {
  photo: GalleryPhoto;
  onOpen: () => void;
  className?: string;
  imageClassName?: string;
  animationDelay?: string;
  showMeta?: boolean;
}

export function GalleryCard({
  photo,
  onOpen,
  className = '',
  imageClassName = 'aspect-[4/5] min-[761px]:aspect-[1/1.08] object-[64%_center]',
  animationDelay,
  showMeta = false,
}: GalleryCardProps) {
  const { favorites, toggleFavorite } = useSalon();
  const isFav = favorites.has(photo.id);

  return (
    <div
      style={animationDelay ? { animationDelay } : undefined}
      className={`${animationDelay ? 'anim-rise' : 'reveal'} group relative min-w-0 ${className}`}
    >
      <button
        type="button"
        onClick={onOpen}
        className="reveal-photo-inner relative block w-full h-full overflow-hidden rounded-[18px] min-[761px]:rounded-[22px] bg-[#f5e7ef] text-left shadow-[0_10px_28px_-16px_rgba(54,24,63,0.18)] transition-all duration-500 ease-out group-hover:-translate-y-1 group-hover:shadow-[0_24px_48px_-18px_rgba(54,24,63,0.34)]"
      >
        <img
          loading="lazy"
          src={`/${photo.image}.webp`}
          alt={photo.title}
          className={`block w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.07] ${imageClassName}`}
        />

        {/* Soft top-left category pill */}
        {showMeta && (
          <span className="absolute top-2.5 left-2.5 min-[761px]:top-3.5 min-[761px]:left-3.5 rounded-full bg-paper/85 backdrop-blur-md border border-white/60 px-2.5 py-1 text-[0.68rem] min-[761px]:text-[0.72rem] uppercase tracking-[0.14em] font-semibold text-purple-dark shadow-sm transition-transform duration-300 group-hover:scale-105">
            {photo.category}
          </span>
        )}

        {/* Bottom editorial gradient caption */}
        <span className="absolute inset-x-0 bottom-0 pt-[54px] min-[761px]:pt-[96px] px-3 min-[761px]:px-[22px] pb-3.5 min-[761px]:pb-5 bg-gradient-to-t from-[#1f0624de] via-[#1f06247a] to-transparent flex flex-col justify-end">
          <span className="text-white font-display text-[1.32rem] min-[761px]:text-[1.75rem] min-[1024px]:text-[1.95rem] leading-[1.04] tracking-[-0.02em] transition-transform duration-400 group-hover:-translate-y-0.5">
            {photo.title}
          </span>

          {showMeta && (
            <span className="mt-1.5 flex items-center justify-between gap-2 text-[0.76rem] min-[761px]:text-[0.84rem] text-[#f4dff9]/90">
              <span className="truncate">{photo.service}</span>
              <span
                aria-hidden="true"
                className="hidden min-[640px]:inline-flex items-center gap-1 text-[#f4d79d] font-medium shrink-0 opacity-0 -translate-x-1.5 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-0"
              >
                View <span>→</span>
              </span>
            </span>
          )}
        </span>
      </button>

      {/* Heart favourite toggle */}
      <button
        type="button"
        aria-label={`Favourite ${photo.title}`}
        aria-pressed={isFav}
        onClick={() => toggleFavorite(photo.id)}
        className={`heart-btn absolute top-2.5 right-2.5 min-[761px]:top-3.5 min-[761px]:right-3.5 w-[34px] h-[34px] min-[761px]:w-10 min-[761px]:h-10 grid place-items-center rounded-full backdrop-blur-md border transition-all duration-200 active:scale-90 shadow-sm ${
          isFav
            ? 'bg-purple text-white border-purple'
            : 'bg-paper/90 text-purple border-white/70 hover:bg-white hover:scale-105'
        }`}
      >
        <HeartIcon
          filled={isFav}
          className="w-[16px] h-[16px] min-[761px]:w-[18px] min-[761px]:h-[18px]"
        />
      </button>
    </div>
  );
}
