import { useMemo, useState } from 'react';
import { formatDateLabel, offsetDate } from '../../utils/format';
import { APPOINTMENT_STATUSES } from './deskHelpers';
import type { Appointment, AppointmentStatus, Customer } from './types';

interface DeskAppointmentsProps {
  today: string;
  people: Customer[];
  visits: Appointment[];
  onAddAppointment: () => void;
  onOpenProfile: (customerId: number) => void;
  onStatusChange: (visitIndex: number, status: AppointmentStatus) => void;
  onBillVisit: (visitIndex: number) => void;
  onViewReceipt: (billIndex: number) => void;
}

type StatusFilter = 'All' | AppointmentStatus;
type DateFilter = 'All' | 'Today' | 'Upcoming';

const STATUS_DOT: Record<AppointmentStatus, string> = {
  Requested: 'bg-amber-500',
  Confirmed: 'bg-purple',
  Completed: 'bg-emerald-500',
  Cancelled: 'bg-rose-400',
};

const STATUS_SELECT: Record<AppointmentStatus, string> = {
  Requested: 'bg-[#fef9ee] border-[#efd6a0] text-[#8f5a10]',
  Confirmed: 'bg-[#f8effb] border-[#dfc0e9] text-purple',
  Completed: 'bg-emerald-50 border-emerald-200 text-emerald-700',
  Cancelled: 'bg-rose-50 border-rose-200 text-rose-700',
};

