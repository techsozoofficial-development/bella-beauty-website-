import { useEffect, useRef } from 'react';
import { useSalon } from '../context/SalonContext';
import { GALLERY_PHOTOS } from '../data/gallery';
import { Modal } from './Modal';

export function LightboxModal() {
  const { activeModal, closeModal, shiftLightbox, openBooking } = useSalon();
  const touchStartX = useRef<number | null>(null);

  const isOpen = activeModal?.kind === 'lightbox';
  const state = isOpen ? activeModal.state : null;
  const photo = state ? GALLERY_PHOTOS[state.photoIds[state.activeIndex]] : undefined;
  const count = state?.photoIds.length ?? 0;

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') shiftLightbox(1);
      if (e.key === 'ArrowLeft') shiftLightbox(-1);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, shiftLightbox]);

  return (
    <Modal
      open={Boolean(isOpen && photo)}
      onClose={closeModal}
      labelledBy="lightboxModalTitle"
      className="w-[min(525px,92vw)]"
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current == null) return;
        const delta = e.changedTouches[0].clientX - touchStartX.current;
        touchStartX.current = null;
        if (Math.abs(delta) > 65) shiftLightbox(delta < 0 ? 1 : -1);
      }}
    >
      {photo && state && (
        <>
          <img
            src={`/${photo.image}.webp`}
            alt={photo.title}
            className="w-full max-h-[48dvh] object-contain bg-[#fbf1fb] block"
          />
          <div className="p-[26px_22px] min-[761px]:p-8">
            <h2
              id="lightboxModalTitle"
              className="text-[2rem] min-[381px]:text-[2.15rem] mr-4 mb-3.5"
            >
              {photo.title}
            </h2>
            <p className="text-[#645368]">Style inspiration · {photo.category}</p>
            <button
              type="button"
              onClick={() => openBooking(photo.service)}
              className="btn-primary w-full mt-[22px] whitespace-normal text-center"
            >
              Enquire about {photo.service}
            </button>
            {count > 1 && (
              <div className="flex justify-between items-center mt-5">
                <button
                  type="button"
                  onClick={() => shiftLightbox(-1)}
                  className="text-link"
                >
                  Previous
                </button>
                <span className="text-sm text-[#645368]">
                  {state.activeIndex + 1} / {count}
                </span>
                <button
                  type="button"
                  onClick={() => shiftLightbox(1)}
                  className="text-link"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </Modal>
  );
}
