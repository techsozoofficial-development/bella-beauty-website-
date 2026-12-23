import { useMemo, useState } from 'react';
import { formatCurrency, formatDateLabel } from '../../utils/format';
import type { Bill, Customer, PaymentMethod } from './types';

interface DeskBillsProps {
  today: string;
  people: Customer[];
  bills: Bill[];
  onNewBill: () => void;
  onOpenProfile: (customerId: number) => void;
  onViewReceipt: (billIndex: number) => void;
}

type PaymentFilter = 'All' | PaymentMethod;

const PAYMENT_BADGE: Record<PaymentMethod, string> = {
  UPI: 'bg-[#f4e6f8] text-purple border-[#e1c6ea]',
  Cash: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Card: 'bg-[#fef5e4] text-[#946010] border-[#efd69e]',
};

function SearchIcon() {
  return (
    <svg className="w-[17px] h-[17px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

export function DeskBills({
  today,
  people,
  bills,
  onNewBill,
  onOpenProfile,
  onViewReceipt,
}: DeskBillsProps) {
  const [query, setQuery] = useState('');
  const [paymentFilter, setPaymentFilter] = useState<PaymentFilter>('All');

  const stats = useMemo(() => {
    const totalRevenue = bills.reduce((sum, b) => sum + b.total, 0);
    const todayRevenue = bills
      .filter((b) => b.day === today)
      .reduce((sum, b) => sum + b.total, 0);
    const totalSavings = bills.reduce((sum, b) => sum + b.discount + b.special, 0);
    const counts: Record<PaymentFilter, number> = {
      All: bills.length,
      UPI: bills.filter((b) => b.payment === 'UPI').length,
      Cash: bills.filter((b) => b.payment === 'Cash').length,
      Card: bills.filter((b) => b.payment === 'Card').length,
    };
    return { totalRevenue, todayRevenue, totalSavings, counts };
  }, [bills, today]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...bills]
      .reverse()
      .filter((b) => {
        if (paymentFilter !== 'All' && b.payment !== paymentFilter) return false;
        if (!q) return true;
        return [b.number, b.customer.name, b.customer.phone, b.payment, ...b.items.map((r) => r.name)]
          .join(' ')
          .toLowerCase()
          .includes(q);
      });
  }, [bills, query, paymentFilter]);

  return (
    <>
      {/* Clean Header */}
      <div className="flex flex-col min-[700px]:flex-row min-[700px]:items-end justify-between gap-4">
        <div>
          <p className="text-[0.78rem] uppercase tracking-[0.18em] font-bold text-purple-kicker">
            Billing &amp; Receipts
          </p>
          <h1 className="text-[clamp(2.4rem,4vw,3.5rem)] mt-1 leading-[1.02] text-heading">
            Salon <em className="text-purple-em italic">bills</em>
          </h1>
        </div>

        <button
          type="button"
          onClick={onNewBill}
          className="btn-primary hero-cta-sheen self-start min-[700px]:self-auto min-h-[44px] px-5 py-2 text-[0.92rem]"
        >
          + New bill
        </button>
      </div>

      {/* Unified Billing Ledger Sheet */}
      <section className="mt-6 rounded-[24px] bg-white border border-[#ece0ef] shadow-[0_14px_34px_-22px_rgba(54,24,63,0.16)] overflow-hidden">
        {/* Inline Revenue Summary Strip */}
        <div className="grid grid-cols-1 min-[620px]:grid-cols-3 divide-y min-[620px]:divide-y-0 min-[620px]:divide-x divide-[#f0e7f3] bg-gradient-to-r from-[#fcf7fd] via-white to-[#fdf9f2] border-b border-[#efe4f2]">
          <div className="px-6 py-4">
            <p className="text-[0.72rem] uppercase tracking-[0.14em] text-purple-soft font-semibold">
              Total billed
            </p>
            <p className="font-display text-[2rem] leading-none text-heading mt-1 tabular-nums">
              {formatCurrency(stats.totalRevenue)}
            </p>
          </div>
          <div className="px-6 py-4">
            <p className="text-[0.72rem] uppercase tracking-[0.14em] text-purple-soft font-semibold">
              Today’s sales
            </p>
            <p className="font-display text-[2rem] leading-none text-purple mt-1 tabular-nums">
              {formatCurrency(stats.todayRevenue)}
            </p>
          </div>
          <div className="px-6 py-4">
            <p className="text-[0.72rem] uppercase tracking-[0.14em] text-purple-soft font-semibold">
              Discounts given
            </p>
            <p className="font-display text-[2rem] leading-none text-emerald-700 mt-1 tabular-nums">
              {formatCurrency(stats.totalSavings)}
            </p>
          </div>
        </div>

        {/* Payment Method Underline Tabs & Search */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-3 border-b border-[#efe4f2] bg-[#fcf9fd]">
          <div className="flex flex-wrap items-center gap-2 min-[640px]:gap-5" role="tablist" aria-label="Filter by payment method">
            {(['All', 'UPI', 'Cash', 'Card'] as const).map((tab) => {
              const active = paymentFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setPaymentFilter(tab)}
                  className={`relative pb-3 pt-1 px-1 text-[0.88rem] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                    active ? 'text-purple font-semibold' : 'text-purple-soft hover:text-heading'
                  }`}
                >
                  <span>{tab}</span>
                  <span
                    className={`text-[0.72rem] tabular-nums rounded-full px-1.5 py-px ${
                      active ? 'bg-purple text-white' : 'bg-[#f1e6f5] text-purple-soft'
                    }`}
                  >
                    {stats.counts[tab]}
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

          <div className="relative flex-1 min-w-[200px] max-w-[320px] pb-2.5">
            <span className="absolute left-3 top-[11px] text-purple-soft pointer-events-none">
              <SearchIcon />
            </span>
            <input
              type="search"
              aria-label="Search bills"
              placeholder="Bill #, customer or service..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="field-input pl-9 py-1.5 rounded-full border-[#e8dced] bg-white text-[0.86rem]"
            />
          </div>
        </div>

        {/* Clean Bill Ledger Rows */}
        {filtered.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="text-[1.05rem] font-medium text-heading">No bills match your filter</p>
            <p className="text-[0.88rem] text-purple-soft mt-1">
              Clear your search or create a new bill.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setPaymentFilter('All');
              }}
              className="mt-4 text-[0.86rem] text-purple underline underline-offset-4"
            >
              Show all bills
            </button>
          </div>
        ) : (
          <div className="overflow-visible min-[761px]:overflow-x-auto">
            <table className="desk-table border-collapse w-full whitespace-nowrap text-left text-[0.94rem]">
              <thead>
                <tr className="bg-[#faf5fc]">
                  <th className="text-[#735a77] text-[0.78rem] uppercase tracking-[0.1em] py-3.5 px-5 border-b border-[#f0e7f3]">
                    Bill #
                  </th>
                  <th className="text-[#735a77] text-[0.78rem] uppercase tracking-[0.1em] py-3.5 px-4 border-b border-[#f0e7f3]">
                    Date
                  </th>
                  <th className="text-[#735a77] text-[0.78rem] uppercase tracking-[0.1em] py-3.5 px-4 border-b border-[#f0e7f3]">
                    Customer
                  </th>
                  <th className="text-[#735a77] text-[0.78rem] uppercase tracking-[0.1em] py-3.5 px-4 border-b border-[#f0e7f3]">
                    Services
                  </th>
                  <th className="text-[#735a77] text-[0.78rem] uppercase tracking-[0.1em] py-3.5 px-4 border-b border-[#f0e7f3]">
                    Payment
                  </th>
                  <th className="text-[#735a77] text-[0.78rem] uppercase tracking-[0.1em] py-3.5 px-4 border-b border-[#f0e7f3] text-right">
                    Total
                  </th>
                  <th className="py-3.5 px-5 border-b border-[#f0e7f3]" />
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f3ebf6]">
                {filtered.map((bill) => {
                  const billIndex = bills.indexOf(bill);
                  const saved = bill.discount + bill.special;
                  return (
                    <tr
                      key={bill.number}
                      className="hover:bg-[#fcf8fd] transition-colors"
                    >
                      <td data-label="Bill #" className="py-4 px-5 font-medium text-purple tabular-nums">
                        {bill.number}
                      </td>
                      <td data-label="Date" className="py-4 px-4 text-purple-muted">
                        {formatDateLabel(bill.day)}
                      </td>
                      <td data-label="Customer" className="py-4 px-4">
                        <button
                          type="button"
                          onClick={() => onOpenProfile(bill.id)}
                          className="font-medium text-heading hover:text-purple underline-offset-4 hover:underline"
                        >
                          {people[bill.id]?.name ?? bill.customer.name}
                        </button>
                      </td>
                      <td data-label="Services" className="py-4 px-4 text-purple-muted max-w-[260px] truncate">
                        {bill.items.map((r) => r.name).join(', ')}
                      </td>
                      <td data-label="Payment" className="py-4 px-4">
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[0.74rem] font-semibold ${PAYMENT_BADGE[bill.payment]}`}
                        >
                          {bill.payment}
                        </span>
                      </td>
                      <td data-label="Total" className="py-4 px-4 min-[761px]:text-right">
                        <strong className="text-heading tabular-nums">
                          {formatCurrency(bill.total)}
                        </strong>
                        {saved > 0 && (
                          <span className="block text-[0.74rem] text-emerald-700 tabular-nums">
                            −{formatCurrency(saved)} saved
                          </span>
                        )}
                      </td>
                      <td data-label="" className="py-4 px-5 min-[761px]:text-right">
                        <button
                          type="button"
                          onClick={() => onViewReceipt(billIndex)}
                          className="rounded-full bg-[#f5e7fa] hover:bg-purple hover:text-white text-purple px-3.5 py-1.5 text-[0.82rem] font-medium transition-colors"
                        >
                          Receipt
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
