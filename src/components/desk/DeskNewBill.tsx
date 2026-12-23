import { useEffect, useState, type FormEvent } from 'react';
import { isDiscountEligibleService, serviceByName } from '../../data/salonMenu';
import { formatCurrency, formatDateLabel } from '../../utils/format';
import {
  PAYMENT_METHODS,
  createBill,
  formatMemberStatus,
  getDiscountEligibleSubtotal,
} from './deskHelpers';
import { ServiceOptions } from './DeskShared';
import type {
  Appointment,
  Bill,
  BillItem,
  Customer,
  DiscountMethod,
  PaymentMethod,
} from './types';

interface DraftLine {
  key: number;
  service: string;
  qty: string;
  rate: string;
}

interface DeskNewBillProps {
  today: string;
  billCount: number;
  people: Customer[];
  initialCustomerId: number;
  appointment?: Appointment;
  onCancel: () => void;
  onAddCustomer: (afterSave: (newId: number) => void) => void;
  onSaveBill: (bill: Bill) => void;
}

const OFFER_PRESETS = ['0', '5', '10', '15', '20'] as const;

export function DeskNewBill({
  today,
  billCount,
  people,
  initialCustomerId,
  appointment,
  onCancel,
  onAddCustomer,
  onSaveBill,
}: DeskNewBillProps) {
  const [customerId, setCustomerId] = useState(appointment ? appointment.id : initialCustomerId);
  const [nextKey, setNextKey] = useState(2);
  const [lines, setLines] = useState<DraftLine[]>(() => {
    const initialService = appointment?.service ?? '';
    const entry = serviceByName.get(initialService);
    return [
      {
        key: 1,
        service: initialService,
        qty: '1',
        rate: entry && !entry.high && entry.price != null ? String(entry.price) : '',
      },
    ];
  });
  const [offer, setOffer] = useState('0');
  const [method, setMethod] = useState<DiscountMethod>('Sequential');
  const [payment, setPayment] = useState<PaymentMethod>('UPI');

  useEffect(() => {
    if (!appointment) {
      setCustomerId(initialCustomerId);
    }
  }, [initialCustomerId, appointment]);

  const selectedCustomer = people[customerId] ?? people[0];

  if (!selectedCustomer) {
    return (
      <section className="rounded-[24px] bg-white border border-[#ece0ef] p-8 text-center max-w-[540px] mx-auto mt-6 shadow-[0_12px_28px_-20px_rgba(54,24,63,0.15)]">
        <h1 className="text-[2.1rem] text-heading m-0">Add a customer first</h1>
        <p className="text-[0.94rem] text-purple-muted mt-2">
          Create a customer profile before generating your first invoice.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => onAddCustomer((newId) => setCustomerId(newId))}
            className="btn-primary hero-cta-sheen min-h-[44px] px-5 py-2 text-[0.9rem]"
          >
            + Add first customer
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="btn-ghost min-h-[44px] px-5 py-2 text-[0.9rem] bg-white"
          >
            Back to bills
          </button>
        </div>
      </section>
    );
  }

  const handleServiceChange = (key: number, service: string) => {
    const item = serviceByName.get(service);
    const rate = item && !item.high && item.price != null ? String(item.price) : '';
    setLines((prev) => prev.map((row) => (row.key === key ? { ...row, service, rate } : row)));
  };

  const addLine = () => {
    setLines((prev) => [...prev, { key: nextKey, service: '', qty: '1', rate: '' }]);
    setNextKey((k) => k + 1);
  };

  const removeLine = (key: number) => {
    setLines((prev) => (prev.length > 1 ? prev.filter((row) => row.key !== key) : prev));
  };

  const areLinesValid = lines.every((row) => {
    if (!row.service) return false;
    const qtyNum = Number(row.qty);
    if (!Number.isInteger(qtyNum) || qtyNum < 1 || qtyNum > 99) return false;
    if (row.rate === '') return false;
    const rateNum = Number(row.rate);
    const item = serviceByName.get(row.service);
    const min = item?.high && item.price != null ? item.price : 0;
    const max = item?.high ?? 999999;
    return Number.isFinite(rateNum) && rateNum >= min && rateNum <= max;
  });

  const billItems: BillItem[] = lines.map((row) => ({
    name: row.service,
    price: Number(row.rate) || 0,
    qty: Number(row.qty) || 0,
  }));

  const selectedNamedItems = billItems.filter((item) => item.name);
  const hasMakeupItem = selectedNamedItems.some((item) => !isDiscountEligibleService(item.name));
  const hasEligibleItem = selectedNamedItems.some((item) => isDiscountEligibleService(item.name));
  const allMakeupSelected = selectedNamedItems.length > 0 && !hasEligibleItem;
  const eligibleSubtotal = getDiscountEligibleSubtotal(billItems);

  const previewBill = createBill(
    billCount,
    customerId,
    selectedCustomer,
    billItems,
    allMakeupSelected ? 0 : Number(offer) || 0,
    method,
    today,
    payment,
    today,
  );

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onSaveBill(previewBill);
  };

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[0.78rem] uppercase tracking-[0.18em] font-bold text-purple-kicker">
            Checkout · {previewBill.number}
          </p>
          <h1 className="text-[clamp(2.4rem,4vw,3.5rem)] mt-1 leading-[1.02] text-heading">
            Create <em className="text-purple-em italic">new bill</em>
          </h1>
        </div>

        <button
          type="button"
          onClick={onCancel}
          className="btn-ghost min-h-[42px] px-5 py-1.5 text-[0.9rem] bg-white"
        >
          ← Cancel
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 min-[1080px]:grid-cols-12 items-start gap-5 mt-6"
      >
        {/* Left: Clean Step-by-Step Builder (1. Customer → 2. Services → 3. Discounts & Payment) */}
        <div className="min-[1080px]:col-span-7 space-y-5">
          {/* Customer Selection */}
          <section className="rounded-[24px] bg-white border border-[#ece0ef] p-5 min-[681px]:p-6 shadow-[0_12px_28px_-20px_rgba(54,24,63,0.15)]">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
              <h2 className="text-[1.65rem] leading-snug text-heading m-0">1. Customer</h2>
              {!appointment && (
                <button
                  type="button"
                  onClick={() => onAddCustomer((newId) => setCustomerId(newId))}
                  className="text-[0.86rem] font-medium text-purple hover:underline underline-offset-4"
                >
                  + Add new customer
                </button>
              )}
            </div>

            <select
              aria-label="Customer"
              disabled={Boolean(appointment)}
              value={customerId}
              onChange={(e) => setCustomerId(Number(e.target.value))}
              className="field-input py-3 rounded-2xl border-[#e3d2e8] bg-[#faf7fc]"
            >
              {people.map((c, i) => (
                <option key={`${i}-${c.phone}`} value={i}>
                  {c.name} · {c.phone}
                </option>
              ))}
            </select>

            <div className="mt-3 flex flex-wrap items-center gap-2 text-[0.84rem]">
              <span className="inline-flex items-center rounded-full bg-[#f5e7fa] border border-[#e3d0ea] text-purple px-3 py-0.5 font-semibold">
                {formatMemberStatus(selectedCustomer, today)}
              </span>
              <span className="text-purple-soft tabular-nums">
                WhatsApp {selectedCustomer.wa}
              </span>
            </div>
          </section>

          {/* Services Line Items */}
          <section className="rounded-[24px] bg-white border border-[#ece0ef] p-5 min-[681px]:p-6 shadow-[0_12px_28px_-20px_rgba(54,24,63,0.15)]">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h2 className="text-[1.65rem] leading-snug text-heading m-0">2. Services</h2>
              <span className="text-[0.82rem] text-purple-soft tabular-nums">
                {lines.length} item{lines.length === 1 ? '' : 's'}
              </span>
            </div>

            <div className="divide-y divide-[#f2eaf5]">
              {lines.map((row, idx) => {
                const item = serviceByName.get(row.service);
                const min = item?.high && item.price != null ? item.price : 0;
                const max = item?.high ?? 999999;
                const hint = item ? [item.rate, item.note].filter(Boolean).join(' · ') : '';
                const lineTotal = (Number(row.rate) || 0) * (Number(row.qty) || 0);

                return (
                  <div key={row.key} className="py-4 first:pt-2 last:pb-2 space-y-3">
                    {/* Row 1: Full-width Service selector — zero text clipping! */}
                    <div className="flex items-end gap-2">
                      <label className="flex-1 min-w-0 block text-[0.82rem] font-medium text-purple-soft">
                        Service #{idx + 1}
                        <select
                          required
                          value={row.service}
                          onChange={(e) => handleServiceChange(row.key, e.target.value)}
                          className="field-input mt-1.5 py-2.5 pl-3.5 pr-10 rounded-xl border-[#e3d2e8] bg-[#faf7fc] text-[0.94rem] text-ink truncate"
                        >
                          <ServiceOptions />
                        </select>
                      </label>

                      <button
                        type="button"
                        aria-label={`Remove service ${idx + 1}`}
                        disabled={lines.length === 1}
                        onClick={() => removeLine(row.key)}
                        className="w-10 h-[44px] shrink-0 rounded-xl border border-transparent text-[1.35rem] text-purple-soft hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 disabled:opacity-25 disabled:hover:bg-transparent disabled:hover:border-transparent disabled:cursor-default transition-colors grid place-items-center"
                      >
                        ×
                      </button>
                    </div>

                    {/* Row 2: Qty | Rate | Live Line Amount */}
                    <div className="grid grid-cols-2 min-[520px]:grid-cols-[100px_minmax(0,1fr)_auto] items-end gap-3">
                      <label className="min-w-0 block text-[0.82rem] font-medium text-purple-soft">
                        Qty
                        <input
                          type="number"
                          min={1}
                          max={99}
                          step={1}
                          required
                          value={row.qty}
                          onChange={(e) =>
                            setLines((prev) =>
                              prev.map((l) => (l.key === row.key ? { ...l, qty: e.target.value } : l)),
                            )
                          }
                          className="field-input mt-1.5 py-2.5 px-3 rounded-xl border-[#e3d2e8] text-[0.94rem] text-ink tabular-nums"
                        />
                      </label>

                      <label className="min-w-0 block text-[0.82rem] font-medium text-purple-soft">
                        Rate (₹)
                        <input
                          type="number"
                          step="0.01"
                          min={min}
                          max={max}
                          required
                          placeholder={item?.high ? 'Agreed rate' : 'Enter rate'}
                          value={row.rate}
                          onChange={(e) =>
                            setLines((prev) =>
                              prev.map((l) =>
                                l.key === row.key ? { ...l, rate: e.target.value } : l,
                              ),
                            )
                          }
                          className="field-input mt-1.5 py-2.5 px-3 rounded-xl border-[#e3d2e8] text-[0.94rem] text-ink tabular-nums"
                        />
                      </label>

                      <div className="col-span-2 min-[520px]:col-span-1 flex min-[520px]:flex-col items-center min-[520px]:items-end justify-between min-[520px]:justify-center rounded-xl min-[520px]:rounded-none bg-[#faf5fc] min-[520px]:bg-transparent px-3.5 py-2 min-[520px]:px-0 min-[520px]:py-0 min-[520px]:pb-2 min-[520px]:min-w-[96px]">
                        <span className="text-[0.72rem] uppercase tracking-[0.12em] font-semibold text-purple-soft">
                          Amount
                        </span>
                        <strong className="text-[1.05rem] text-heading tabular-nums">
                          {row.rate !== '' ? formatCurrency(lineTotal) : '—'}
                        </strong>
                      </div>
                    </div>

                    {hint && (
                      <p className="text-[0.8rem] text-[#6d4379]">{hint}</p>
                    )}
                    {row.service && !isDiscountEligibleService(row.service) && (
                      <p className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-[0.74rem] font-semibold text-amber-800">
                        No membership or offer discount on Makeup services
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={addLine}
              className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-dashed border-purple/50 bg-[#faf4fc] hover:bg-[#f3e6f8] px-4 py-2 text-[0.88rem] font-medium text-purple transition-colors"
            >
              + Add another service
            </button>
          </section>

          {/* 3. Discounts & Payment */}
          <section className="rounded-[24px] bg-white border border-[#ece0ef] p-5 min-[681px]:p-6 shadow-[0_12px_28px_-20px_rgba(54,24,63,0.15)] space-y-5">
            <h2 className="text-[1.65rem] leading-snug text-heading m-0">
              3. Discounts &amp; payment
            </h2>

            {/* Special Offer % */}
            {allMakeupSelected && (
              <div className="rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3 text-[0.84rem] text-amber-900 leading-snug">
                Membership discounts and special offers do not apply to{' '}
                <strong className="font-semibold">Makeup services</strong>. Full rate will be billed.
              </div>
            )}

            {hasMakeupItem && hasEligibleItem && (
              <div className="rounded-2xl bg-amber-50/80 border border-amber-200 px-4 py-2.5 text-[0.82rem] text-amber-900 leading-snug">
                Makeup services are excluded. Discounts apply only to eligible services (
                <strong className="tabular-nums font-semibold">
                  {formatCurrency(eligibleSubtotal)}
                </strong>
                ).
              </div>
            )}

            <div className={`space-y-2.5 ${allMakeupSelected ? 'opacity-50 pointer-events-none' : ''}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor="billOfferInput" className="text-[0.86rem] font-medium text-[#4a3250]">
                  Special offer (%)
                </label>
                <div className="flex flex-wrap items-center gap-1.5">
                  {OFFER_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      disabled={allMakeupSelected}
                      onClick={() => setOffer(preset)}
                      className={`rounded-full px-3 py-1 text-[0.78rem] font-medium border transition-colors whitespace-nowrap ${
                        offer === preset
                          ? 'bg-purple text-white border-purple shadow-sm'
                          : 'bg-[#faf5fc] border-[#e6d6eb] text-purple-soft hover:border-purple/40 hover:text-purple'
                      }`}
                    >
                      {preset}%
                    </button>
                  ))}
                </div>
              </div>

              <input
                id="billOfferInput"
                type="number"
                step="0.01"
                min={0}
                max={100}
                required
                disabled={allMakeupSelected}
                value={allMakeupSelected ? '0' : offer}
                onChange={(e) => setOffer(e.target.value)}
                className="field-input py-2.5 px-3.5 rounded-xl border-[#e3d2e8] bg-[#faf7fc] tabular-nums"
              />
            </div>

            {/* Discount Method & Payment Method cleanly balanced */}
            <div className="grid grid-cols-1 min-[640px]:grid-cols-2 gap-4">
              <div className={allMakeupSelected ? 'opacity-50 pointer-events-none' : ''}>
                <p className="text-[0.86rem] font-medium text-[#4a3250] mb-2">
                  Discount method
                </p>
                <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[#f6eef9] p-1 border border-[#e7d8ee]">
                  {(
                    [
                      { value: 'Sequential', label: 'Sequential' },
                      { value: 'Additive', label: 'On subtotal' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      disabled={allMakeupSelected}
                      onClick={() => setMethod(opt.value)}
                      className={`rounded-lg py-2 px-2 text-[0.82rem] font-medium whitespace-nowrap transition-all ${
                        method === opt.value
                          ? 'bg-white text-purple shadow-sm'
                          : 'text-purple-soft hover:text-purple'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[0.86rem] font-medium text-[#4a3250] mb-2">
                  Payment method
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {PAYMENT_METHODS.map((pm) => {
                    const active = payment === pm;
                    return (
                      <button
                        key={pm}
                        type="button"
                        onClick={() => setPayment(pm)}
                        className={`rounded-xl py-2.5 text-[0.86rem] font-medium border whitespace-nowrap transition-all ${
                          active
                            ? 'bg-purple text-white border-purple shadow-sm'
                            : 'bg-white text-[#4a3250] border-[#e3d2e8] hover:border-purple/50'
                        }`}
                      >
                        {pm}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Right: Sticky Real-Time Bill Overview Preview */}
        <aside
          aria-live="polite"
          className="min-[1080px]:col-span-5 min-[1080px]:sticky min-[1080px]:top-6 rounded-[24px] overflow-hidden bg-[#fffcf9] border border-[#e5d2ec] shadow-[0_20px_50px_-22px_rgba(54,24,63,0.24)]"
        >
          {/* Boutique Velvet-Plum Top Header */}
          <div className="bg-gradient-to-r from-[#310644] via-[#4a0b64] to-[#681087] text-white px-5 min-[681px]:px-6 py-5 border-b-[3px] border-[#d4af70]">
            <div className="flex items-start justify-between gap-4">
              <div className="flex flex-col items-start gap-2.5">
                <span className="inline-flex items-center rounded-xl bg-paper px-3 py-1.5 shadow-sm">
                  <img
                    src="/logo.png"
                    alt="Bella Beauty Salon"
                    className="h-7 w-auto object-contain"
                  />
                </span>
                <p className="inline-flex items-center gap-1.5 text-[0.68rem] uppercase tracking-[0.16em] text-[#f4dcab] font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shrink-0" aria-hidden="true" />
                  <span>Live Bill Overview</span>
                </p>
              </div>
              <div className="text-right shrink-0">
                <p className="font-display text-[1.75rem] leading-none tabular-nums">
                  {previewBill.number}
                </p>
                <p className="text-[0.78rem] text-white/80 mt-1.5">{formatDateLabel(today)}</p>
              </div>
            </div>
          </div>

          <div className="p-5 min-[681px]:p-6 space-y-4">
            {/* Customer Overview Row */}
            <div className="flex items-start justify-between gap-3 pb-3.5 border-b border-[#efe4f2]">
              <div className="min-w-0">
                <p className="text-[0.68rem] uppercase tracking-[0.16em] text-purple-soft font-bold">
                  Billed to
                </p>
                <p className="font-display text-[1.6rem] leading-snug text-heading capitalize break-words mt-0.5">
                  {selectedCustomer.name}
                </p>
                <p className="text-[0.78rem] text-purple-soft tabular-nums">
                  {selectedCustomer.phone}
                </p>
              </div>
              <span className="inline-flex items-center rounded-full bg-[#f5e7fa] border border-[#e3d0ea] text-purple px-3 py-1 text-[0.74rem] font-semibold shrink-0 mt-1">
                {payment}
              </span>
            </div>

            {/* Itemized Live Preview List */}
            <div>
              <p className="text-[0.68rem] uppercase tracking-[0.16em] text-purple-soft font-bold mb-2">
                Selected services
              </p>

              {lines.some((r) => r.service) ? (
                <ul className="rounded-2xl border border-[#eee3f2] bg-white divide-y divide-[#f3ebf6] overflow-hidden">
                  {lines.map((row) => {
                    if (!row.service) return null;
                    const qty = Number(row.qty) || 0;
                    const rate = Number(row.rate) || 0;
                    return (
                      <li
                        key={`preview-${row.key}`}
                        className="flex items-start justify-between gap-3 px-4 py-3 text-[0.88rem]"
                      >
                        <div className="min-w-0">
                          <p className="font-medium text-heading leading-snug break-words">
                            {row.service}
                          </p>
                          <p className="text-[0.74rem] text-purple-soft tabular-nums mt-0.5 flex flex-wrap items-center gap-1.5">
                            <span>
                              {qty} × {row.rate !== '' ? formatCurrency(rate) : 'Enter rate'}
                            </span>
                            {!isDiscountEligibleService(row.service) && (
                              <span className="rounded-full bg-amber-50 border border-amber-200 px-1.5 py-0.5 text-[0.65rem] font-semibold text-amber-800 leading-none">
                                No discount
                              </span>
                            )}
                          </p>
                        </div>
                        <strong className="tabular-nums text-heading shrink-0 pt-0.5">
                          {row.rate !== '' ? formatCurrency(qty * rate) : '—'}
                        </strong>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <div className="rounded-2xl border border-dashed border-[#dcc9e2] bg-[#faf5fc] px-4 py-5 text-center text-[0.84rem] text-purple-soft leading-relaxed">
                  Pick a service on the left to preview it live here.
                </div>
              )}
            </div>

            {/* Live Totals Breakdown */}
            <div className="border-t border-dashed border-[#dcc9e2] pt-3.5">
              {areLinesValid ? (
                <>
                  <div className="space-y-2 text-[0.9rem]">
                    <div className="flex justify-between">
                      <span className="text-purple-soft">Subtotal</span>
                      <span className="tabular-nums font-medium text-heading">
                        {formatCurrency(previewBill.subtotal)}
                      </span>
                    </div>

                    {previewBill.discount > 0 && (
                      <div className="flex justify-between">
                        <span className="text-purple-soft">
                          Membership ({previewBill.rate}%{hasMakeupItem ? ' · excl. Makeup' : ''})
                        </span>
                        <span className="text-emerald-700 font-medium tabular-nums">
                          −{formatCurrency(previewBill.discount)}
                        </span>
                      </div>
                    )}

                    {previewBill.special > 0 && (
                      <div className="flex justify-between">
                        <span className="text-purple-soft">
                          Special offer ({previewBill.offer}%{hasMakeupItem ? ' · excl. Makeup' : ''})
                        </span>
                        <span className="text-emerald-700 font-medium tabular-nums">
                          −{formatCurrency(previewBill.special)}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="mt-4 rounded-2xl bg-gradient-to-r from-[#f8effb] to-[#fdf6e6] border border-[#e3cee9] px-4 py-3.5 flex items-center justify-between gap-2">
                    <div>
                      <p className="text-[0.7rem] uppercase tracking-[0.16em] text-purple-kicker font-bold">
                        Total payable
                      </p>
                      {previewBill.discount + previewBill.special > 0 && (
                        <p className="text-[0.76rem] text-emerald-700 font-medium tabular-nums mt-0.5">
                          Customer saves {formatCurrency(previewBill.discount + previewBill.special)}
                        </p>
                      )}
                    </div>
                    <strong className="font-display text-[2.25rem] leading-none text-purple font-normal tabular-nums">
                      {formatCurrency(previewBill.total)}
                    </strong>
                  </div>
                </>
              ) : (
                <p className="text-[#756779] text-[0.86rem] py-2">
                  Choose a service and enter any missing rates to see the final bill total.
                </p>
              )}
            </div>

            <button
              type="submit"
              className="btn-primary hero-cta-sheen w-full min-h-[50px] text-[0.95rem] font-medium"
            >
              Save bill &amp; view receipt →
            </button>

            <p className="text-center text-[0.74rem] text-purple-soft">
              No tax added · Instant printable invoice
            </p>
          </div>
        </aside>
      </form>
    </>
  );
}
