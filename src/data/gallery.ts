export interface FeaturedService {
  title: string;
  image: string;
  description: string;
  bookingService: string;
}

export const FEATURED_SERVICES: readonly FeaturedService[] = [
  {
    title: 'Bridal Makeup',
    image: 'bride',
    description:
      'Plan your ceremony look with makeup, a hairstyle and saree draping. Share outfit colours and the time you need to be ready.',
    bookingService: 'Bridal Makeup',
  },
  {
    title: 'Hair Styling',
    image: 'hair',
    description:
      'From a new cut to soft waves or a flowered updo, choose a style for the occasion. Bring a reference photo to discuss the finish.',
    bookingService: 'Hair Styling',
  },
  {
    title: 'Skin Care',
    image: 'skin',
    description:
      'Choose from facials, clean-ups and threading. Tell the salon about any sensitivities before deciding on a treatment.',
    bookingService: 'Normal Facial',
  },
  {
    title: 'Nail Care',
    image: 'nails',
    description:
      'Pair a manicure or pedicure with your favourite polish or nail art. Share a design to check availability.',
    bookingService: 'Normal Manicure',
  },
];

export type GalleryCategory = 'Bridal' | 'Makeup' | 'Hair' | 'Skin' | 'Nails';
export type GalleryFilter = 'All' | GalleryCategory | 'Favourites';

export interface GalleryPhoto {
  id: number;
  image: string;
  title: string;
  category: GalleryCategory;
  service: string;
}

export const GALLERY_FILTERS: readonly GalleryFilter[] = [
  'All',
  'Bridal',
  'Makeup',
  'Hair',
  'Skin',
  'Nails',
  'Favourites',
];

export const GALLERY_PHOTOS: readonly GalleryPhoto[] = [
  {
    id: 0,
    image: 'party',
    title: 'Rose-toned evening look',
    category: 'Makeup',
    service: 'Party Makeup',
  },
  {
    id: 1,
    image: 'hair',
    title: 'Soft waves with flowers',
    category: 'Hair',
    service: 'Hair Styling',
  },
  {
    id: 2,
    image: 'mehendi',
    title: 'Mehendi and jasmine',
    category: 'Bridal',
    service: 'Mehendi',
  },
  {
    id: 3,
    image: 'skin',
    title: 'A facial treatment',
    category: 'Skin',
    service: 'Normal Facial',
  },
  {
    id: 4,
    image: 'bride',
    title: 'Lilac silk and temple gold',
    category: 'Bridal',
    service: 'Bridal Makeup',
  },
  {
    id: 5,
    image: 'nails',
    title: 'Blush nails with gold tips',
    category: 'Nails',
    service: 'Nail Art',
  },
  {
    id: 6,
    image: 'drape',
    title: 'Silk saree pleats',
    category: 'Bridal',
    service: 'Saree Draping',
  },
  {
    id: 7,
    image: 'studio',
    title: 'Soft bridal blush',
    category: 'Makeup',
    service: 'HD Makeup',
  },
];

export const SALON_PHONE = '+91 80563 17112';
export const SALON_PHONE_HREF = 'tel:+918056317112';
export const SALON_WHATSAPP_NUMBER = '918056317112';
export const SALON_WHATSAPP_URL = `https://wa.me/${SALON_WHATSAPP_NUMBER}`;
export const SALON_INSTAGRAM_HANDLE = '@sudha_bella_beauty';
export const SALON_INSTAGRAM_URL = 'https://www.instagram.com/sudha_bella_beauty/';
export const SALON_GOOGLE_REVIEW_URL = 'https://g.page/r/CU6kfqWcKEXSEBM/review';
export const SALON_ADDRESS =
  'VM4Q+8VR, Ranga Nagar, Srirangam, Tiruchirappalli, Tamil Nadu 620006';
export const SALON_MAPS_URL =
  'https://www.google.com/maps/search/?api=1&query=VM4Q%2B8VR%2C+Ranga+Nagar%2C+Tiruchirappalli%2C+Tamil+Nadu';
export const SALON_MAPS_COORDS = '10.8558625,78.6896406';
export const SALON_MAPS_EMBED_URL = `https://maps.google.com/maps?q=${SALON_MAPS_COORDS}&z=17&output=embed`;
export const SALON_DIRECTIONS_URL = `https://www.google.com/maps/dir/?api=1&destination=${SALON_MAPS_COORDS}`;
