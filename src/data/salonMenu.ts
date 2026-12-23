export interface ServiceItem {
  name: string;
  label: string;
  category: string;
  discountEligible: boolean;
  price: number | null;
  high: number | null;
  note: string;
  rate: string;
  keywords: string;
}

export interface ServiceGroup {
  title: string;
  image: string;
  items: ServiceItem[];
}

type RawRow = readonly [label: string, price: number | null, high?: number | null, note?: string];
type RawCategory = readonly [title: string, image: string, rows: readonly RawRow[]];

const RAW_CATEGORIES: readonly RawCategory[] = [
  [
    'Makeup',
    'bride',
    [
      ['Mild Makeup', 2500],
      ['Kvylon Makeup', 6500],
      ['M.A.C Makeup', 9500],
      ['HD Makeup', 17000],
      ['Airbrush Makeup', 22000],
      ['Bridal Makeup', null],
      ['Engagement Makeup', null],
      ['Party Makeup', null],
    ],
  ],
  [
    'Hair',
    'hair',
    [
      ['Hair Styling', 1200, null, 'Hairdo'],
      ['Hair Extension', 600, null, 'Add-on to hair styling'],
      ['Haircut', null],
      ['Hair Treatment', null],
    ],
  ],
  [
    'Facials',
    'skin',
    [
      ['Normal Facial', 850],
      ['Gold Facial', 1000],
      ['Wine Facial', 1200, null, 'Add-on mask price on enquiry'],
      ['Insta Glow Facial', 1500],
      ['Insta Brightening Facial', 1800],
      ['Radicut Facial', 2200],
      ['Skin Lighting Facial', 2500],
      ['Hydra Facial', 3500],
      ['Spa Hydra Facial', 5000],
      ['Clean-up', null],
    ],
  ],
  [
    'Threading',
    'threading',
    [
      ['Eyebrows', 60],
      ['Upper Lip', 50],
      ['Forehead', 50],
      ['Chin', 50],
      ['Full Face', 250],
    ],
  ],
  [
    'Waxing',
    'waxing',
    [
      ['Eyebrows', 80],
      ['Upper Lip', 80],
      ['Forehead', 80],
      ['Chin', 80],
      ['Chin Extra', 50],
      ['Full Face', 350],
      ['Full Arms', 450],
      ['Full Legs', 950],
      ['Half Legs', 475],
      ['Bikini Wax', 1800],
      ['Full Body Wax', 2500],
    ],
  ],
  [
    'Bleach',
    'bleach',
    [
      ['Face & Neck', 300],
      ['Back Neck', 350],
      ['D-Tan Face & Neck', 300],
      ['Full Hands', 450],
      ['Half Hands', 225],
      ['Full Legs', 800],
      ['Half Legs', 400],
      ['Feet', 300],
      ['Underarms', 250],
      ['Full Body Bleach', 2500],
    ],
  ],
  [
    'Pedicure',
    'pedicure',
    [
      ['Normal Pedicure', 650],
      ['Paraffin Pedicure', 750],
      ['Hydra Pedicure', 1200, 1500],
      ['Spa Pedicure', 1800],
    ],
  ],
  [
    'Manicure',
    'nails',
    [
      ['Normal Manicure', 550],
      ['Paraffin Manicure', 650],
      ['Hydra Manicure', 1200, 1500],
      ['Spa Manicure', 1750],
    ],
  ],
  [
    'Saree',
    'drape',
    [
      ['Saree Pre-pleating', 700],
      ['Saree Draping', 700],
    ],
  ],
  [
    'Nail Art & Mehendi',
    'mehendi',
    [
      ['Nail Art', null],
      ['Mehendi', null],
    ],
  ],
];

import { MEMBERSHIP_PLAN_ORDER, MEMBERSHIP_PLANS } from '../config/membership';

export const MEMBERSHIP_ENQUIRIES = [
  'Silver membership',
  'Gold membership',
  'Platinum membership',
] as const;

export interface MembershipTier {
  name: 'Silver' | 'Gold' | 'Platinum';
  discount: string;
  price: string;
  badgeClass: string;
  enquiryName: string;
}

export const MEMBERSHIP_TIERS: readonly MembershipTier[] = MEMBERSHIP_PLAN_ORDER.map((planId) => {
  const cfg = MEMBERSHIP_PLANS[planId];
  return {
    name: cfg.id,
    discount: `${cfg.discountPercent}% off`,
    price: `₹${cfg.price.toLocaleString('en-IN')} per year`,
    badgeClass: cfg.badgeClass,
    enquiryName: cfg.enquiryName,
  };
});

export const formatRupee = (n: number): string => '₹' + n.toLocaleString('en-IN');

export const normalizeQuery = (s: string): string =>
  s.toLowerCase().replace(/[^a-z0-9]/g, '');

const PREFIXED_CATEGORIES = new Set(['Threading', 'Waxing', 'Bleach']);
const DISCOUNT_EXCLUDED_CATEGORIES = new Set(['Makeup']);

export const serviceGroups: ServiceGroup[] = RAW_CATEGORIES.map(([title, image, rows]) => ({
  title,
  image,
  items: rows.map(([label, price, high = null, note = '']) => {
    const name = PREFIXED_CATEGORIES.has(title) ? `${title} · ${label}` : label;
    const discountEligible = !DISCOUNT_EXCLUDED_CATEGORIES.has(title);
    const rate =
      price == null
        ? 'Enquire for price'
        : formatRupee(price) + (high ? `–${formatRupee(high)}` : '');
    const keywords = normalizeQuery(
      [title, label, note, name === 'Kvylon Makeup' ? 'Kryolan' : ''].join(' '),
    );
    return { name, label, category: title, discountEligible, price, high, note, rate, keywords };
  }),
}));

export const serviceEntries: ServiceItem[] = serviceGroups.flatMap((g) => g.items);

export const serviceByName = new Map<string, ServiceItem>(
  serviceEntries.map((item) => [item.name, item]),
);

export function isDiscountEligibleService(name: string): boolean {
  const item = serviceByName.get(name);
  if (!item) return true;
  return item.discountEligible;
}

export function estimateServices(names: Iterable<string>): string {
  let low = 0;
  let high = 0;
  let quotes = 0;
  for (const name of names) {
    const item = serviceByName.get(name);
    if (!item) continue;
    if (item.price == null) {
      quotes += 1;
      continue;
    }
    low += item.price;
    high += item.high ?? item.price;
  }
  if (!low) return quotes ? 'Price on enquiry' : '';
  return (
    formatRupee(low) +
    (high > low ? `–${formatRupee(high)}` : '') +
    (quotes ? ' + quote' : '')
  );
}
