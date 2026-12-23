import { useMemo } from 'react';
import { formatCurrency, formatDateLabel } from '../../utils/format';
import { APPOINTMENT_STATUSES, isPlanActive } from './deskHelpers';
import type { Appointment, AppointmentStatus, Bill, Customer, DeskView } from './types';

interface DeskOverviewProps {
  today: string;
  people: Customer[];
  visits: Appointment[];
  bills: Bill[];
  onGo: (view: DeskView) => void;
  onNewBill: () => void;
  onAddAppointment: () => void;
  onAddCustomer: () => void;
  onOpenProfile: (customerId: number) => void;
  onStatusChange: (visitIndex: number, status: AppointmentStatus) => void;
  onBillVisit: (visitIndex: number) => void;
  onViewReceipt: (billIndex: number) => void;
}

function getGreetingIST(): string {
  try {
    const hour = Number(
      new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        hour12: false,
      }).format(new Date()),
    );
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  } catch {
    return 'Welcome back';
  }
}

const STATUS_DOT: Record<AppointmentStatus, string> = {
  Requested: 'bg-amber-500',
  Confirmed: 'bg-purple',
  Completed: 'bg-emerald-500',
  Cancelled: 'bg-rose-400',
};

const PAYMENT_COLORS = {
  UPI: { bar: 'bg-purple', dot: 'bg-purple', label: 'UPI', badge: 'bg-[#f4e6f8] text-purple border-[#e1c6ea]' },
  Cash: { bar: 'bg-emerald-500', dot: 'bg-emerald-500', label: 'Cash', badge: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  Card: { bar: 'bg-gold', dot: 'bg-gold', label: 'Card', badge: 'bg-[#fef5e4] text-[#946010] border-[#efd69e]' },
} as const;

export function DeskOverview({
  today,
  people,
  visits,
  bills,
  onGo,
  onNewBill,
  onAddAppointment,
  onAddCustomer,
  onOpenProfile,
  onStatusChange,
  onBillVisit,
  onViewReceipt,
}: DeskOverviewProps) {
  const analytics = useMemo(() => {
    const dailyBills = bills.filter((b) => b.day === today);
    const todayVisits = visits
      .filter((v) => v.day === today)
      .sort((a, b) => a.time.localeCompare(b.time));

    const salesToday = dailyBills.reduce((sum, b) => sum + b.total, 0);
    const totalRevenue = bills.reduce((sum, b) => sum + b.total, 0);
    const totalDiscounts = bills.reduce((sum, b) => sum + b.discount + b.special, 0);
    const avgBill = bills.length > 0 ? totalRevenue / bills.length : 0;

    const bookedToday = todayVisits.filter((v) => v.status !== 'Cancelled').length;
    const completedToday = todayVisits.filter((v) => v.status === 'Completed').length;
    const requestedToday = todayVisits.filter((v) => v.status === 'Requested').length;

    const activeMembers = people.filter((c) => isPlanActive(c, today)).length;

    // Payment method totals
    const byPayment = {
      UPI: bills.filter((b) => b.payment === 'UPI').reduce((s, b) => s + b.total, 0),
      Cash: bills.filter((b) => b.payment === 'Cash').reduce((s, b) => s + b.total, 0),
      Card: bills.filter((b) => b.payment === 'Card').reduce((s, b) => s + b.total, 0),
    };

    // Top services ranked by revenue
    const svcMap = new Map<string, { qty: number; rev: number }>();
    for (const b of bills) {
      for (const item of b.items) {
        const cur = svcMap.get(item.name) ?? { qty: 0, rev: 0 };
        cur.qty += item.qty;
        cur.rev += item.qty * item.price;
        svcMap.set(item.name, cur);
      }
    }
    const topServices = Array.from(svcMap.entries())
      .map(([name, val]) => ({ name, ...val }))
      .sort((a, b) => b.rev - a.rev)
      .slice(0, 4);

    // Membership donut segments
    const plans = [
      { key: 'Platinum', label: 'Platinum (20%)', count: people.filter((c) => c.plan === 'Platinum').length, color: '#7d7393' },
      { key: 'Gold', label: 'Gold (15%)', count: people.filter((c) => c.plan === 'Gold').length, color: '#c79750' },
      { key: 'Silver', label: 'Silver (10%)', count: people.filter((c) => c.plan === 'Silver').length, color: '#9ca3af' },
      { key: 'None', label: 'No plan', count: people.filter((c) => c.plan === 'None').length, color: '#e5d4eb' },
    ];

    return {
      dailyBills,
      todayVisits,
      salesToday,
      totalRevenue,
      totalDiscounts,
      avgBill,
      bookedToday,
      completedToday,
      requestedToday,
      activeMembers,
      byPayment,
      topServices,
      plans,
    };
  }, [today, people, visits, bills]);

  const maxSvcRev = Math.max(1, ...analytics.topServices.map((s) => s.rev));
  const totalPayBase = Math.max(1, analytics.totalRevenue);
  const memberPct = people.length > 0 ? Math.round((analytics.activeMembers / people.length) * 100) : 0;
  const visitDonePct =
    analytics.bookedToday > 0
      ? Math.round((analytics.completedToday / analytics.bookedToday) * 100)
      : 0;
  const todaySharePct =
    analytics.totalRevenue > 0
      ? Math.min(100, Math.round((analytics.salesToday / analytics.totalRevenue) * 100))
      : 0;

  // SVG Donut ring geometry
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const totalPeople = Math.max(1, people.length);
  let cumulative = 0;

  return (
    <div className="space-y-6">
      {/* Velvet-Plum Welcome Command Banner */}
      <section className="relative isolate overflow-hidden rounded-[26px] bg-gradient-to-br from-[#2f0642] via-[#4d0c68] to-[#2c053d] text-white px-6 py-7 min-[761px]:px-9 min-[761px]:py-8 shadow-[0_22px_50px_-20px_rgba(47,6,66,0.45)]">
        <div
          aria-hidden="true"
          className="anim-hero-orb-a pointer-events-none absolute -right-16 -top-16 w-[240px] h-[240px] rounded-full bg-[#d4af70]/22 blur-3xl z-[-1]"
        />
        <div
          aria-hidden="true"
          className="anim-hero-orb-b pointer-events-none absolute left-[28%] -bottom-20 w-[220px] h-[220px] rounded-full bg-[#a64ac9]/25 blur-3xl z-[-1]"
        />

        <div className="flex flex-col min-[920px]:flex-row min-[920px]:items-center justify-between gap-6">
          <div className="max-w-[580px]">
            <p className="inline-flex items-center gap-2 text-[0.74rem] uppercase tracking-[0.2em] font-bold text-[#f4dcab]">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" aria-hidden="true" />
              {getGreetingIST()} · {formatDateLabel(today)}
            </p>
            <h1 className="text-[clamp(2.2rem,3.6vw,3.1rem)] leading-[1.04] mt-2 text-white">
              Today at <em className="text-[#f6dfa8] italic">Bella Beauty</em>
            </h1>
            <p className="mt-2 text-[0.94rem] text-white/80 leading-relaxed">
              {analytics.bookedToday} visit{analytics.bookedToday === 1 ? '' : 's'} scheduled today
              {analytics.requestedToday > 0 ? ` (${analytics.requestedToday} pending confirmation)` : ''}
              {' · '}
              <strong className="text-white font-semibold">{formatCurrency(analytics.salesToday)}</strong>{' '}
              collected · {analytics.activeMembers} active member{analytics.activeMembers === 1 ? '' : 's'}.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onNewBill}
              className="btn-primary hero-cta-sheen !bg-none !bg-paper !text-purple-deep hover:!bg-white min-h-[44px] px-5 py-2 text-[0.9rem] font-medium shadow-md"
            >
              + New bill
            </button>
            <button
              type="button"
              onClick={onAddAppointment}
              className="btn-ghost !text-white !border-white/30 !bg-white/10 hover:!bg-white/20 min-h-[44px] px-4 py-2 text-[0.88rem]"
            >
              + Appointment
            </button>
            <button
              type="button"
              onClick={onAddCustomer}
              className="btn-ghost !text-white !border-white/30 !bg-white/10 hover:!bg-white/20 min-h-[44px] px-4 py-2 text-[0.88rem]"
            >
              + Customer
            </button>
          </div>
        </div>
      </section>

      {/* 4 Sleek KPI Tiles with Progress Indicators */}
      <div className="grid grid-cols-1 min-[560px]:grid-cols-2 min-[1180px]:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onGo('Bills')}
          className="group bg-white border border-[#ece0ef] rounded-[22px] p-5 text-left shadow-[0_10px_26px_-18px_rgba(54,24,63,0.14)] transition-all duration-250 hover:-translate-y-1 hover:border-purple/35"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[0.74rem] uppercase tracking-[0.14em] font-bold text-purple-kicker">
              Sales today
            </span>
            <span className="text-[0.74rem] font-medium text-purple bg-[#f5e7fa] rounded-full px-2 py-0.5 tabular-nums">
              {analytics.dailyBills.length} bill{analytics.dailyBills.length === 1 ? '' : 's'}
            </span>
          </div>
          <p className="font-display text-[2.25rem] leading-none text-heading mt-3 tabular-nums">
            {formatCurrency(analytics.salesToday)}
          </p>
          <div className="mt-3.5 h-1.5 rounded-full bg-[#f3eaf6] overflow-hidden">
            <div
              style={{ width: `${todaySharePct}%` }}
              className="h-full rounded-full bg-gradient-to-r from-purple to-[#9b2cc4] transition-all duration-500"
            />
          </div>
          <p className="text-[0.76rem] text-purple-soft mt-1.5">
            {todaySharePct}% of total revenue
          </p>
        </button>

        <button
          type="button"
          onClick={() => onGo('Bills')}
          className="group bg-white border border-[#ece0ef] rounded-[22px] p-5 text-left shadow-[0_10px_26px_-18px_rgba(54,24,63,0.14)] transition-all duration-250 hover:-translate-y-1 hover:border-purple/35"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[0.74rem] uppercase tracking-[0.14em] font-bold text-purple-kicker">
              Total revenue
            </span>
            <span className="text-[0.74rem] font-medium text-emerald-700 bg-emerald-50 rounded-full px-2 py-0.5 tabular-nums">
              −{formatCurrency(analytics.totalDiscounts)} off
            </span>
          </div>
          <p className="font-display text-[2.25rem] leading-none text-purple mt-3 tabular-nums">
            {formatCurrency(analytics.totalRevenue)}
          </p>
          <p className="text-[0.8rem] text-purple-soft mt-4 tabular-nums">
            Avg. bill <strong className="text-heading">{formatCurrency(analytics.avgBill)}</strong> · {bills.length} total
          </p>
        </button>

        <button
          type="button"
          onClick={() => onGo('Appointments')}
          className="group bg-white border border-[#ece0ef] rounded-[22px] p-5 text-left shadow-[0_10px_26px_-18px_rgba(54,24,63,0.14)] transition-all duration-250 hover:-translate-y-1 hover:border-purple/35"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[0.74rem] uppercase tracking-[0.14em] font-bold text-purple-kicker">
              Today’s visits
            </span>
            <span className="text-[0.74rem] font-medium text-[#946010] bg-[#fef5e4] rounded-full px-2 py-0.5 tabular-nums">
              {analytics.requestedToday} pending
            </span>
          </div>
          <p className="font-display text-[2.25rem] leading-none text-heading mt-3 tabular-nums">
            {analytics.bookedToday}
          </p>
          <div className="mt-3.5 h-1.5 rounded-full bg-[#f3eaf6] overflow-hidden">
            <div
              style={{ width: `${visitDonePct}%` }}
              className="h-full rounded-full bg-emerald-500 transition-all duration-500"
            />
          </div>
          <p className="text-[0.76rem] text-purple-soft mt-1.5">
            {analytics.completedToday} completed ({visitDonePct}%)
          </p>
        </button>

        <button
          type="button"
          onClick={() => onGo('Customers')}
          className="group bg-white border border-[#ece0ef] rounded-[22px] p-5 text-left shadow-[0_10px_26px_-18px_rgba(54,24,63,0.14)] transition-all duration-250 hover:-translate-y-1 hover:border-purple/35"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[0.74rem] uppercase tracking-[0.14em] font-bold text-purple-kicker">
              Active members
            </span>
            <span className="text-[0.74rem] font-medium text-purple bg-[#f5e7fa] rounded-full px-2 py-0.5 tabular-nums">
              {people.length} total
            </span>
          </div>
          <p className="font-display text-[2.25rem] leading-none text-heading mt-3 tabular-nums">
            {analytics.activeMembers}
          </p>
          <div className="mt-3.5 h-1.5 rounded-full bg-[#f3eaf6] overflow-hidden">
            <div
              style={{ width: `${memberPct}%` }}
              className="h-full rounded-full bg-gradient-to-r from-[#d4af70] to-[#a9782f] transition-all duration-500"
            />
          </div>
          <p className="text-[0.76rem] text-purple-soft mt-1.5">
            {memberPct}% of guests on a plan
          </p>
        </button>
      </div>

      {/* Live Visual Insights Row: Payment Breakdown + Top Services | Membership Donut */}
      <div className="grid grid-cols-1 min-[1100px]:grid-cols-12 gap-5 items-stretch">
        {/* Payment Mix & Top Services */}
        <section className="min-[1100px]:col-span-7 bg-white border border-[#ece0ef] rounded-[24px] p-5 min-[681px]:p-6 shadow-[0_12px_28px_-20px_rgba(54,24,63,0.14)] flex flex-col justify-between gap-6">
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <h2 className="text-[1.65rem] leading-snug text-heading m-0">
                Revenue by payment
              </h2>
              <span className="text-[0.8rem] text-purple-soft tabular-nums">
                Total {formatCurrency(analytics.totalRevenue)}
              </span>
            </div>

            {/* Stacked Horizontal Bar */}
            <div className="flex h-3 w-full rounded-full overflow-hidden bg-[#f4ecf7]">
              {(['UPI', 'Cash', 'Card'] as const).map((pm) => {
                const amount = analytics.byPayment[pm];
                if (amount <= 0) return null;
                const widthPct = (amount / totalPayBase) * 100;
                return (
                  <div
                    key={pm}
                    style={{ width: `${widthPct}%` }}
                    className={`${PAYMENT_COLORS[pm].bar} transition-all duration-500`}
                    title={`${pm}: ${formatCurrency(amount)}`}
                  />
                );
              })}
            </div>

            <div className="flex flex-wrap gap-x-6 gap-y-2 mt-3 text-[0.84rem]">
              {(['UPI', 'Cash', 'Card'] as const).map((pm) => (
                <span key={pm} className="inline-flex items-center gap-2 text-purple-muted">
                  <span className={`w-2.5 h-2.5 rounded-full ${PAYMENT_COLORS[pm].dot}`} aria-hidden="true" />
                  <span>{pm}:</span>
                  <strong className="text-heading tabular-nums">
                    {formatCurrency(analytics.byPayment[pm])}
                  </strong>
                </span>
              ))}
            </div>
          </div>

          <div className="pt-5 border-t border-[#f2eaf5]">
            <h3 className="text-[1.35rem] leading-snug text-heading m-0 mb-3">
              Top services billed
            </h3>
            {analytics.topServices.length === 0 ? (
              <p className="text-[0.88rem] text-purple-soft">No services billed yet.</p>
            ) : (
              <div className="space-y-3">
                {analytics.topServices.map((svc) => {
                  const pct = Math.max(8, Math.round((svc.rev / maxSvcRev) * 100));
                  return (
                    <div key={svc.name}>
                      <div className="flex items-center justify-between gap-2 text-[0.86rem] mb-1">
                        <span className="text-heading font-medium truncate">
                          {svc.name}{' '}
                          <span className="text-purple-soft font-normal">×{svc.qty}</span>
                        </span>
                        <strong className="text-purple tabular-nums shrink-0">
                          {formatCurrency(svc.rev)}
                        </strong>
                      </div>
                      <div className="h-2 rounded-full bg-[#f5eef8] overflow-hidden">
                        <div
                          style={{ width: `${pct}%` }}
                          className="h-full rounded-full bg-gradient-to-r from-[#7b1d9b] to-[#d4af70] transition-all duration-500"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Membership Mix SVG Donut Chart */}
        <section className="min-[1100px]:col-span-5 bg-white border border-[#ece0ef] rounded-[24px] p-5 min-[681px]:p-6 shadow-[0_12px_28px_-20px_rgba(54,24,63,0.14)] flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="text-[1.65rem] leading-snug text-heading m-0">
              Membership mix
            </h2>
            <button
              type="button"
              onClick={() => onGo('Customers')}
              className="text-[0.84rem] text-purple hover:underline underline-offset-4"
            >
              Directory →
            </button>
          </div>

          <div className="flex flex-col min-[460px]:flex-row items-center justify-center gap-6 my-auto">
            {/* Pure SVG Donut */}
            <div className="relative w-[144px] h-[144px] shrink-0">
              <svg viewBox="0 0 132 132" className="w-full h-full -rotate-90" aria-hidden="true">
                <circle
                  cx="66"
                  cy="66"
                  r={radius}
                  fill="none"
                  stroke="#f4ecf7"
                  strokeWidth="16"
                />
                {analytics.plans.map((p) => {
                  if (p.count <= 0) return null;
                  const segLen = (p.count / totalPeople) * circumference;
                  const dashOffset = -cumulative;
                  cumulative += segLen;
                  return (
                    <circle
                      key={p.key}
                      cx="66"
                      cy="66"
                      r={radius}
                      fill="none"
                      stroke={p.color}
                      strokeWidth="16"
                      strokeDasharray={`${segLen} ${circumference}`}
                      strokeDashoffset={dashOffset}
                      className="transition-all duration-500"
                    />
                  );
                })}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <strong className="font-display text-[2rem] leading-none text-heading tabular-nums">
                  {people.length}
                </strong>
                <span className="text-[0.7rem] uppercase tracking-[0.14em] text-purple-soft mt-0.5">
                  Guests
                </span>
              </div>
            </div>

            <ul className="space-y-2.5 w-full max-w-[200px]">
              {analytics.plans.map((p) => (
                <li key={p.key} className="flex items-center justify-between gap-2 text-[0.86rem]">
                  <span className="inline-flex items-center gap-2 text-[#4a3250]">
                    <span
                      style={{ backgroundColor: p.color }}
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      aria-hidden="true"
                    />
                    {p.label}
                  </span>
                  <strong className="text-heading tabular-nums">{p.count}</strong>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>

      {/* Unified Today's Schedule Ledger */}
      <section className="rounded-[24px] bg-white border border-[#ece0ef] shadow-[0_12px_28px_-20px_rgba(54,24,63,0.14)] overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-[#efe4f2] bg-[#fcf9fd]">
          <div>
            <h2 className="text-[1.65rem] leading-snug text-heading m-0">
              Today’s schedule
            </h2>
            <p className="text-[0.82rem] text-purple-soft">
              {analytics.todayVisits.length} visit{analytics.todayVisits.length === 1 ? '' : 's'} booked for {formatDateLabel(today)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onGo('Appointments')}
            className="text-[0.86rem] font-medium text-purple hover:underline underline-offset-4"
          >
            Full agenda ({visits.length}) →
          </button>
        </div>

        {analytics.todayVisits.length === 0 ? (
          <div className="px-6 py-10 text-center">
            <p className="text-[0.94rem] text-purple-soft">No appointments scheduled for today.</p>
            <button
              type="button"
              onClick={onAddAppointment}
              className="mt-3 text-[0.86rem] font-medium text-purple underline underline-offset-4"
            >
              + Book an appointment
            </button>
          </div>
        ) : (
          <ul className="divide-y divide-[#f3ebf6]">
            {analytics.todayVisits.map((visit) => {
              const visitIndex = visits.indexOf(visit);
              const customer = people[visit.id];
              return (
                <li
                  key={`${visitIndex}-${visit.time}`}
                  className="flex flex-col min-[720px]:flex-row min-[720px]:items-center justify-between gap-3 px-6 py-4 hover:bg-[#fcf8fd] transition-colors"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <span className="w-[56px] font-medium text-heading tabular-nums shrink-0">
                      {visit.time}
                    </span>
                    <span
                      className={`w-2.5 h-2.5 rounded-full shrink-0 ${STATUS_DOT[visit.status]}`}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => onOpenProfile(visit.id)}
                        className="font-medium text-heading hover:text-purple transition-colors text-left"
                      >
                        {customer?.name ?? 'Unknown guest'}
                      </button>
                      <p className="text-[0.84rem] text-purple-soft truncate">{visit.service}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between min-[720px]:justify-end gap-2.5 pl-[82px] min-[720px]:pl-0 shrink-0">
                    <select
                      aria-label="Appointment status"
                      disabled={visit.billed != null}
                      value={visit.status}
                      onChange={(e) =>
                        onStatusChange(visitIndex, e.target.value as AppointmentStatus)
                      }
                      className="field-input w-auto py-1.5 pl-3 pr-8 rounded-full text-[0.82rem]"
                    >
                      {APPOINTMENT_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>

                    {visit.billed != null ? (
                      <button
                        type="button"
                        onClick={() => onViewReceipt(visit.billed!)}
                        className="rounded-full bg-[#f5e7fa] hover:bg-purple hover:text-white text-purple px-3.5 py-1.5 text-[0.82rem] font-medium transition-colors"
                      >
                        View bill
                      </button>
                    ) : visit.status === 'Cancelled' ? null : (
                      <button
                        type="button"
                        onClick={() => onBillVisit(visitIndex)}
                        className="btn-primary min-h-[34px] px-3.5 py-1 text-[0.82rem] rounded-full"
                      >
                        Bill visit
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Compact Recent Bills Ledger */}
      <section className="rounded-[24px] bg-white border border-[#ece0ef] shadow-[0_12px_28px_-20px_rgba(54,24,63,0.14)] overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-[#efe4f2] bg-[#fcf9fd]">
          <h2 className="text-[1.65rem] leading-snug text-heading m-0">Recent bills</h2>
          <button
            type="button"
            onClick={() => onGo('Bills')}
            className="text-[0.86rem] font-medium text-purple hover:underline underline-offset-4"
          >
            All bills ({bills.length}) →
          </button>
        </div>

        <ul className="divide-y divide-[#f3ebf6]">
          {[...bills]
            .reverse()
            .slice(0, 5)
            .map((bill) => {
              const billIndex = bills.indexOf(bill);
              return (
                <li
                  key={bill.number}
                  className="flex flex-col min-[680px]:flex-row min-[680px]:items-center justify-between gap-2.5 px-6 py-3.5 hover:bg-[#fcf8fd] transition-colors"
                >
                  <div className="min-w-0 flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                    <span className="font-medium text-purple text-[0.88rem] tabular-nums">
                      {bill.number}
                    </span>
                    <button
                      type="button"
                      onClick={() => onOpenProfile(bill.id)}
                      className="font-medium text-heading hover:text-purple"
                    >
                      {people[bill.id]?.name ?? bill.customer.name}
                    </button>
                    <span className="text-[0.84rem] text-purple-soft truncate max-w-[300px]">
                      {bill.items.map((it) => it.name).join(', ')}
                    </span>
                  </div>

                  <div className="flex items-center justify-between min-[680px]:justify-end gap-3 shrink-0">
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[0.72rem] font-semibold ${PAYMENT_COLORS[bill.payment].badge}`}
                    >
                      {bill.payment}
                    </span>
                    <strong className="text-heading tabular-nums min-w-[72px] text-right">
                      {formatCurrency(bill.total)}
                    </strong>
                    <button
                      type="button"
                      onClick={() => onViewReceipt(billIndex)}
                      className="rounded-full bg-[#f5e7fa] hover:bg-purple hover:text-white text-purple px-3 py-1 text-[0.8rem] font-medium transition-colors"
                    >
                      Receipt
                    </button>
                  </div>
                </li>
              );
            })}
        </ul>
      </section>
    </div>
  );
}
