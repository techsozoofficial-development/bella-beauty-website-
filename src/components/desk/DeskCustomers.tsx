import { useMemo, useState } from 'react';
import { formatCurrency, formatDateLabel, validThroughDate } from '../../utils/format';
import { formatMemberStatus, isPlanActive } from './deskHelpers';
import type { Appointment, Bill, Customer, PlanName } from './types';

interface DeskCustomersProps {
  today: string;
  people: Customer[];
  visits: Appointment[];
  bills: Bill[];
  onAddCustomer: () => void;
  onEditCustomer: (customerId: number) => void;
  onOpenProfile: (customerId: number) => void;
  onNewBill: (customerId: number) => void;
  onViewReceipt: (billIndex: number) => void;
}

type SegmentFilter = 'All' | 'Members' | 'Repeat' | 'NoPlan';
type SortKey = 'name' | 'visits' | 'spend';

const PLAN_DOT: Record<PlanName, string> = {
  Platinum: 'bg-[#7d7393]',
  Gold: 'bg-[#c79750]',
  Silver: 'bg-[#9497a3]',
  None: 'bg-[#d9c3df]',
};

const PLAN_CHIP: Record<PlanName, string> = {
  Platinum: 'bg-[#f0edf5] text-[#4c425f] border-[#cfc7de]',
  Gold: 'bg-[#fef6e4] text-[#946010] border-[#efd69e]',
  Silver: 'bg-[#f2f3f6] text-[#4f525c] border-[#d3d5dc]',
  None: 'bg-[#faf6fb] text-[#75627b] border-[#e7dceb]',
};

