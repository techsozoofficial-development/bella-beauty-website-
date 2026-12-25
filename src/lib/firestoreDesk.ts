import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Unsubscribe,
} from 'firebase/firestore';
import type {
  Appointment,
  AppointmentStatus,
  Bill,
  BookingEnquiryItem,
  Customer,
} from '../components/desk/types';
import type { MembershipRecord } from '../config/membership';
import { db } from './firebase';

export interface StaffProfile {
  uid: string;
  email: string;
  name?: string;
  role: 'owner' | 'staff';
  active: boolean;
}

export interface PublicBookingEnquiry {
  name: string;
  phone: string;
  services: string[];
  date?: string;
  time?: string;
  notes?: string;
}

function parseBillOrder(billNumber: string): number {
  const match = billNumber.match(/(\d+)$/);
  return match ? Number(match[1]) : 0;
}

export async function fetchStaffProfile(uid: string): Promise<StaffProfile | null> {
  if (!db) return null;
  const snap = await getDoc(doc(db, 'staff', uid));
  if (!snap.exists()) return null;
  const data = snap.data();
  if (data.active !== true || (data.role !== 'owner' && data.role !== 'staff')) {
    return null;
  }
  return {
    uid,
    email: String(data.email ?? ''),
    name: typeof data.name === 'string' ? data.name : undefined,
    role: data.role,
    active: true,
  };
}

export interface DeskSnapshotHandlers {
  onCustomers: (customers: Customer[]) => void;
  onAppointments: (appointments: Appointment[]) => void;
  onBills: (bills: Bill[]) => void;
  onMemberships?: (memberships: MembershipRecord[]) => void;
  onEnquiries?: (enquiries: BookingEnquiryItem[]) => void;
  onError: (message: string) => void;
}

/**
 * Subscribe to the 3 salon collections with a Spark-safe cap (500 docs each).
 * Combined with persistent IndexedDB localCache, returning staff only pull deltas.
 */
export function subscribeDeskData(handlers: DeskSnapshotHandlers): Unsubscribe {
  if (!db) return () => {};

  const unsubCustomers = onSnapshot(
    query(collection(db, 'customers'), limit(500)),
    (snap) => {
      const indexed = snap.docs
        .map((d) => ({ idx: Number(d.id), data: d.data() as Customer }))
        .filter((entry) => Number.isInteger(entry.idx) && entry.idx >= 0)
        .sort((a, b) => a.idx - b.idx);

      const list: Customer[] = [];
      for (const entry of indexed) {
        list[entry.idx] = {
          name: entry.data.name,
          phone: entry.data.phone,
          wa: entry.data.wa,
          plan: entry.data.plan,
          start: entry.data.start,
          ...(entry.data.reviewSent ? { reviewSent: true } : {}),
        };
      }
      handlers.onCustomers(list.filter(Boolean));
    },
    (err) => handlers.onError(`Unable to sync customers: ${err.message}`),
  );

  const unsubAppointments = onSnapshot(
    query(collection(db, 'appointments'), limit(500)),
    (snap) => {
      const indexed = snap.docs
        .map((d) => ({ idx: Number(d.id), data: d.data() as Appointment }))
        .filter((entry) => Number.isInteger(entry.idx) && entry.idx >= 0)
        .sort((a, b) => a.idx - b.idx);

      const list: Appointment[] = [];
      for (const entry of indexed) {
        list[entry.idx] = {
          id: entry.data.id,
          service: entry.data.service,
          day: entry.data.day,
          time: entry.data.time,
          status: entry.data.status,
          ...(typeof entry.data.billed === 'number' ? { billed: entry.data.billed } : {}),
        };
      }
      handlers.onAppointments(list.filter(Boolean));
    },
    (err) => handlers.onError(`Unable to sync appointments: ${err.message}`),
  );

  const unsubBills = onSnapshot(
    query(collection(db, 'bills'), limit(500)),
    (snap) => {
      const list = snap.docs
        .map((d) => d.data() as Bill)
        .sort((a, b) => parseBillOrder(a.number) - parseBillOrder(b.number));
      handlers.onBills(list);
    },
    (err) => handlers.onError(`Unable to sync bills: ${err.message}`),
  );

  const unsubMemberships = handlers.onMemberships
    ? onSnapshot(
        query(collection(db, 'memberships'), limit(500)),
        (snap) => {
          const list = snap.docs
            .map((d) => d.data() as MembershipRecord)
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
          handlers.onMemberships?.(list);
        },
        (err) => handlers.onError(`Unable to sync memberships: ${err.message}`),
      )
    : () => {};

  const unsubEnquiries = handlers.onEnquiries
    ? onSnapshot(
        query(collection(db, 'bookingEnquiries'), limit(200)),
        (snap) => {
          const list: BookingEnquiryItem[] = snap.docs
            .map((d) => {
              const data = d.data();
              const created = data.createdAt;
              const createdAtMs =
                created && typeof created.toMillis === 'function' ? created.toMillis() : 0;
              return {
                id: d.id,
                name: String(data.name ?? ''),
                phone: String(data.phone ?? ''),
                services: Array.isArray(data.services)
                  ? data.services.map((s: unknown) => String(s))
                  : [],
                date: typeof data.date === 'string' && data.date ? data.date : undefined,
                time: typeof data.time === 'string' && data.time ? data.time : undefined,
                notes: typeof data.notes === 'string' && data.notes ? data.notes : undefined,
                createdAtMs,
              };
            })
            .sort((a, b) => b.createdAtMs - a.createdAtMs);
          handlers.onEnquiries?.(list);
        },
        (err) => handlers.onError(`Unable to sync enquiries: ${err.message}`),
      )
    : () => {};

  return () => {
    unsubCustomers();
    unsubAppointments();
    unsubBills();
    unsubMemberships();
    unsubEnquiries();
  };
}

