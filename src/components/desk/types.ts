export type PlanName = 'None' | 'Silver' | 'Gold' | 'Platinum';

export type AppointmentStatus = 'Requested' | 'Confirmed' | 'Completed' | 'Cancelled';

export type DiscountMethod = 'Sequential' | 'Additive';

export type PaymentMethod = 'Cash' | 'UPI' | 'Card';

export type DeskView =
  | 'Overview'
  | 'Appointments'
  | 'Enquiries'
  | 'Customers'
  | 'Profile'
  | 'Bills'
  | 'New bill';

export interface BookingEnquiryItem {
  id: string;
  name: string;
  phone: string;
  services: string[];
  date?: string;
  time?: string;
  notes?: string;
  createdAtMs: number;
}

export interface Customer {
  name: string;
  phone: string;
  wa: string;
  plan: PlanName;
  start: string;
  reviewSent?: boolean;
}

export interface Appointment {
  id: number;
  service: string;
  day: string;
  time: string;
  status: AppointmentStatus;
  billed?: number;
}

export interface BillItem {
  name: string;
  price: number;
  qty: number;
}

export interface BillTotals {
  subtotal: number;
  discount: number;
  special: number;
  total: number;
}

export interface Bill extends BillTotals {
  number: string;
  id: number;
  items: BillItem[];
  offer: number;
  method: DiscountMethod;
  day: string;
  payment: PaymentMethod;
  customer: Customer;
  rate: number;
}