function SearchIcon() {
  return (
    <svg className="w-[17px] h-[17px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

export function DeskCustomers({
  today,
  people,
  visits,
  bills,
  onAddCustomer,
  onEditCustomer,
  onOpenProfile,
  onNewBill,
  onViewReceipt,
}: DeskCustomersProps) {
  const [query, setQuery] = useState('');
  const [segment, setSegment] = useState<SegmentFilter>('All');
  const [sortKey, setSortKey] = useState<SortKey>('name');
  const [selectedId, setSelectedId] = useState<number>(0);

  const enriched = useMemo(() => {
    return people.map((customer, id) => {
      const customerBills = bills.filter((b) => b.id === id);
      const customerVisits = visits
        .filter((v) => v.id === id)
        .sort((a, b) => `${a.day}${a.time}`.localeCompare(`${b.day}${b.time}`));
      const totalSpend = customerBills.reduce((sum, b) => sum + b.total, 0);
      const lastBill = customerBills.at(-1);
      return {
        customer,
        id,
        bills: customerBills,
        visits: customerVisits,
        visitsCount: customerBills.length,
        totalSpend,
        lastVisitDay: lastBill?.day ?? null,
        activeMember: isPlanActive(customer, today),
      };
    });
  }, [people, visits, bills, today]);

  const counts = useMemo(
    () => ({
      All: enriched.length,
      Members: enriched.filter((e) => e.activeMember).length,
      Repeat: enriched.filter((e) => e.visitsCount >= 2).length,
      NoPlan: enriched.filter((e) => e.customer.plan === 'None').length,
    }),
    [enriched],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = enriched.filter(({ customer, activeMember, visitsCount }) => {
      if (segment === 'Members' && !activeMember) return false;
      if (segment === 'Repeat' && visitsCount < 2) return false;
      if (segment === 'NoPlan' && customer.plan !== 'None') return false;
      if (q) {
        const hay = `${customer.name} ${customer.phone} ${customer.wa} ${customer.plan}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortKey === 'visits') return b.visitsCount - a.visitsCount;
      if (sortKey === 'spend') return b.totalSpend - a.totalSpend;
      return a.customer.name.localeCompare(b.customer.name);
    });
  }, [enriched, query, segment, sortKey]);

  const activeEntry =
    filtered.find((item) => item.id === selectedId) ?? filtered[0] ?? null;

  return (
    <>
      {/* Clean Header */}
      <div className="flex flex-col min-[700px]:flex-row min-[700px]:items-end justify-between gap-4">
        <div>
          <p className="text-[0.78rem] uppercase tracking-[0.18em] font-bold text-purple-kicker">
            Client Directory
          </p>
          <h1 className="text-[clamp(2.4rem,4vw,3.5rem)] mt-1 leading-[1.02] text-heading">
            Salon <em className="text-purple-em italic">customers</em>
          </h1>
        </div>

        <button
          type="button"
          onClick={onAddCustomer}
          className="btn-primary hero-cta-sheen self-start min-[700px]:self-auto min-h-[44px] px-5 py-2 text-[0.92rem]"
        >
          + Add customer
        </button>
      </div>

      {/* Unified Master-Detail Split Directory (no card grid!) */}
      <section className="mt-6 rounded-[24px] bg-white border border-[#ece0ef] shadow-[0_14px_34px_-22px_rgba(54,24,63,0.16)] overflow-hidden">
        {/* Top Underline Filter Tabs + Sort */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-3 border-b border-[#efe4f2] bg-[#fcf9fd]">
          <div className="flex flex-wrap items-center gap-2 min-[640px]:gap-5" role="tablist" aria-label="Customer segments">
            {(
              [
                { key: 'All', label: 'All' },
                { key: 'Members', label: 'Active members' },
                { key: 'Repeat', label: 'Repeat' },
                { key: 'NoPlan', label: 'No plan' },
              ] as const
            ).map((tab) => {
              const active = segment === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSegment(tab.key)}
                  className={`relative pb-3 pt-1 px-1 text-[0.88rem] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                    active ? 'text-purple font-semibold' : 'text-purple-soft hover:text-heading'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`text-[0.72rem] tabular-nums rounded-full px-1.5 py-px ${
                      active ? 'bg-purple text-white' : 'bg-[#f1e6f5] text-purple-soft'
                    }`}
                  >
                    {counts[tab.key]}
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

          <div className="pb-2.5">
            <select
              aria-label="Sort customers"
              value={sortKey}
              onChange={(e) => setSortKey(e.target.value as SortKey)}
              className="field-input w-auto py-1.5 pl-3 pr-8 rounded-full text-[0.82rem] bg-white"
            >
              <option value="name">Sort: A–Z</option>
              <option value="visits">Sort: Most visits</option>
              <option value="spend">Sort: Highest spend</option>
            </select>
          </div>
        </div>

        {/* Split Body: Left Compact Directory List | Right Live Guest Inspector */}
        <div className="grid grid-cols-1 min-[960px]:grid-cols-12 min-h-[460px]">
          {/* Left Pane: Search + Scrollable Rows */}
          <div className="min-[960px]:col-span-5 min-[960px]:border-r border-[#efe4f2] flex flex-col">
            <div className="p-3.5 border-b border-[#f3ebf6]">
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-purple-soft pointer-events-none">
                  <SearchIcon />
                </span>
                <input
                  type="search"
                  aria-label="Search customers"
                  placeholder="Search name or mobile..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="field-input pl-9 py-2 rounded-xl border-[#e8dced] bg-[#faf7fc] text-[0.9rem]"
                />
              </div>
            </div>

            {filtered.length === 0 ? (
              <div className="px-5 py-14 text-center flex-1 flex flex-col items-center justify-center">
                <p className="text-[0.95rem] font-medium text-heading">No customers found</p>
                <p className="text-[0.84rem] text-purple-soft mt-1">
                  Try another search or add a new customer.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setSegment('All');
                  }}
                  className="mt-4 text-[0.86rem] text-purple underline underline-offset-4"
                >
                  Reset filters
                </button>
              </div>
            ) : (
              <ul className="divide-y divide-[#f4edf7] max-h-[540px] overflow-y-auto flex-1">
                {filtered.map((item) => {
                  const isSelected = activeEntry?.id === item.id;
                  const initials = item.customer.name
                    .split(' ')
                    .map((w) => w[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase();

                  return (
                    <li key={`${item.id}-${item.customer.phone}`}>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedId(item.id);
                          if (window.innerWidth < 960) {
                            onOpenProfile(item.id);
                          }
                        }}
                        className={`w-full flex items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors ${
                          isSelected
                            ? 'bg-[#f6ebfa] min-[960px]:shadow-[inset_3px_0_0_#69058c]'
                            : 'hover:bg-[#fcf8fd]'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="relative w-10 h-10 rounded-full bg-[#f3e6f8] text-purple font-semibold text-[0.84rem] grid place-items-center shrink-0">
                            {initials}
                            <span
                              aria-hidden="true"
                              className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white ${PLAN_DOT[item.customer.plan]}`}
                            />
                          </span>
                          <div className="min-w-0">
                            <p className={`text-[0.95rem] truncate ${isSelected ? 'font-semibold text-purple' : 'font-medium text-heading'}`}>
                              {item.customer.name}
                            </p>
                            <p className="text-[0.8rem] text-purple-soft tabular-nums truncate">
                              {item.customer.phone}
                            </p>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <p className="text-[0.84rem] font-medium text-heading tabular-nums">
                            {formatCurrency(item.totalSpend)}
                          </p>
                          <p className="text-[0.74rem] text-purple-soft tabular-nums">
                            {item.visitsCount} visit{item.visitsCount === 1 ? '' : 's'}
                          </p>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Right Pane: Live Selected Customer Inspector (Desktop) */}
          <div className="hidden min-[960px]:flex min-[960px]:col-span-7 flex-col bg-[#fdfbfe]">
            {!activeEntry ? (
              <div className="flex-1 grid place-items-center p-10 text-center text-purple-soft">
                Select a customer from the list to inspect details and history.
              </div>
            ) : (
              <div key={activeEntry.id} className="anim-desk-enter flex-1 flex flex-col p-7">
                {/* Profile Header */}
                <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#efe4f2]">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2 className="text-[2.2rem] leading-none text-heading m-0">
                        {activeEntry.customer.name}
                      </h2>
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[0.74rem] font-semibold ${PLAN_CHIP[activeEntry.customer.plan]}`}
                      >
                        {formatMemberStatus(activeEntry.customer, today)}
                      </span>
                    </div>
                    <p className="text-[0.9rem] text-purple-muted mt-2 tabular-nums">
                      Mobile {activeEntry.customer.phone} &nbsp;·&nbsp; WhatsApp {activeEntry.customer.wa}
                      {activeEntry.customer.plan !== 'None' && (
                        <>
                          {' '}
                          &nbsp;·&nbsp; Valid through{' '}
                          {formatDateLabel(validThroughDate(activeEntry.customer.start))}
                        </>
                      )}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onEditCustomer(activeEntry.id)}
                      className="btn-ghost min-h-[38px] px-4 py-1 text-[0.84rem] bg-white"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onNewBill(activeEntry.id)}
                      className="btn-primary hero-cta-sheen min-h-[38px] px-4 py-1 text-[0.84rem]"
                    >
                      + New bill
                    </button>
                  </div>
                </div>

                {/* Clean Inline Metrics Strip */}
                <div className="grid grid-cols-3 divide-x divide-[#efe4f2] py-4 border-b border-[#efe4f2]">
                  <div className="pr-4">
                    <p className="text-[0.74rem] uppercase tracking-[0.14em] text-purple-soft font-semibold">
                      Total visits
                    </p>
                    <p className="font-display text-[2rem] leading-none text-heading mt-1 tabular-nums">
                      {activeEntry.visitsCount}
                    </p>
                  </div>
                  <div className="px-4">
                    <p className="text-[0.74rem] uppercase tracking-[0.14em] text-purple-soft font-semibold">
                      Total spend
                    </p>
                    <p className="font-display text-[2rem] leading-none text-purple mt-1 tabular-nums">
                      {formatCurrency(activeEntry.totalSpend)}
                    </p>
                  </div>
                  <div className="pl-4">
                    <p className="text-[0.74rem] uppercase tracking-[0.14em] text-purple-soft font-semibold">
                      Last visit
                    </p>
                    <p className="text-[1.05rem] font-medium text-heading mt-2">
                      {activeEntry.lastVisitDay ? formatDateLabel(activeEntry.lastVisitDay) : '—'}
                    </p>
                  </div>
                </div>

                {/* Recent Visit History Rows */}
                <div className="mt-5 flex-1">
                  <div className="flex items-center justify-between mb-2.5">
                    <h3 className="text-[1.35rem] text-heading m-0">Recent bills</h3>
                    <button
                      type="button"
                      onClick={() => onOpenProfile(activeEntry.id)}
                      className="text-[0.84rem] text-purple hover:underline underline-offset-4"
                    >
                      Open full profile →
                    </button>
                  </div>

                  {activeEntry.bills.length === 0 ? (
                    <p className="text-[0.9rem] text-purple-soft py-4 border-t border-[#f2eaf5]">
                      No bills recorded for this customer yet.
                    </p>
                  ) : (
                    <ul className="divide-y divide-[#f2eaf5] border-t border-[#f2eaf5]">
                      {[...activeEntry.bills]
                        .reverse()
                        .slice(0, 4)
                        .map((bill) => {
                          const billIndex = bills.indexOf(bill);
                          return (
                            <li
                              key={bill.number}
                              className="flex items-center justify-between gap-3 py-3 text-[0.9rem]"
                            >
                              <div className="min-w-0">
                                <p className="font-medium text-heading truncate">
                                  {bill.items.map((r) => r.name).join(', ')}
                                </p>
                                <p className="text-[0.78rem] text-purple-soft">
                                  {bill.number} · {formatDateLabel(bill.day)} · {bill.payment}
                                </p>
                              </div>
                              <div className="flex items-center gap-3 shrink-0">
                                <strong className="tabular-nums text-heading">
                                  {formatCurrency(bill.total)}
                                </strong>
                                <button
                                  type="button"
                                  onClick={() => onViewReceipt(billIndex)}
                                  className="text-[0.82rem] text-purple underline underline-offset-4"
                                >
                                  View
                                </button>
                              </div>
                            </li>
                          );
                        })}
                    </ul>
                  )}

                  {/* Upcoming Visits */}
                  {activeEntry.visits.length > 0 && (
                    <div className="mt-5">
                      <h3 className="text-[1.35rem] text-heading m-0 mb-2">Appointments</h3>
                      <ul className="divide-y divide-[#f2eaf5] border-t border-[#f2eaf5]">
                        {activeEntry.visits.slice(0, 3).map((v, i) => (
                          <li
                            key={`${v.day}-${v.time}-${i}`}
                            className="flex items-center justify-between gap-3 py-2.5 text-[0.88rem]"
                          >
                            <span className="text-heading">
                              {v.service}{' '}
                              <span className="text-purple-soft">
                                · {formatDateLabel(v.day)} at {v.time}
                              </span>
                            </span>
                            <span className="text-[0.78rem] font-medium text-purple-kicker">
                              {v.status}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
