import { useEffect, useState } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { DeskAppointmentModal } from '../components/desk/DeskAppointmentModal';
import { DeskAppointments } from '../components/desk/DeskAppointments';
import { DeskBills } from '../components/desk/DeskBills';
import { DeskCustomerModal } from '../components/desk/DeskCustomerModal';
import { DeskCustomerProfile } from '../components/desk/DeskCustomerProfile';
import { DeskCustomers } from '../components/desk/DeskCustomers';
import { DeskEnquiries } from '../components/desk/DeskEnquiries';
import { DeskLogin } from '../components/desk/DeskLogin';
import { DeskNewBill } from '../components/desk/DeskNewBill';
import { DeskOverview } from '../components/desk/DeskOverview';
import { DeskReceiptModal } from '../components/desk/DeskReceiptModal';
import { DeskSidebar } from '../components/desk/DeskSidebar';
import { MembershipCardModal } from '../components/desk/MembershipCardModal';
import { Modal } from '../components/Modal';
import type {
  Appointment,
  AppointmentStatus,
  Bill,
  BookingEnquiryItem,
  Customer,
  DeskView,
} from '../components/desk/types';
import {
  calculateExpiryDate,
  type MembershipRecord,
} from '../config/membership';
import { getTodayIST } from '../utils/format';
import { trackEvent } from '../lib/analytics';
import { auth, isFirebaseConfigured } from '../lib/firebase';
import {
  deleteBookingEnquiryDoc,
  fetchStaffProfile,
  markAppointmentBilledDoc,
  markCustomerReviewSentDoc,
  saveAppointmentDoc,
  saveBillDoc,
  saveCustomerDoc,
  subscribeDeskData,
  updateAppointmentStatusDoc,
  type StaffProfile,
} from '../lib/firestoreDesk';
import {
  allocateMembershipId,
  buildMembershipRecord,
  saveMembershipDoc,
  updateMembershipRecordDoc,
} from '../lib/membershipService';

type DeskModalState =
  | { kind: 'customer'; editId: number | null; after?: 'appointment' | 'bill' }
  | { kind: 'appointment'; initialCustomerId?: number }
  | { kind: 'receipt'; billIndex: number }
  | { kind: 'membershipCard'; record: MembershipRecord; wa: string }
  | { kind: 'signout' }
  | null;

type DeskMode = 'signed-out' | 'checking' | 'live';

