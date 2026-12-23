import {
  PLAN_DISCOUNTS,
  PLAN_NAMES,
  calculateExpiryDate,
  getMembershipStatus,
} from '../../config/membership';
import { isDiscountEligibleService } from '../../data/salonMenu';
import { roundCash } from '../../utils/format';
import type {
  Bill,
  BillItem,
  BillTotals,
  Customer,
  DiscountMethod,
  PaymentMethod,
} from './types';

export { PLAN_DISCOUNTS, PLAN_NAMES };

export const APPOINTMENT_STATUSES = [
  'Requested',
  'Confirmed',
  'Completed',
  'Cancelled',
] as const;

export const PAYMENT_METHODS: readonly PaymentMethod[] = ['Cash', 'UPI', 'Card'];

export function isPlanActive(c: Customer, today: string): boolean {
  if (c.plan === 'None') return false;
  return getMembershipStatus(c.start, calculateExpiryDate(c.start), today).isDiscountEligible;
}

export function formatMemberStatus(c: Customer, today: string): string {
  if (c.plan === 'None') return 'No plan';
  const info = getMembershipStatus(c.start, calculateExpiryDate(c.start), today);
  if (info.isDiscountEligible) {
    return info.status === 'Expiring Soon'
      ? `${c.plan} · ${PLAN_DISCOUNTS[c.plan]}% · Expiring soon`
      : `${c.plan} · ${PLAN_DISCOUNTS[c.plan]}%`;
  }
  return `${c.plan} · ${info.status}`;
}

export function getDiscountEligibleSubtotal(items: BillItem[]): number {
  return roundCash(
    items.reduce(
      (sum, row) => (isDiscountEligibleService(row.name) ? sum + row.price * row.qty : sum),
      0,
    ),
  );
}

export function calculateBill(
  items: BillItem[],
  rate: number,
  offer: number,
  method: DiscountMethod,
): BillTotals {
  const subtotal = roundCash(items.reduce((sum, row) => sum + row.price * row.qty, 0));
  const eligibleSubtotal = getDiscountEligibleSubtotal(items);
  const discount = roundCash((eligibleSubtotal * rate) / 100);
  const specialBase = method === 'Sequential' ? eligibleSubtotal - discount : eligibleSubtotal;
  const special = Math.min(
    roundCash((specialBase * offer) / 100),
    roundCash(eligibleSubtotal - discount),
  );
  return {
    subtotal,
    discount,
    special,
    total: roundCash(subtotal - discount - special),
  };
}

export function createBill(
  billCount: number,
  customerId: number,
  customer: Customer,
  items: BillItem[],
  offer: number,
  method: DiscountMethod,
  day: string,
  payment: PaymentMethod,
  today: string,
): Bill {
  const rate = isPlanActive(customer, today) ? PLAN_DISCOUNTS[customer.plan] : 0;
  return {
    number: `BB-${String(billCount + 1).padStart(4, '0')}`,
    id: customerId,
    items,
    offer,
    method,
    day,
    payment,
    customer: { ...customer },
    rate,
    ...calculateBill(items, rate, offer, method),
  };
}
