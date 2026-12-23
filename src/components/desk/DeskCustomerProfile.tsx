import { useMemo, useState } from 'react';
import {
  formatCardDate,
  getMembershipStatus,
  type MembershipRecord,
  type MembershipStatus,
} from '../../config/membership';
import { formatCurrency, formatDateLabel, validThroughDate } from '../../utils/format';
import { APPOINTMENT_STATUSES, formatMemberStatus } from './deskHelpers';
import { AgendaTable, BillsTable } from './DeskShared';
import { MembershipCard } from './MembershipCard';
import type { Appointment, AppointmentStatus, Bill, Customer, PlanName } from './types';

interface DeskCustomerProfileProps {
  today: string;
  customerId: number;
  people: Customer[];
  visits: Appointment[];
  bills: Bill[];
  memberships: MembershipRecord[];
  onBack: () => void;
  onEditCustomer: (customerId: number) => void;
  onNewBill: (customerId: number) => void;
  onOpenProfile: (customerId: number) => void;
  onOpenMembershipCard: (record: MembershipRecord) => void;
  onStatusChange: (visitIndex: number, status: AppointmentStatus) => void;
  onBillVisit: (visitIndex: number) => void;
  onViewReceipt: (billIndex: number) => void;
}

const CARD_STATUS_BADGE: Record<MembershipStatus, string> = {
  Active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Expiring Soon': 'bg-amber-50 text-amber-800 border-amber-200',
  Upcoming: 'bg-sky-50 text-sky-700 border-sky-200',
  Expired: 'bg-rose-50 text-rose-700 border-rose-200',
};

type HistoryTab = 'timeline' | 'bills' | 'appointments';

type TimelineEvent =
  | { kind: 'bill'; day: string; sortKey: string; bill: Bill; billIndex: number }
  | {
      kind: 'appointment';
      day: string;
      sortKey: string;
      visit: Appointment;
      visitIndex: number;
    }
  | { kind: 'membership'; day: string; sortKey: string; plan: PlanName; start: string };

const PLAN_BADGE: Record<PlanName, { chip: string; avatar: string }> = {
  Platinum: {
    chip: 'bg-[#f0edf5] text-[#4c425f] border-[#cfc7de]',
    avatar: 'from-[#dfd8eb] to-[#f4f1f8] text-[#4c425f] border-[#cfc7de]',
  },
  Gold: {
    chip: 'bg-[#fef6e4] text-[#946010] border-[#efd69e]',
    avatar: 'from-[#fae7ba] to-[#fcf5e3] text-[#8f5b0d] border-[#edd08d]',
  },
  Silver: {
    chip: 'bg-[#f2f3f6] text-[#4f525c] border-[#d3d5dc]',
    avatar: 'from-[#e4e6ec] to-[#f6f7f9] text-[#494d57] border-[#d3d5dc]',
  },
  None: {
    chip: 'bg-[#faf6fb] text-[#75627b] border-[#e7dceb]',
    avatar: 'from-[#f4e7f8] to-[#fbf4fc] text-purple border-[#e4d0ea]',
  },
};