export async function saveCustomerDoc(id: number, customer: Customer): Promise<void> {
  if (!db) return;
  await setDoc(doc(db, 'customers', String(id)), {
    name: customer.name.trim(),
    phone: customer.phone.trim(),
    wa: customer.wa.trim(),
    plan: customer.plan,
    start: customer.start,
    ...(customer.reviewSent ? { reviewSent: true } : {}),
    updatedAt: serverTimestamp(),
  });
}

export async function markCustomerReviewSentDoc(id: number): Promise<void> {
  if (!db) return;
  await updateDoc(doc(db, 'customers', String(id)), {
    reviewSent: true,
    updatedAt: serverTimestamp(),
  });
}

export async function saveAppointmentDoc(
  index: number,
  appointment: Appointment,
): Promise<void> {
  if (!db) return;
  await setDoc(doc(db, 'appointments', String(index)), {
    id: appointment.id,
    service: appointment.service,
    day: appointment.day,
    time: appointment.time,
    status: appointment.status,
    ...(typeof appointment.billed === 'number' ? { billed: appointment.billed } : {}),
    updatedAt: serverTimestamp(),
  });
}

export async function updateAppointmentStatusDoc(
  index: number,
  status: AppointmentStatus,
): Promise<void> {
  if (!db) return;
  await updateDoc(doc(db, 'appointments', String(index)), {
    status,
    updatedAt: serverTimestamp(),
  });
}

export async function markAppointmentBilledDoc(
  index: number,
  billIndex: number,
): Promise<void> {
  if (!db) return;
  await updateDoc(doc(db, 'appointments', String(index)), {
    status: 'Completed',
    billed: billIndex,
    updatedAt: serverTimestamp(),
  });
}

export async function saveBillDoc(bill: Bill): Promise<void> {
  if (!db) return;
  await setDoc(doc(db, 'bills', bill.number), {
    number: bill.number,
    id: bill.id,
    items: bill.items,
    offer: bill.offer,
    method: bill.method,
    day: bill.day,
    payment: bill.payment,
    customer: {
      name: bill.customer.name,
      phone: bill.customer.phone,
      wa: bill.customer.wa,
      plan: bill.customer.plan,
      start: bill.customer.start,
    },
    rate: bill.rate,
    subtotal: bill.subtotal,
    discount: bill.discount,
    special: bill.special,
    total: bill.total,
    createdAt: serverTimestamp(),
  });
}

export async function submitPublicBookingEnquiry(
  enquiry: PublicBookingEnquiry,
): Promise<void> {
  if (!db) return;
  await addDoc(collection(db, 'bookingEnquiries'), {
    name: enquiry.name.trim().slice(0, 120),
    phone: enquiry.phone.trim().slice(0, 20),
    services: enquiry.services.slice(0, 30),
    date: (enquiry.date ?? '').slice(0, 20),
    time: (enquiry.time ?? '').slice(0, 20),
    notes: (enquiry.notes ?? '').trim().slice(0, 600),
    createdAt: serverTimestamp(),
  });
}

export async function deleteBookingEnquiryDoc(id: string): Promise<void> {
  if (!db) return;
  await deleteDoc(doc(db, 'bookingEnquiries', id));
}
