import { useSalon } from '../context/SalonContext';
import { FEATURED_SERVICES } from '../data/gallery';
import { Modal } from './Modal';

export function ServiceDetailModal() {
  const { activeModal, closeModal, openBooking } = useSalon();
  const isOpen = activeModal?.kind === 'service';
  const item = isOpen ? FEATURED_SERVICES[activeModal.index] : undefined;

  return (
    <Modal open={Boolean(isOpen && item)} onClose={closeModal} labelledBy="serviceModalTitle">
      {item && (
        <>
          <img
            src={`/${item.image}.webp`}
            alt=""
            className="w-full aspect-[1.45] object-cover object-[65%_28%] block"
          />
          <div className="p-[26px_22px] min-[761px]:p-8">
            <h2 id="serviceModalTitle" className="text-[2rem] min-[381px]:text-[2.5rem] mr-4 mb-3.5">
              {item.title}
            </h2>
            <p className="text-[#645368]">{item.description}</p>
            <button
              type="button"
              onClick={() => openBooking(item.bookingService)}
              className="btn-primary w-full mt-[22px]"
            >
              Choose services
            </button>
          </div>
        </>
      )}
    </Modal>
  );
}