export function DeskCustomerProfile({
  today,
  customerId,
  people,
  visits,
  bills,
  memberships,
  onBack,
  onEditCustomer,
  onNewBill,
  onOpenProfile,
  onOpenMembershipCard,
  onStatusChange,
  onBillVisit,
  onViewReceipt,
}: DeskCustomerProfileProps) {
  const [activeTab, setActiveTab] = useState<HistoryTab>('timeline');
  const customer = people[customerId];

  const customerMemberships = useMemo(
    () =>
      memberships
        .filter((m) => m.customerId === customerId)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [memberships, customerId],
  );
  const currentMembership = customerMemberships[0] ?? null;

  const customerBills = useMemo(
    () => bills.filter((b) => b.id === customerId),
    [bills, customerId],
  );
  const customerVisits = useMemo(
    () => visits.filter((v) => v.id === customerId),
    [visits, customerId],
  );

  const metrics = useMemo(() => {
    const totalSpend = customerBills.reduce((sum, b) => sum + b.total, 0);
    const totalSaved = customerBills.reduce((sum, b) => sum + b.discount + b.special, 0);
    const avgBill = customerBills.length > 0 ? totalSpend / customerBills.length : 0;

    const serviceCounts = new Map<string, number>();
    for (const b of customerBills) {
      for (const item of b.items) {
        serviceCounts.set(item.name, (serviceCounts.get(item.name) ?? 0) + item.qty);
      }
    }
    const favoriteServices = Array.from(serviceCounts.entries()).sort((a, b) => b[1] - a[1]);
    return { totalSpend, totalSaved, avgBill, favoriteServices };
  }, [customerBills]);

  const timeline = useMemo<TimelineEvent[]>(() => {
    if (!customer) return [];
    const events: TimelineEvent[] = [];

    for (const bill of customerBills) {
      const billIndex = bills.indexOf(bill);
      events.push({
        kind: 'bill',
        day: bill.day,
        sortKey: `${bill.day}-23:59-${bill.number}`,
        bill,
        billIndex,
      });
    }

    for (const visit of customerVisits) {
      const visitIndex = visits.indexOf(visit);
      events.push({
        kind: 'appointment',
        day: visit.day,
        sortKey: `${visit.day}-${visit.time}-${visitIndex}`,
        visit,
        visitIndex,
      });
    }

    if (customer.plan !== 'None') {
      events.push({
        kind: 'membership',
        day: customer.start,
        sortKey: `${customer.start}-00:00-plan`,
        plan: customer.plan,
        start: customer.start,
      });
    }

    return events.sort((a, b) => b.sortKey.localeCompare(a.sortKey));
  }, [customer, customerBills, customerVisits, bills, visits]);

  if (!customer) return null;

  const badge = PLAN_BADGE[customer.plan];
  const initials = customer.name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <>
      <button
        type="button"
        onClick={onBack}
        className="group inline-flex items-center gap-1.5 text-[0.9rem] text-purple font-medium hover:underline underline-offset-4 mb-3"
      >
        <span aria-hidden="true" className="transition-transform group-hover:-translate-x-1">
          ←
        </span>
        All customers
      </button>

      {/* Unified Profile Summary Sheet */}
      <section className="rounded-[24px] bg-white border border-[#ece0ef] shadow-[0_14px_34px_-22px_rgba(54,24,63,0.16)] overflow-hidden">
        {/* Top Banner */}
        <div className="flex flex-col min-[760px]:flex-row min-[760px]:items-center justify-between gap-5 p-6 min-[761px]:p-7 border-b border-[#f0e7f3]">
          <div className="flex items-center gap-4 min-w-0">
            <span
              className={`w-14 h-14 min-[761px]:w-16 min-[761px]:h-16 rounded-2xl bg-gradient-to-br border font-semibold text-[1.15rem] grid place-items-center shrink-0 ${badge.avatar}`}
            >
              {initials}
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-[2rem] min-[761px]:text-[2.6rem] leading-none text-heading m-0 break-words">
                  {customer.name}
                </h1>
                <span
                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[0.74rem] font-semibold ${badge.chip}`}
                >
                  {formatMemberStatus(customer, today)}
                </span>
              </div>
              <p className="text-[0.9rem] text-purple-muted mt-2 tabular-nums">
                Mobile {customer.phone} &nbsp;·&nbsp; WhatsApp {customer.wa}
                {customer.plan !== 'None' && (
                  <>
                    {' '}
                    &nbsp;·&nbsp; Valid {formatDateLabel(customer.start)} –{' '}
                    {formatDateLabel(validThroughDate(customer.start))}
                  </>
                )}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onEditCustomer(customerId)}
              className="btn-ghost min-h-[42px] px-4 py-1.5 text-[0.88rem] bg-white"
            >
              Edit profile
            </button>
            <button
              type="button"
              onClick={() => onNewBill(customerId)}
              className="btn-primary hero-cta-sheen min-h-[42px] px-5 py-1.5 text-[0.88rem]"
            >
              + New bill
            </button>
          </div>
        </div>

        {/* 4 Lifetime Metrics Strip */}
        <div className="grid grid-cols-2 min-[760px]:grid-cols-4 divide-y min-[760px]:divide-y-0 min-[760px]:divide-x divide-[#f0e7f3] bg-[#fcf9fd]">
          <div className="p-5">
            <p className="text-[0.72rem] uppercase tracking-[0.14em] text-purple-soft font-semibold">
              Total visits
            </p>
            <p className="font-display text-[2rem] leading-none text-heading mt-1.5 tabular-nums">
              {customerBills.length}
            </p>
            <p className="text-[0.78rem] text-purple-soft mt-1">
              {customerBills.length > 1
                ? `${customerBills.length - 1} repeat visit${customerBills.length - 1 === 1 ? '' : 's'}`
                : 'First-time guest'}
            </p>
          </div>

          <div className="p-5">
            <p className="text-[0.72rem] uppercase tracking-[0.14em] text-purple-soft font-semibold">
              Total spend
            </p>
            <p className="font-display text-[2rem] leading-none text-purple mt-1.5 tabular-nums">
              {formatCurrency(metrics.totalSpend)}
            </p>
            <p className="text-[0.78rem] text-purple-soft mt-1">
              Across {customerBills.length} bill{customerBills.length === 1 ? '' : 's'}
            </p>
          </div>

          <div className="p-5">
            <p className="text-[0.72rem] uppercase tracking-[0.14em] text-purple-soft font-semibold">
              Total saved
            </p>
            <p className="font-display text-[2rem] leading-none text-emerald-700 mt-1.5 tabular-nums">
              {formatCurrency(metrics.totalSaved)}
            </p>
            <p className="text-[0.78rem] text-purple-soft mt-1">
              Member &amp; offer discounts
            </p>
          </div>

          <div className="p-5">
            <p className="text-[0.72rem] uppercase tracking-[0.14em] text-purple-soft font-semibold">
              Average bill
            </p>
            <p className="font-display text-[2rem] leading-none text-heading mt-1.5 tabular-nums">
              {formatCurrency(metrics.avgBill)}
            </p>
            <p className="text-[0.78rem] text-purple-soft mt-1">
              {customerVisits.length} booked visit{customerVisits.length === 1 ? '' : 's'}
            </p>
          </div>
        </div>

        {/* Favourite Services Chips */}
        {metrics.favoriteServices.length > 0 && (
          <div className="px-6 py-4 border-t border-[#f0e7f3] flex flex-wrap items-center gap-2">
            <span className="text-[0.74rem] uppercase tracking-[0.14em] font-bold text-purple-kicker mr-1">
              Service history
            </span>
            {metrics.favoriteServices.map(([serviceName, count]) => (
              <span
                key={serviceName}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#f5e9fa] border border-[#e5d2ec] px-3 py-1 text-[0.8rem] text-[#45274e]"
              >
                <span>{serviceName}</span>
                <strong className="text-purple tabular-nums">×{count}</strong>
              </span>
            ))}
          </div>
        )}
      </section>

      {/* Dedicated Digital Membership Card Section (only for members!) */}
      {customer.plan !== 'None' && currentMembership && (
        <section className="mt-6 rounded-[24px] bg-white border border-[#ece0ef] shadow-[0_14px_34px_-22px_rgba(54,24,63,0.16)] p-6 min-[761px]:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
            <div>
              <p className="text-[0.72rem] uppercase tracking-[0.18em] font-bold text-purple-kicker">
                Digital Membership Card
              </p>
              <h2 className="text-[1.85rem] leading-tight text-heading m-0 mt-0.5">
                {currentMembership.membershipPlan} · {currentMembership.membershipId}
              </h2>
            </div>

            {(() => {
              const info = getMembershipStatus(
                currentMembership.joiningDate,
                currentMembership.expiryDate,
                today,
              );
              return (
                <span
                  className={`inline-flex items-center rounded-full border px-3 py-1 text-[0.76rem] font-semibold ${CARD_STATUS_BADGE[info.status]}`}
                >
                  {info.label}
                </span>
              );
            })()}
          </div>

          <div className="grid grid-cols-1 min-[900px]:grid-cols-12 gap-6 items-center">
            <div className="min-[900px]:col-span-7">
              <button
                type="button"
                onClick={() => onOpenMembershipCard(currentMembership)}
                className="block w-full text-left rounded-[18px] transition-transform duration-300 hover:scale-[1.01] focus-visible:outline-2 focus-visible:outline-purple"
              >
                <MembershipCard record={currentMembership} />
              </button>
            </div>

            <div className="min-[900px]:col-span-5 space-y-4">
              <dl className="grid grid-cols-2 gap-3 rounded-2xl bg-[#faf5fc] border border-[#eadced] p-4 text-[0.86rem]">
                <div>
                  <dt className="text-[0.7rem] uppercase tracking-[0.12em] text-purple-soft font-semibold">
                    Discount
                  </dt>
                  <dd className="font-semibold text-purple mt-0.5 tabular-nums">
                    {currentMembership.discountPercentage}% off
                  </dd>
                </div>
                <div>
                  <dt className="text-[0.7rem] uppercase tracking-[0.12em] text-purple-soft font-semibold">
                    Fee Paid
                  </dt>
                  <dd className="font-semibold text-heading mt-0.5 tabular-nums">
                    {formatCurrency(currentMembership.membershipPrice)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[0.7rem] uppercase tracking-[0.12em] text-purple-soft font-semibold">
                    Valid From
                  </dt>
                  <dd className="font-medium text-heading mt-0.5 tabular-nums">
                    {formatCardDate(currentMembership.joiningDate)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[0.7rem] uppercase tracking-[0.12em] text-purple-soft font-semibold">
                    Valid Until
                  </dt>
                  <dd className="font-medium text-heading mt-0.5 tabular-nums">
                    {formatCardDate(currentMembership.expiryDate)}
                  </dd>
                </div>
              </dl>

              <button
                type="button"
                onClick={() => onOpenMembershipCard(currentMembership)}
                className="btn-primary hero-cta-sheen w-full min-h-[46px] text-[0.9rem]"
              >
                Preview, Download &amp; Share Card →
              </button>

              {customerMemberships.length > 1 && (
                <div className="pt-2 border-t border-[#efe4f2]">
                  <p className="text-[0.72rem] uppercase tracking-[0.14em] font-bold text-purple-soft mb-2">
                    Membership History ({customerMemberships.length})
                  </p>
                  <ul className="space-y-1.5 text-[0.82rem]">
                    {customerMemberships.map((rec) => {
                      const info = getMembershipStatus(rec.joiningDate, rec.expiryDate, today);
                      return (
                        <li
                          key={rec.membershipId}
                          className="flex items-center justify-between gap-2 rounded-xl bg-[#fcf9fd] border border-[#eee3f2] px-3 py-2"
                        >
                          <span className="truncate text-heading">
                            <strong className="tabular-nums">{rec.membershipId}</strong> ·{' '}
                            {rec.membershipPlan} ({info.status})
                          </span>
                          <button
                            type="button"
                            onClick={() => onOpenMembershipCard(rec)}
                            className="text-purple font-medium underline underline-offset-4 shrink-0"
                          >
                            View
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Complete Tabbed History Sheet */}
      <section className="mt-6 rounded-[24px] bg-white border border-[#ece0ef] shadow-[0_14px_34px_-22px_rgba(54,24,63,0.16)] overflow-hidden">
        {/* Underline Tabs */}
        <div className="flex flex-wrap items-center gap-3 min-[640px]:gap-6 px-5 pt-3 border-b border-[#efe4f2] bg-[#fcf9fd]" role="tablist" aria-label="Customer history views">
          {(
            [
              { key: 'timeline', label: 'Complete timeline', count: timeline.length },
              { key: 'bills', label: 'Bills', count: customerBills.length },
              { key: 'appointments', label: 'Appointments', count: customerVisits.length },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.key)}
                className={`relative pb-3 pt-1 px-1 text-[0.9rem] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                  active ? 'text-purple font-semibold' : 'text-purple-soft hover:text-heading'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`text-[0.72rem] tabular-nums rounded-full px-1.5 py-px ${
                    active ? 'bg-purple text-white' : 'bg-[#f1e6f5] text-purple-soft'
                  }`}
                >
                  {tab.count}
                </span>
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 inset-x-0 h-[2.5px] rounded-full bg-purple"
                  />
                )}
              </button>
            );
          })}
        </div>

        <div key={activeTab} className="anim-desk-enter">
          {activeTab === 'timeline' && (
            timeline.length === 0 ? (
              <p className="px-6 py-12 text-center text-purple-soft">
                No history recorded for this customer yet.
              </p>
            ) : (
              <ul className="divide-y divide-[#f2eaf5]">
                {timeline.map((event, idx) => {
                  if (event.kind === 'bill') {
                    const b = event.bill;
                    const saved = b.discount + b.special;
                    return (
                      <li
                        key={`bill-${b.number}`}
                        style={{ animationDelay: `${idx * 35}ms` }}
                        className="anim-desk-enter flex flex-col min-[720px]:flex-row min-[720px]:items-center justify-between gap-3 px-6 py-4 hover:bg-[#fcf8fd] transition-colors"
                      >
                        <div className="flex items-start gap-4 min-w-0">
                          <span className="w-9 h-9 rounded-full bg-[#f5e7fa] text-purple grid place-items-center shrink-0 mt-0.5">
                            <svg className="w-[17px] h-[17px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M4 3v18l3-2 2.5 2 2.5-2 2.5 2 2.5-2 3 2V3l-3 2-2.5-2-2.5 2L9.5 3 7 5 4 3z" />
                              <path d="M8 9h8M8 13h5" />
                            </svg>
                          </span>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-[0.72rem] uppercase tracking-[0.12em] font-bold text-purple">
                                Bill paid · {b.number}
                              </span>
                              <span className="text-[0.78rem] text-purple-soft">
                                {formatDateLabel(b.day)} · {b.payment}
                              </span>
                            </div>
                            <p className="font-medium text-[0.98rem] text-heading mt-0.5">
                              {b.items.map((it) => `${it.name}${it.qty > 1 ? ` × ${it.qty}` : ''}`).join(', ')}
                            </p>
                            {saved > 0 && (
                              <p className="text-[0.8rem] text-emerald-700 mt-0.5 tabular-nums">
                                Saved {formatCurrency(saved)}
                                {b.rate > 0 ? ` (${b.rate}% membership)` : ''}
                                {b.offer > 0 ? ` + ${b.offer}% offer` : ''}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center justify-between min-[720px]:justify-end gap-4 pl-[52px] min-[720px]:pl-0 shrink-0">
                          <strong className="text-[1.08rem] text-heading tabular-nums">
                            {formatCurrency(b.total)}
                          </strong>
                          <button
                            type="button"
                            onClick={() => onViewReceipt(event.billIndex)}
                            className="rounded-full bg-[#f5e7fa] hover:bg-purple hover:text-white text-purple px-3.5 py-1.5 text-[0.82rem] font-medium transition-colors"
                          >
                            View receipt
                          </button>
                        </div>
                      </li>
                    );
                  }

                  if (event.kind === 'appointment') {
                    const v = event.visit;
                    return (
                      <li
                        key={`visit-${event.visitIndex}`}
                        style={{ animationDelay: `${idx * 35}ms` }}
                        className="anim-desk-enter flex flex-col min-[720px]:flex-row min-[720px]:items-center justify-between gap-3 px-6 py-4 hover:bg-[#fcf8fd] transition-colors"
                      >
                        <div className="flex items-start gap-4 min-w-0">
                          <span className="w-9 h-9 rounded-full bg-[#fef5e4] text-[#9b6514] grid place-items-center shrink-0 mt-0.5">
                            <svg className="w-[17px] h-[17px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <rect x="3" y="5" width="18" height="16" rx="3" />
                              <path d="M8 3v4M16 3v4M3 10h18" />
                            </svg>
                          </span>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-[0.72rem] uppercase tracking-[0.12em] font-bold text-[#9b6514]">
                                Appointment
                              </span>
                              <span className="text-[0.78rem] text-purple-soft">
                                {formatDateLabel(v.day)} at {v.time}
                              </span>
                            </div>
                            <p className="font-medium text-[0.98rem] text-heading mt-0.5">
                              {v.service}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between min-[720px]:justify-end gap-3 pl-[52px] min-[720px]:pl-0 shrink-0">
                          <select
                            aria-label="Appointment status"
                            disabled={v.billed != null}
                            value={v.status}
                            onChange={(e) =>
                              onStatusChange(event.visitIndex, e.target.value as AppointmentStatus)
                            }
                            className="field-input w-auto py-1.5 pl-3 pr-8 rounded-full text-[0.82rem] font-medium"
                          >
                            {APPOINTMENT_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>

                          {v.billed != null ? (
                            <button
                              type="button"
                              onClick={() => onViewReceipt(v.billed!)}
                              className="text-[0.82rem] text-purple font-medium underline underline-offset-4 whitespace-nowrap"
                            >
                              View bill
                            </button>
                          ) : v.status === 'Cancelled' ? null : (
                            <button
                              type="button"
                              onClick={() => onBillVisit(event.visitIndex)}
                              className="btn-primary min-h-[34px] px-3.5 py-1 text-[0.82rem] rounded-full"
                            >
                              Bill visit
                            </button>
                          )}
                        </div>
                      </li>
                    );
                  }

                  return (
                    <li
                      key="membership-start"
                      style={{ animationDelay: `${idx * 35}ms` }}
                      className="anim-desk-enter flex items-center gap-4 px-6 py-4 bg-[#fdfaf4]"
                    >
                      <span className="w-9 h-9 rounded-full bg-[#faeccb] text-[#9b6514] grid place-items-center shrink-0">
                        <svg className="w-[17px] h-[17px]" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                          <path d="M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01L12 2z" />
                        </svg>
                      </span>
                      <div>
                        <p className="text-[0.72rem] uppercase tracking-[0.12em] font-bold text-[#9b6514]">
                          Membership activated
                        </p>
                        <p className="font-medium text-[0.96rem] text-heading mt-0.5">
                          {event.plan} Plan · Valid {formatDateLabel(event.start)} to{' '}
                          {formatDateLabel(validThroughDate(event.start))}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )
          )}

          {activeTab === 'bills' && (
            <div className="p-5 min-[681px]:p-6">
              <BillsTable
                list={customerBills}
                allBills={bills}
                people={people}
                onOpenProfile={onOpenProfile}
                onViewReceipt={onViewReceipt}
              />
            </div>
          )}

          {activeTab === 'appointments' && (
            <div className="p-5 min-[681px]:p-6">
              <AgendaTable
                list={customerVisits}
                allVisits={visits}
                people={people}
                onOpenProfile={onOpenProfile}
                onStatusChange={onStatusChange}
                onBillVisit={onBillVisit}
                onViewReceipt={onViewReceipt}
              />
            </div>
          )}
        </div>
      </section>
    </>
  );
}
