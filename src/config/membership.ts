export type MembershipPlanId = 'Silver' | 'Gold' | 'Platinum';
export type PlanName = 'None' | MembershipPlanId;

export type MembershipStatus = 'Upcoming' | 'Active' | 'Expiring Soon' | 'Expired';

export interface MembershipPlanConfig {
  id: MembershipPlanId;
  code: 'SIL' | 'GOL' | 'PLA';
  label: string;
  price: number;
  discountPercent: number;
  validityMonths: 12;
  badgeClass: string;
  enquiryName: string;
  templateVersion: string;
  templateImage: string;
}

/**
 * Single shared source of truth for the website, Salon Desk, billing system,
 * and dynamic digital membership cards.
 */
export const MEMBERSHIP_PLANS: Record<MembershipPlanId, MembershipPlanConfig> = {
  Silver: {
    id: 'Silver',
    code: 'SIL',
    label: 'Silver',
    price: 1999,
    discountPercent: 10,
    validityMonths: 12,
    badgeClass: 'tier-badge-silver',
    enquiryName: 'Silver membership',
    templateVersion: 'v1.0',
    templateImage: '/cards/silver-template.jpg',
  },
  Gold: {
    id: 'Gold',
    code: 'GOL',
    label: 'Gold',
    price: 3999,
    discountPercent: 15,
    validityMonths: 12,
    badgeClass: 'tier-badge-gold',
    enquiryName: 'Gold membership',
    templateVersion: 'v1.0',
    templateImage: '/cards/gold-template.jpg',
  },
  Platinum: {
    id: 'Platinum',
    code: 'PLA',
    label: 'Platinum',
    price: 5999,
    discountPercent: 20,
    validityMonths: 12,
    badgeClass: 'tier-badge-platinum',
    enquiryName: 'Platinum membership',
    templateVersion: 'v1.0',
    templateImage: '/cards/platinum-template.jpg',
  },
};

export const MEMBERSHIP_PLAN_ORDER: readonly MembershipPlanId[] = [
  'Silver',
  'Gold',
  'Platinum',
];

export const PLAN_DISCOUNTS: Record<PlanName, number> = {
  None: 0,
  Silver: MEMBERSHIP_PLANS.Silver.discountPercent,
  Gold: MEMBERSHIP_PLANS.Gold.discountPercent,
  Platinum: MEMBERSHIP_PLANS.Platinum.discountPercent,
};

export const PLAN_NAMES: readonly PlanName[] = ['None', ...MEMBERSHIP_PLAN_ORDER];

export const EXPIRING_SOON_DAYS = 30;
export const CARD_TEMPLATE_VERSION = 'v1.0';
export const CARD_EXPORT_WIDTH = 1536;
export const CARD_EXPORT_HEIGHT = 1024;

export interface MembershipRecord {
  membershipId: string;
  customerId: number;
  customerName: string;
  membershipPlan: MembershipPlanId;
  membershipPrice: number;
  discountPercentage: number;
  joiningDate: string; // YYYY-MM-DD (IST)
  expiryDate: string; // YYYY-MM-DD (IST, inclusive last valid date)
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
  cardGeneratedAt: string | null; // ISO string
  templateVersion: string;
}

export interface MembershipStatusInfo {
  status: MembershipStatus;
  remainingDays: number; // >= 0 when active/expiring soon; negative when expired; days until start when upcoming
  isDiscountEligible: boolean;
  label: string;
}

/**
 * Format a sequential membership ID per plan:
 * BB-SIL-0001, BB-GOL-0001, BB-PLA-0001, and naturally extends beyond 9999 (e.g. BB-GOL-10000).
 */
export function formatMembershipId(plan: MembershipPlanId, sequence: number): string {
  const safeSeq = Math.max(1, Math.floor(sequence));
  const padded = String(safeSeq).padStart(4, '0');
  return `BB-${MEMBERSHIP_PLANS[plan].code}-${padded}`;
}

export function isValidIsoDate(dateStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const [y, m, d] = dateStr.split('-').map(Number);
  if (m < 1 || m > 12 || d < 1 || d > 31) return false;
  const check = new Date(Date.UTC(y, m - 1, d));
  return (
    check.getUTCFullYear() === y &&
    check.getUTCMonth() === m - 1 &&
    check.getUTCDate() === d
  );
}

function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

/**
 * Exact 12-calendar-month validity in Asia/Kolkata calendar dates (YYYY-MM-DD).
 * Last valid date = day before next calendar anniversary:
 *   2026-12-23 -> 2027-12-22
 *   2027-01-01 -> 2027-12-31
 *   2027-03-15 -> 2028-03-14
 *   2028-02-29 -> 2029-02-28
 */
