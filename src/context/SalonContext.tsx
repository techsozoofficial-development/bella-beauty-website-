import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { serviceByName } from '../data/salonMenu';

export interface BookingDraftValues {
  guest: string;
  phone: string;
  day: string;
  time: string;
  note: string;
}

export interface BookingModalState {
  selected: string[];
  values?: Partial<BookingDraftValues>;
}

export interface LightboxState {
  photoIds: number[];
  activeIndex: number;
}

export type ActiveModal =
  | { kind: 'service'; index: number }
  | { kind: 'booking'; state: BookingModalState }
  | { kind: 'lightbox'; state: LightboxState }
  | null;

interface SalonContextValue {
  chosen: Set<string>;
  toggleChosen: (serviceName: string) => void;
  clearChosen: () => void;
  replaceChosenFromBooking: (items: string[]) => void;

  favorites: Set<number>;
  toggleFavorite: (photoId: number) => void;

  activeModal: ActiveModal;
  openServiceDetail: (index: number) => void;
  openBooking: (initialItems?: string[] | string, values?: Partial<BookingDraftValues>) => void;
  openLightbox: (photoIds: number[], activeIndex: number) => void;
  shiftLightbox: (delta: number) => void;
  closeModal: () => void;

  tourOpen: boolean;
  startTour: () => void;
  closeTour: () => void;
}

const FAVORITES_STORAGE_KEY = 'bellaFavorites';

function readStoredFavorites(): Set<number> {
  try {
    const raw = localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return new Set(parsed.filter((v): v is number => typeof v === 'number'));
    }
  } catch {
    // Ignore storage read errors
  }
  return new Set();
}

const SalonContext = createContext<SalonContextValue | null>(null);

export function SalonProvider({ children }: { children: ReactNode }) {
  const [chosen, setChosen] = useState<Set<string>>(() => new Set());
  const [favorites, setFavorites] = useState<Set<number>>(() => readStoredFavorites());
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [tourOpen, setTourOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(Array.from(favorites)));
    } catch {
      // Ignore storage write errors
    }
  }, [favorites]);

  const toggleChosen = useCallback((serviceName: string) => {
    setChosen((prev) => {
      const next = new Set(prev);
      if (next.has(serviceName)) next.delete(serviceName);
      else next.add(serviceName);
      return next;
    });
  }, []);

  const clearChosen = useCallback(() => {
    setChosen(new Set());
  }, []);

  const replaceChosenFromBooking = useCallback((items: string[]) => {
    const next = new Set<string>();
    for (const item of items) {
      if (serviceByName.has(item)) next.add(item);
    }
    setChosen(next);
  }, []);

  const toggleFavorite = useCallback((photoId: number) => {
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(photoId)) next.delete(photoId);
      else next.add(photoId);
      return next;
    });
  }, []);

  const openServiceDetail = useCallback((index: number) => {
    setActiveModal({ kind: 'service', index });
  }, []);

  const openBooking = useCallback(
    (initialItems?: string[] | string, values?: Partial<BookingDraftValues>) => {
      let selected: string[];
      if (typeof initialItems === 'string' && initialItems.length > 0) {
        selected = [initialItems];
      } else if (Array.isArray(initialItems)) {
        selected = initialItems;
      } else {
        selected = Array.from(chosen);
      }
      setActiveModal({ kind: 'booking', state: { selected, values } });
    },
    [chosen],
  );

  const openLightbox = useCallback((photoIds: number[], activeIndex: number) => {
    setActiveModal({ kind: 'lightbox', state: { photoIds, activeIndex } });
  }, []);

  const shiftLightbox = useCallback((delta: number) => {
    setActiveModal((prev) => {
      if (!prev || prev.kind !== 'lightbox') return prev;
      const { photoIds, activeIndex } = prev.state;
      if (photoIds.length <= 1) return prev;
      const nextIndex = (activeIndex + delta + photoIds.length) % photoIds.length;
      return { kind: 'lightbox', state: { photoIds, activeIndex: nextIndex } };
    });
  }, []);

  const closeModal = useCallback(() => {
    setActiveModal(null);
  }, []);

  const startTour = useCallback(() => {
    setActiveModal(null);
    setTourOpen(true);
  }, []);

  const closeTour = useCallback(() => {
    setTourOpen(false);
    try {
      localStorage.setItem('bellaTourSeen', '1');
    } catch {
      // Ignore storage write errors
    }
  }, []);

  return (
    <SalonContext.Provider
      value={{
        chosen,
        toggleChosen,
        clearChosen,
        replaceChosenFromBooking,
        favorites,
        toggleFavorite,
        activeModal,
        openServiceDetail,
        openBooking,
        openLightbox,
        shiftLightbox,
        closeModal,
        tourOpen,
        startTour,
        closeTour,
      }}
    >
      {children}
    </SalonContext.Provider>
  );
}

export function useSalon(): SalonContextValue {
  const ctx = useContext(SalonContext);
  if (!ctx) {
    throw new Error('useSalon must be used inside <SalonProvider>');
  }
  return ctx;
}