function SearchIcon() {
  return (
    <svg className="w-[17px] h-[17px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

function getDayHeading(day: string, today: string): string {
  if (day === today) return `Today · ${formatDateLabel(day)}`;
  if (day === offsetDate(today, 1)) return `Tomorrow · ${formatDateLabel(day)}`;
  return formatDateLabel(day);
}

export function DeskAppointments({
  today,
  people,
  visits,
  onAddAppointment,
  onOpenProfile,
  onStatusChange,
  onBillVisit,
  onViewReceipt,
}: DeskAppointmentsProps) {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [dateFilter, setDateFilter] = useState<DateFilter>('All');
  const [query, setQuery] = useState('');

  const counts = useMemo(() => {
    const map: Record<StatusFilter, number> = {
      All: visits.length,
      Requested: 0,
      Confirmed: 0,
      Completed: 0,
      Cancelled: 0,
    };
    for (const v of visits) map[v.status] += 1;
    return map;
  }, [visits]);

  const groupedByDay = useMemo(() => {
    const q = query.trim().toLowerCase();
    const sorted = [...visits]
      .sort((a, b) => `${a.day}${a.time}`.localeCompare(`${b.day}${b.time}`))
      .filter((v) => {
        if (statusFilter !== 'All' && v.status !== statusFilter) return false;
        if (dateFilter === 'Today' && v.day !== today) return false;
        if (dateFilter === 'Upcoming' && v.day < today) return false;
        if (q) {
          const customer = people[v.id];
          const hay = `${customer?.name ?? ''} ${customer?.phone ?? ''} ${v.service}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

    const groups: Array<{ day: string; items: Appointment[] }> = [];
    for (const v of sorted) {
      const last = groups.at(-1);
      if (last && last.day === v.day) {
        last.items.push(v);
      } else {
        groups.push({ day: v.day, items: [v] });
      }
    }
    return groups;
  }, [visits, people, statusFilter, dateFilter, query, today]);

  const totalShown = groupedByDay.reduce((sum, g) => sum + g.items.length, 0);
  const hasFilters = statusFilter !== 'All' || dateFilter !== 'All' || query.trim() !== '';

  const resetFilters = () => {
    setStatusFilter('All');
    setDateFilter('All');
    setQuery('');
  };

  return (
    <>
      {/* Clean Header */}
      <div className="flex flex-col min-[700px]:flex-row min-[700px]:items-end justify-between gap-4">
        <div>
          <p className="text-[0.78rem] uppercase tracking-[0.18em] font-bold text-purple-kicker">
            Daily Agenda
          </p>
          <h1 className="text-[clamp(2.4rem,4vw,3.5rem)] mt-1 leading-[1.02] text-heading">
            Salon <em className="text-purple-em italic">appointments</em>
          </h1>
        </div>

        <button
          type="button"
          onClick={onAddAppointment}
          className="btn-primary hero-cta-sheen self-start min-[700px]:self-auto min-h-[44px] px-5 py-2 text-[0.92rem]"
        >
          + Add appointment
        </button>
      </div>

      {/* Unified Agenda Ledger Sheet (no card grid!) */}
      <section className="mt-6 rounded-[24px] bg-white border border-[#ece0ef] shadow-[0_14px_34px_-22px_rgba(54,24,63,0.16)] overflow-hidden">
        {/* Top Underline Status Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-3 border-b border-[#efe4f2] bg-[#fcf9fd]">
          <div className="flex flex-wrap items-center gap-1 min-[640px]:gap-5" role="tablist" aria-label="Filter by status">
            {(['All', 'Requested', 'Confirmed', 'Completed', 'Cancelled'] as const).map((tab) => {
              const active = statusFilter === tab;
              const label = tab === 'Requested' ? 'Pending' : tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setStatusFilter(tab)}
                  className={`relative pb-3 pt-1 px-1.5 text-[0.88rem] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                    active ? 'text-purple font-semibold' : 'text-purple-soft hover:text-heading'
                  }`}
                >
                  <span>{label}</span>
                  <span
                    className={`text-[0.72rem] tabular-nums rounded-full px-1.5 py-px ${
                      active ? 'bg-purple text-white' : 'bg-[#f1e6f5] text-purple-soft'
                    }`}
                  >
                    {counts[tab]}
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

          <div className="flex items-center gap-1.5 pb-2.5">
            {(['All', 'Today', 'Upcoming'] as const).map((df) => (
              <button
                key={df}
                type="button"
                onClick={() => setDateFilter(df)}
                className={`rounded-full px-3 py-1 text-[0.8rem] transition-colors ${
                  dateFilter === df
                    ? 'bg-purple text-white'
                    : 'text-purple-soft hover:bg-[#f2e7f6] hover:text-purple'
                }`}
              >
                {df}
              </button>
            ))}
          </div>
        </div>

        {/* Inline Search Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-[#f3ebf6]">
          <div className="relative flex-1 min-w-[200px] max-w-[420px]">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-purple-soft pointer-events-none">
              <SearchIcon />
            </span>
            <input
              type="search"
              aria-label="Search appointments"
              placeholder="Find customer, phone or service..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="field-input pl-9 py-2 rounded-xl border-[#e8dced] bg-[#faf7fc] text-[0.9rem]"
            />
          </div>
          <span className="text-[0.82rem] text-purple-soft tabular-nums">
            {totalShown} visit{totalShown === 1 ? '' : 's'} scheduled
          </span>
        </div>

        {/* Grouped Chronological Timeline Rows */}
        {groupedByDay.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <svg className="w-16 h-16 mx-auto text-purple/55" viewBox="0 0 64 64" fill="none" aria-hidden="true">
              <rect x="10" y="14" width="44" height="40" rx="8" stroke="currentColor" strokeWidth="2.2" fill="#faf4fc" />
              <path d="M10 25h44M22 8v10M42 8v10" stroke="#c79750" strokeWidth="2.4" strokeLinecap="round" />
              <path d="M24 39l6 6 12-12" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <h2 className="text-[1.7rem] text-heading mt-3 mb-1">No visits match</h2>
            <p className="text-[0.92rem] text-purple-soft max-w-[38ch] mx-auto">
              {hasFilters ? 'Clear your filters to view the full schedule.' : 'Add an appointment to populate the agenda.'}
            </p>
            <div className="mt-5 flex justify-center gap-2.5">
              {hasFilters && (
                <button type="button" onClick={resetFilters} className="btn-ghost min-h-[40px] px-4 py-1.5 text-[0.86rem]">
                  Reset filters
                </button>
              )}
              <button type="button" onClick={onAddAppointment} className="btn-primary min-h-[40px] px-4 py-1.5 text-[0.86rem]">
                + Add appointment
              </button>
            </div>
          </div>
        ) : (
          <div>
            {groupedByDay.map((group) => {
              const isToday = group.day === today;
              return (
                <div key={group.day} className="border-b border-[#f0e7f3] last:border-b-0">
                  {/* Sticky-style Day Divider Header */}
                  <div className="flex items-center justify-between gap-2 px-5 py-2.5 bg-[#f9f3fb] border-b border-[#f0e7f3]">
                    <span className="inline-flex items-center gap-2 text-[0.8rem] uppercase tracking-[0.14em] font-bold text-purple-dark">
                      <span
                        className={`w-2 h-2 rounded-full ${isToday ? 'bg-purple animate-pulse' : 'bg-gold'}`}
                        aria-hidden="true"
                      />
                      {getDayHeading(group.day, today)}
                    </span>
                    <span className="text-[0.76rem] text-purple-soft tabular-nums">
                      {group.items.length} visit{group.items.length === 1 ? '' : 's'}
                    </span>
                  </div>

                  {/* Clean horizontal ledger rows with timeline rail */}
                  <ul className="divide-y divide-[#f4edf7]">
                    {group.items.map((visit, idx) => {
                      const visitIndex = visits.indexOf(visit);
                      const customer = people[visit.id];

                      return (
                        <li
                          key={`${visitIndex}-${visit.day}-${visit.time}`}
                          style={{ animationDelay: `${idx * 40}ms` }}
                          className="anim-desk-enter group relative flex flex-col min-[760px]:flex-row min-[760px]:items-center justify-between gap-3 px-5 py-4 transition-colors hover:bg-[#fcf8fd]"
                        >
                          {/* Left: Time + vertical timeline indicator + Guest & Service */}
                          <div className="flex items-start min-[760px]:items-center gap-4 min-w-0 flex-1">
                            <span className="w-[62px] shrink-0 font-medium text-[0.98rem] text-heading tabular-nums pt-0.5 min-[760px]:pt-0">
                              {visit.time}
                            </span>

                            <span className="relative flex flex-col items-center self-stretch justify-center shrink-0">
                              <span
                                aria-hidden="true"
                                className={`w-2.5 h-2.5 rounded-full ring-4 ring-white ${STATUS_DOT[visit.status]}`}
                              />
                            </span>

                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                                <button
                                  type="button"
                                  onClick={() => onOpenProfile(visit.id)}
                                  className="font-medium text-[1.02rem] text-heading hover:text-purple transition-colors text-left"
                                >
                                  {customer?.name ?? 'Unknown guest'}
                                </button>
                                <span className="text-[0.82rem] text-purple-soft tabular-nums">
                                  {customer?.phone}
                                </span>
                              </div>
                              <p className="text-[0.88rem] text-purple-muted truncate mt-0.5">
                                {visit.service}
                              </p>
                            </div>
                          </div>

                          {/* Right: Status selector + Billing action */}
                          <div className="flex items-center justify-between min-[760px]:justify-end gap-3 pl-[78px] min-[760px]:pl-0 shrink-0">
                            <select
                              aria-label={`Appointment status for ${customer?.name ?? 'guest'}`}
                              disabled={visit.billed != null}
                              value={visit.status}
                              onChange={(e) =>
                                onStatusChange(visitIndex, e.target.value as AppointmentStatus)
                              }
                              className={`field-input w-auto py-1.5 pl-3 pr-8 rounded-full text-[0.82rem] font-medium border ${STATUS_SELECT[visit.status]} disabled:opacity-75`}
                            >
                              {APPOINTMENT_STATUSES.map((status) => (
                                <option key={status} value={status}>
                                  {status}
                                </option>
                              ))}
                            </select>

                            {visit.billed != null ? (
                              <button
                                type="button"
                                onClick={() => onViewReceipt(visit.billed!)}
                                className="min-w-[88px] text-center rounded-full bg-[#f5e7fa] hover:bg-purple hover:text-white text-purple px-3.5 py-1.5 text-[0.82rem] font-medium transition-colors whitespace-nowrap"
                              >
                                View bill
                              </button>
                            ) : visit.status === 'Cancelled' ? (
                              <span className="min-w-[88px] text-center text-[0.8rem] text-purple-soft">
                                Closed
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => onBillVisit(visitIndex)}
                                className="btn-primary min-w-[88px] min-h-[34px] px-3.5 py-1 text-[0.82rem] rounded-full"
                              >
                                Bill visit
                              </button>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </>
  );
}