export function LoginDeskPage() {
  const [today] = useState(() => getTodayIST());
  const [mode, setMode] = useState<DeskMode>(() =>
    isFirebaseConfigured ? 'checking' : 'signed-out',
  );
  const [staff, setStaff] = useState<StaffProfile | null>(null);
  const [authError, setAuthError] = useState('');
  const [syncError, setSyncError] = useState('');

  const [view, setView] = useState<DeskView>('Overview');
  const [profileId, setProfileId] = useState<number>(0);
  const [billCustomerId, setBillCustomerId] = useState<number>(0);
  const [billVisitIndex, setBillVisitIndex] = useState<number | null>(null);

  const [people, setPeople] = useState<Customer[]>([]);
  const [visits, setVisits] = useState<Appointment[]>([]);
  const [bills, setBills] = useState<Bill[]>([]);
  const [memberships, setMemberships] = useState<MembershipRecord[]>([]);
  const [enquiries, setEnquiries] = useState<BookingEnquiryItem[]>([]);
  const [modal, setModal] = useState<DeskModalState>(null);

  useEffect(() => {
    document.title = 'Salon desk · Bella Beauty';
  }, []);

  // Listen to Firebase Auth state when Firebase is configured
  useEffect(() => {
    const currentAuth = auth;
    if (!currentAuth) return;
    const unsubscribe = onAuthStateChanged(currentAuth, async (user) => {
      if (!user) {
        setStaff(null);
        setMode('signed-out');
        return;
      }

      setAuthError('');
      try {
        const profile = await fetchStaffProfile(user.uid);
        if (!profile) {
          setAuthError(
            'This account is signed in, but staff access is not enabled yet. Ask the owner to add your UID to the Firestore "staff" collection.',
          );
          await signOut(currentAuth);
          setStaff(null);
          setMode('signed-out');
          return;
        }
        setStaff(profile);
        setPeople([]);
        setVisits([]);
        setBills([]);
        setMemberships([]);
        setEnquiries([]);
        setMode('live');
      } catch {
        setAuthError(
          'Unable to verify staff access. Check Firestore rules and your internet connection.',
        );
        setMode('signed-out');
      }
    });
    return unsubscribe;
  }, []);

  // Live Firestore real-time sync while authenticated in live mode
  useEffect(() => {
    if (mode !== 'live') return;
    setSyncError('');
    return subscribeDeskData({
      onCustomers: setPeople,
      onAppointments: setVisits,
      onBills: setBills,
      onMemberships: setMemberships,
      onEnquiries: setEnquiries,
      onError: setSyncError,
    });
  }, [mode]);

  const isLive = mode === 'live';

  const go = (next: DeskView, id?: number) => {
    setView(next);
    if (next === 'Profile' && id != null) setProfileId(id);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const openNewBill = (customerId = 0, visitIndex: number | null = null) => {
    setBillCustomerId(customerId);
    setBillVisitIndex(visitIndex);
    setView('New bill');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleStatusChange = (visitIndex: number, status: AppointmentStatus) => {
    setVisits((prev) => prev.map((v, i) => (i === visitIndex ? { ...v, status } : v)));
    if (isLive) {
      void updateAppointmentStatusDoc(visitIndex, status).catch((err: Error) =>
        setSyncError(`Failed to update appointment: ${err.message}`),
      );
    }
  };

  const handleSaveCustomer = async (customer: Customer, editId: number | null) => {
    const newId = editId ?? people.length;
    setPeople((prev) => {
      const next = [...prev];
      next[newId] = customer;
      return next;
    });

    if (isLive) {
      await saveCustomerDoc(newId, customer);
      trackEvent('customer_saved', { isNew: editId == null });
    }

    // Membership record lifecycle: preserve existing ID on edit, allocate new ID ONLY on new activation/plan change
    let generatedCardRecord: MembershipRecord | null = null;
    if (customer.plan !== 'None') {
      const existingMatches = memberships
        .filter((m) => m.customerId === newId)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      const latest = existingMatches[0];

      if (latest && latest.membershipPlan === customer.plan) {
        const updatedRecord: MembershipRecord = {
          ...latest,
          customerName: customer.name,
          joiningDate: customer.start,
          expiryDate: calculateExpiryDate(customer.start),
          updatedAt: new Date().toISOString(),
        };
        setMemberships((prev) =>
          prev.map((m) => (m.membershipId === latest.membershipId ? updatedRecord : m)),
        );
        if (isLive) {
          await updateMembershipRecordDoc(latest.membershipId, {
            customerName: updatedRecord.customerName,
            joiningDate: updatedRecord.joiningDate,
            expiryDate: updatedRecord.expiryDate,
          });
        }
      } else {
        const membershipId = await allocateMembershipId(customer.plan, memberships, true);
        const createdRecord = buildMembershipRecord(membershipId, {
          customerId: newId,
          customerName: customer.name,
          plan: customer.plan,
          joiningDate: customer.start,
        });
        setMemberships((prev) => [createdRecord, ...prev]);
        if (isLive) {
          await saveMembershipDoc(createdRecord);
        }
        trackEvent('membership_activated', {
          plan: customer.plan,
          membership_id: membershipId,
        });
        generatedCardRecord = createdRecord;
      }
    }

    const after = modal?.kind === 'customer' ? modal.after : undefined;
    if (after === 'appointment') {
      setModal({ kind: 'appointment', initialCustomerId: newId });
    } else if (after === 'bill') {
      setBillCustomerId(newId);
      setModal(null);
    } else if (generatedCardRecord) {
      go('Profile', newId);
      setModal({ kind: 'membershipCard', record: generatedCardRecord, wa: customer.wa });
    } else {
      setModal(null);
      go('Profile', newId);
    }
  };

  const handleSaveAppointment = (appointment: Appointment) => {
    const nextIndex = visits.length;
    setVisits((prev) => [...prev, appointment]);
    if (isLive) {
      void saveAppointmentDoc(nextIndex, appointment).catch((err: Error) =>
        setSyncError(`Failed to save appointment: ${err.message}`),
      );
      trackEvent('appointment_created', { service: appointment.service });
    }
    setModal(null);
    go('Appointments');
  };

  const handleSaveBill = (bill: Bill) => {
    const nextIndex = bills.length;
    setBills((prev) => [...prev, bill]);
    if (billVisitIndex != null) {
      setVisits((prev) =>
        prev.map((v, i) =>
          i === billVisitIndex ? { ...v, status: 'Completed', billed: nextIndex } : v,
        ),
      );
    }

    if (isLive) {
      void saveBillDoc(bill).catch((err: Error) =>
        setSyncError(`Failed to save bill: ${err.message}`),
      );
      if (billVisitIndex != null) {
        void markAppointmentBilledDoc(billVisitIndex, nextIndex).catch((err: Error) =>
          setSyncError(`Failed to link bill to appointment: ${err.message}`),
        );
      }
      trackEvent('bill_created', { payment: bill.payment, total: bill.total });
    }

    setBillVisitIndex(null);
    go('Bills');
    setModal({ kind: 'receipt', billIndex: nextIndex });
  };

  const handleMarkReviewSent = (customerId: number) => {
    setPeople((prev) =>
      prev.map((c, idx) => (idx === customerId ? { ...c, reviewSent: true } : c)),
    );
    if (isLive && people[customerId]) {
      void markCustomerReviewSentDoc(customerId).catch(() => {
        // Non-blocking fallback (localStorage already tracked)
      });
    }
  };

  const handleDeleteEnquiry = async (id: string) => {
    try {
      await deleteBookingEnquiryDoc(id);
      setEnquiries((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setSyncError(`Failed to delete enquiry: ${(err as Error).message}`);
    }
  };

  const handleSignOut = async () => {
    if (isLive && auth) {
      try {
        await signOut(auth);
      } catch {
        // Continue clearing local desk state
      }
    }
    setPeople([]);
    setVisits([]);
    setBills([]);
    setMemberships([]);
    setEnquiries([]);
    setStaff(null);
    setView('Overview');
    setModal(null);
    setSyncError('');
    setMode('signed-out');
  };

  if (mode === 'checking') {
    return (
      <main className="min-h-[100dvh] grid place-items-center bg-[#faf4fc] text-purple-muted p-6">
        <div className="text-center space-y-2">
          <p className="font-display text-3xl text-heading">Opening Salon desk...</p>
          <p className="text-sm">Checking your Firebase session</p>
        </div>
      </main>
    );
  }

  if (mode === 'signed-out') {
    return <DeskLogin authError={authError} />;
  }

  return (
    <div className="bg-[#faf7fb] text-[#35233b] min-h-[100dvh]">
      <div className="desk-shell block min-[901px]:grid min-[901px]:grid-cols-[256px_minmax(0,1fr)] min-h-[100dvh]">
        <DeskSidebar
          currentView={view}
          counts={{
            appointments: visits.filter((v) => v.status !== 'Cancelled').length,
            enquiries: enquiries.length,
            customers: people.length,
            bills: bills.length,
          }}
          onNavigate={(next) => go(next)}
          onSignOut={() => setModal({ kind: 'signout' })}
        />

        <main className="w-full max-w-[1400px] mx-auto px-[4%] pt-[15px] min-[901px]:pt-[24px] pb-[65px] min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white/80 border border-[#ece0ef] px-4 py-2.5 text-[0.85rem] text-[#654070] mb-5 min-[901px]:mb-6 shadow-[0_6px_18px_-14px_rgba(54,24,63,0.12)]">
            <span className="inline-flex items-center gap-2">
              <span
                aria-hidden="true"
                className="w-2 h-2 rounded-full shrink-0 bg-emerald-500 animate-pulse"
              />
              {`Live · Synced with Firebase${staff?.email ? ` (${staff.email})` : ''}`}
            </span>
            <span className="text-[0.76rem] uppercase tracking-[0.14em] font-semibold text-purple-kicker">
              {view}
            </span>
          </div>

          {syncError && (
            <div
              role="alert"
              className="mb-4 rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-[0.86rem] text-rose-700"
            >
              {syncError}
            </div>
          )}

          <div
            key={view === 'Profile' ? `Profile-${profileId}` : view}
            className="anim-desk-enter"
          >
            {view === 'Overview' && (
              <DeskOverview
                today={today}
                people={people}
                visits={visits}
                bills={bills}
                onGo={(next) => go(next)}
                onNewBill={() => openNewBill(0, null)}
                onAddAppointment={() => setModal({ kind: 'appointment' })}
                onAddCustomer={() => setModal({ kind: 'customer', editId: null })}
                onOpenProfile={(id) => go('Profile', id)}
                onStatusChange={handleStatusChange}
                onBillVisit={(idx) => openNewBill(visits[idx].id, idx)}
                onViewReceipt={(idx) => setModal({ kind: 'receipt', billIndex: idx })}
              />
            )}

            {view === 'Appointments' && (
              <DeskAppointments
                today={today}
                people={people}
                visits={visits}
                onAddAppointment={() => setModal({ kind: 'appointment' })}
                onOpenProfile={(id) => go('Profile', id)}
                onStatusChange={handleStatusChange}
                onBillVisit={(idx) => openNewBill(visits[idx].id, idx)}
                onViewReceipt={(idx) => setModal({ kind: 'receipt', billIndex: idx })}
              />
            )}

            {view === 'Enquiries' && (
              <DeskEnquiries enquiries={enquiries} onDelete={handleDeleteEnquiry} />
            )}

            {view === 'Customers' && (
              <DeskCustomers
                today={today}
                people={people}
                visits={visits}
                bills={bills}
                onAddCustomer={() => setModal({ kind: 'customer', editId: null })}
                onEditCustomer={(id) => setModal({ kind: 'customer', editId: id })}
                onOpenProfile={(id) => go('Profile', id)}
                onNewBill={(id) => openNewBill(id, null)}
                onViewReceipt={(idx) => setModal({ kind: 'receipt', billIndex: idx })}
              />
            )}

            {view === 'Profile' && (
              <DeskCustomerProfile
                today={today}
                customerId={profileId}
                people={people}
                visits={visits}
                bills={bills}
                memberships={memberships}
                onBack={() => go('Customers')}
                onEditCustomer={(id) => setModal({ kind: 'customer', editId: id })}
                onNewBill={(id) => openNewBill(id, null)}
                onOpenProfile={(id) => go('Profile', id)}
                onOpenMembershipCard={(record) =>
                  setModal({
                    kind: 'membershipCard',
                    record,
                    wa: people[record.customerId]?.wa ?? people[record.customerId]?.phone ?? '',
                  })
                }
                onStatusChange={handleStatusChange}
                onBillVisit={(idx) => openNewBill(visits[idx].id, idx)}
                onViewReceipt={(idx) => setModal({ kind: 'receipt', billIndex: idx })}
              />
            )}

            {view === 'Bills' && (
              <DeskBills
                today={today}
                people={people}
                bills={bills}
                onNewBill={() => openNewBill(0, null)}
                onOpenProfile={(id) => go('Profile', id)}
                onViewReceipt={(idx) => setModal({ kind: 'receipt', billIndex: idx })}
              />
            )}

            {view === 'New bill' && (
              <DeskNewBill
                key={billVisitIndex ?? 'direct'}
                today={today}
                billCount={bills.length}
                people={people}
                initialCustomerId={billCustomerId}
                appointment={billVisitIndex != null ? visits[billVisitIndex] : undefined}
                onCancel={() => go('Bills')}
                onAddCustomer={() => setModal({ kind: 'customer', editId: null, after: 'bill' })}
                onSaveBill={handleSaveBill}
              />
            )}
          </div>
        </main>
      </div>

      <DeskCustomerModal
        open={modal?.kind === 'customer'}
        today={today}
        editId={modal?.kind === 'customer' ? modal.editId : null}
        people={people}
        memberships={memberships}
        onClose={() => setModal(null)}
        onSave={handleSaveCustomer}
      />

      <MembershipCardModal
        record={modal?.kind === 'membershipCard' ? modal.record : null}
        whatsAppNumber={modal?.kind === 'membershipCard' ? modal.wa : ''}
        today={today}
        onClose={() => setModal(null)}
      />

      <DeskAppointmentModal
        open={modal?.kind === 'appointment'}
        today={today}
        initialCustomerId={modal?.kind === 'appointment' ? modal.initialCustomerId : undefined}
        people={people}
        visits={visits}
        onClose={() => setModal(null)}
        onAddCustomer={() => setModal({ kind: 'customer', editId: null, after: 'appointment' })}
        onSave={handleSaveAppointment}
      />

      <DeskReceiptModal
        bill={modal?.kind === 'receipt' ? (bills[modal.billIndex] ?? null) : null}
        billIndex={modal?.kind === 'receipt' ? modal.billIndex : undefined}
        allBills={bills}
        onMarkReviewSent={handleMarkReviewSent}
        onClose={() => setModal(null)}
      />

      <Modal
        open={modal?.kind === 'signout'}
        onClose={() => setModal(null)}
        labelledBy="signOutConfirmTitle"
        className="w-[min(420px,92vw)] bg-white"
        closeLabel="Cancel sign out"
      >
        <div className="p-7 text-center">
          <span className="w-14 h-14 mx-auto rounded-full bg-rose-50 border border-rose-200 text-rose-600 grid place-items-center mb-4">
            <svg
              className="w-6 h-6"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.9}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
          </span>

          <h2 id="signOutConfirmTitle" className="text-[1.9rem] leading-tight text-heading m-0">
            Sign out of Salon desk?
          </h2>
          <p className="mt-2.5 text-[0.94rem] leading-relaxed text-purple-muted">
            You will need to sign in again to access Salon desk. All salon data is safely saved in Firebase Firestore.
          </p>

          <div className="mt-6 grid grid-cols-2 gap-3">
            <button
              type="button"
              autoFocus
              onClick={() => setModal(null)}
              className="btn-ghost min-h-[46px] px-4 py-2 text-[0.92rem]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="inline-flex items-center justify-center min-h-[46px] rounded-full bg-[#be2444] hover:bg-[#9f1c37] text-white px-4 py-2 text-[0.92rem] font-medium shadow-[0_8px_18px_-6px_rgba(190,36,68,0.45)] transition-all active:scale-95"
            >
              Yes, sign out
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