export function calculateExpiryDate(joiningDate: string): string {
  if (!isValidIsoDate(joiningDate)) return '';
  const [y, m, d] = joiningDate.split('-').map(Number);
  const nextYear = y + 1;

  // Handle Feb 29 anniversary in a non-leap year explicitly
  if (m === 2 && d === 29 && !isLeapYear(nextYear)) {
    return `${nextYear}-02-28`;
  }

  const anniversaryUtc = new Date(Date.UTC(nextYear, m - 1, d));
  anniversaryUtc.setUTCDate(anniversaryUtc.getUTCDate() - 1);
  return anniversaryUtc.toISOString().slice(0, 10);
}

/** Difference in whole calendar days: (toDate - fromDate) */
export function diffCalendarDays(fromDate: string, toDate: string): number {
  const [fy, fm, fd] = fromDate.split('-').map(Number);
  const [ty, tm, td] = toDate.split('-').map(Number);
  const fromUtc = Date.UTC(fy, fm - 1, fd);
  const toUtc = Date.UTC(ty, tm - 1, td);
  return Math.round((toUtc - fromUtc) / 86_400_000);
}

const MONTH_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

/** Strict DD MMM YYYY format (e.g. "23 Dec 2026", "01 Jan 2027") independent of browser locale */
export function formatCardDate(dateStr: string): string {
  if (!isValidIsoDate(dateStr)) return '—';
  const [y, m, d] = dateStr.split('-').map(Number);
  return `${String(d).padStart(2, '0')} ${MONTH_SHORT[m - 1]} ${y}`;
}

/**
 * Evaluate current membership status on a given IST calendar date (`today`).
 * Active through the entire `expiryDate`; expires at the start of the following day.
 */
export function getMembershipStatus(
  joiningDate: string,
  expiryDate: string,
  todayIST: string,
): MembershipStatusInfo {
  if (!isValidIsoDate(joiningDate) || !isValidIsoDate(expiryDate)) {
    return {
      status: 'Expired',
      remainingDays: 0,
      isDiscountEligible: false,
      label: 'Expired',
    };
  }

  if (todayIST < joiningDate) {
    const daysUntil = diffCalendarDays(todayIST, joiningDate);
    return {
      status: 'Upcoming',
      remainingDays: daysUntil,
      isDiscountEligible: false,
      label: `Upcoming · Starts in ${daysUntil} day${daysUntil === 1 ? '' : 's'}`,
    };
  }

  if (todayIST > expiryDate) {
    const daysAgo = diffCalendarDays(expiryDate, todayIST);
    return {
      status: 'Expired',
      remainingDays: -daysAgo,
      isDiscountEligible: false,
      label: `Expired ${daysAgo} day${daysAgo === 1 ? '' : 's'} ago`,
    };
  }

  // Inclusive remaining days (including today's final valid date = 1 day left or 0 days after today)
  const remainingDays = diffCalendarDays(todayIST, expiryDate) + 1;
  if (remainingDays <= EXPIRING_SOON_DAYS) {
    return {
      status: 'Expiring Soon',
      remainingDays,
      isDiscountEligible: true,
      label: `Expiring Soon · ${remainingDays} day${remainingDays === 1 ? '' : 's'} left`,
    };
  }

  return {
    status: 'Active',
    remainingDays,
    isDiscountEligible: true,
    label: `Active · ${remainingDays} days left`,
  };
}

export function getCardFileName(membershipId: string, ext: 'png' | 'pdf'): string {
  const safeId = membershipId.replace(/[^A-Za-z0-9_-]/g, '');
  return `BellaBeauty_${safeId}.${ext}`;
}

/**
 * Personalized WhatsApp welcome message paired with the digital membership card.
 */
export function buildMembershipWhatsAppMessage(record: MembershipRecord): string {
  const plan = MEMBERSHIP_PLANS[record.membershipPlan];
  return [
    '✨ Welcome to Bella Beauty Salon ✨',
    '',
    `Dear ${record.customerName},`,
    '',
    `Thank you for joining our exclusive ${plan.label} Membership!`,
    '',
    'We are delighted to welcome you to the Bella Beauty family. 💜',
    '',
    '👑 Membership Details',
    '',
    `Membership ID – ${record.membershipId}`,
    `Membership Plan – ${plan.label}`,
    `Exclusive Discount – ${record.discountPercentage}%`,
    `Valid From – ${formatCardDate(record.joiningDate)}`,
    `Valid Until – ${formatCardDate(record.expiryDate)}`,
    '',
    `Enjoy ${record.discountPercentage}% off on all our eligible salon services (excludes makeup services) throughout your membership period.`,
    '',
    'Your digital membership card is attached. Please save it and show it during your salon visits.',
    '',
    'We look forward to making every visit beautiful!',
    '',
    'With love,',
    'Bella Beauty Salon',
    '📍 Srirangam, Trichy',
    '📞 +91 80563 17112',
    '',
    'Beauty, Beyond Ordinary.',
  ].join('\n');
}
