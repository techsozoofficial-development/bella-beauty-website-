import { useEffect, useMemo, useState } from 'react';
import {
  SALON_ADDRESS,
  SALON_GOOGLE_REVIEW_URL,
  SALON_INSTAGRAM_HANDLE,
  SALON_INSTAGRAM_URL,
  SALON_PHONE,
} from '../../data/gallery';
import { isDiscountEligibleService } from '../../data/salonMenu';
import { formatCurrency, formatDateLabel } from '../../utils/format';
import { Modal } from '../Modal';
import type { Bill } from './types';

const REVIEW_SENT_STORAGE_KEY = 'bellaReviewSentCustomers';

function getCustomerKey(bill: Bill): string {
  const digits = (bill.customer.wa || bill.customer.phone).replace(/\D/g, '');
  if (digits.length >= 6) return `tel:${digits}`;
  return `name:${bill.customer.name.trim().toLowerCase()}`;
}

function readSentCustomers(): Set<string> {
  try {
    const raw = localStorage.getItem(REVIEW_SENT_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed.map(String)) : new Set();
  } catch {
    return new Set();
  }
}

function markCustomerReviewSent(key: string) {
  try {
    const set = readSentCustomers();
    set.add(key);
    localStorage.setItem(REVIEW_SENT_STORAGE_KEY, JSON.stringify([...set]));
  } catch {
    // Ignore storage errors (private mode, quota, etc.)
  }
}

interface DeskReceiptModalProps {
  bill: Bill | null;
  billIndex?: number;
  allBills?: Bill[];
  onMarkReviewSent?: (customerId: number) => void;
  onClose: () => void;
}

function PrintIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.85} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="6 9 6 2 18 2 18 9" />
      <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
      <rect x="6" y="14" width="12" height="8" />
    </svg>
  );
}

function CopyIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.85} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

function WhatsAppIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z" />
    </svg>
  );
}

export function DeskReceiptModal({
  bill,
  billIndex,
  allBills,
  onMarkReviewSent,
  onClose,
}: DeskReceiptModalProps) {
  const [copied, setCopied] = useState(false);
  const [sentVersion, setSentVersion] = useState(0);

  const customerKey = bill ? getCustomerKey(bill) : '';

  const isFirstBill = useMemo(() => {
    if (!bill) return false;
    if (!allBills || billIndex == null) return true;
    const firstIndex = allBills.findIndex((entry) => entry.id === bill.id);
    return firstIndex === -1 || firstIndex === billIndex;
  }, [bill, allBills, billIndex]);

  const alreadySentBefore = useMemo(() => {
    if (!bill || !customerKey) return false;
    void sentVersion;
    return Boolean(bill.customer.reviewSent) || readSentCustomers().has(customerKey);
  }, [bill, customerKey, sentVersion]);

  const [includeExtras, setIncludeExtras] = useState(false);

  // Sync smart default whenever a receipt is opened
  useEffect(() => {
    setCopied(false);
    if (!bill) {
      setIncludeExtras(false);
      return;
    }
    const sentBefore =
      Boolean(bill.customer.reviewSent) || readSentCustomers().has(getCustomerKey(bill));
    setIncludeExtras(isFirstBill && !sentBefore);
  }, [bill, isFirstBill]);

  const hasMakeupItem = bill
    ? bill.items.some((it) => !isDiscountEligibleService(it.name))
    : false;
  const exclLabel = hasMakeupItem ? ' · excl. Makeup' : '';

  const whatsappCopy = bill
    ? [
        `Bella Beauty Salon · Invoice ${bill.number}`,
        `Date: ${formatDateLabel(bill.day)}`,
        `Customer: ${bill.customer.name}`,
        '',
        ...bill.items.map(
          (it) =>
            `• ${it.name}${!isDiscountEligibleService(it.name) ? ' (no discount)' : ''} × ${it.qty} — ${formatCurrency(it.qty * it.price)}`,
        ),
        '',
        `Subtotal: ${formatCurrency(bill.subtotal)}`,
        bill.discount > 0
          ? `Membership (${bill.rate}%${exclLabel}): −${formatCurrency(bill.discount)}`
          : '',
        bill.special > 0
          ? `Offer (${bill.offer}%${exclLabel}): −${formatCurrency(bill.special)}`
          : '',
        `Total Paid (${bill.payment}): ${formatCurrency(bill.total)}`,
        ...(includeExtras
          ? [
              '',
              'Thank you for visiting Bella Beauty Salon!',
              "We'd love your quick Google review:",
              SALON_GOOGLE_REVIEW_URL,
              '',
              `Follow us on Instagram (${SALON_INSTAGRAM_HANDLE}):`,
              SALON_INSTAGRAM_URL,
            ]
          : []),
      ]
        .filter((line, i, arr) => {
          if (line !== '') return true;
          return i > 0 && arr[i - 1] !== '';
        })
        .join('\n')
    : '';

  const cleanWa = bill?.customer.wa.replace(/\D/g, '') ?? '';
  const hasRealWa = /^[6-9]\d{9}$/.test(cleanWa);
  const waHref = hasRealWa
    ? `https://wa.me/91${cleanWa}?text=${encodeURIComponent(whatsappCopy)}`
    : `https://wa.me/?text=${encodeURIComponent(whatsappCopy)}`;

  const handleCopy = () => {
    navigator.clipboard?.writeText(whatsappCopy).then(
      () => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2200);
      },
      () => setCopied(false),
    );
  };

  const handleCopyAndOpenWhatsApp = () => {
    handleCopy();
    if (bill && includeExtras) {
      markCustomerReviewSent(customerKey);
      onMarkReviewSent?.(bill.id);
      setSentVersion((v) => v + 1);
    }
    window.open(waHref, '_blank', 'noopener,noreferrer');
  };

  const totalSaved = bill ? bill.discount + bill.special : 0;

  return (
    <Modal
      open={Boolean(bill)}
      onClose={onClose}
      labelledBy="deskReceiptTitle"
      className="w-[min(540px,95vw)] bg-white overflow-hidden print:overflow-visible"
      closeLabel="Close"
    >
      {bill && (
        <div className="print-invoice-sheet flex flex-col max-h-[90dvh] print:max-h-none bg-[#fffcf9]">
          {/* Boutique Velvet-Plum & Gold Header Band */}
          <div className="shrink-0 bg-gradient-to-r from-[#310644] via-[#4a0b64] to-[#681087] text-white px-6 py-5 print:px-14 print:py-11 border-b-[3px] border-[#d4af70]">
            <div className="flex items-start justify-between gap-4 pr-8 print:pr-0">
              <div>
                <span className="inline-flex items-center rounded-xl print:rounded-2xl bg-paper px-3 py-1.5 print:px-5 print:py-2.5 mb-2.5 print:mb-4 shadow-md">
                  <img
                    src="/logo.png"
                    alt="Bella Beauty Salon"
                    className="h-8 print:h-14 w-auto object-contain"
                  />
                </span>
                <p className="text-[0.78rem] print:text-[0.86rem] text-white/85 leading-relaxed max-w-[340px]">
                  {SALON_ADDRESS}
                </p>
                <p className="text-[0.76rem] print:text-[0.82rem] text-[#f4dcab] mt-1">
                  {SALON_PHONE} &nbsp;·&nbsp; {SALON_INSTAGRAM_HANDLE}
                </p>
              </div>

              <div className="text-right shrink-0">
                <p className="text-[0.68rem] print:text-[0.76rem] uppercase tracking-[0.22em] text-[#f4dcab] font-bold">
                  Invoice
                </p>
                <p className="font-display text-[1.85rem] print:text-[2.85rem] leading-none mt-1 tabular-nums text-white">
                  {bill.number}
                </p>
                <p className="text-[0.78rem] print:text-[0.9rem] text-white/85 mt-1.5">
                  Issued {formatDateLabel(bill.day)}
                </p>
                <span className="hidden print:inline-flex items-center gap-1.5 mt-3 rounded-full bg-white/15 border border-[#d4af70]/60 px-3.5 py-1 text-[0.72rem] uppercase tracking-[0.14em] font-semibold text-[#f8e6bd]">
                  Official Receipt
                </span>
              </div>
            </div>
          </div>

          {/* Invoice Body (smoothly scrollable inside modal, full height in print) */}
          <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain print:overflow-visible p-5 min-[640px]:p-6 print:px-14 print:py-10 space-y-5 print:space-y-8">
            {/* Billed To & Payment Details 2-Column Band */}
            <div className="grid grid-cols-1 min-[440px]:grid-cols-2 print:grid-cols-2 gap-4 print:gap-8 pb-4 print:pb-6 border-b border-[#e8dced]">
              <div className="min-w-0">
                <p className="text-[0.7rem] print:text-[0.74rem] uppercase tracking-[0.18em] text-purple-kicker font-bold">
                  Billed to
                </p>
                <h2
                  id="deskReceiptTitle"
                  className="text-[1.85rem] print:text-[2.2rem] leading-tight text-heading capitalize m-0 mt-1 truncate"
                >
                  {bill.customer.name}
                </h2>
                <p className="text-[0.84rem] print:text-[0.9rem] text-purple-muted tabular-nums mt-1">
                  Mobile: {bill.customer.phone}
                  {bill.customer.wa !== bill.customer.phone && (
                    <span className="block">WhatsApp: {bill.customer.wa}</span>
                  )}
                </p>
                {bill.rate > 0 && (
                  <span className="inline-flex items-center mt-2 rounded-full bg-[#fef6e4] border border-[#efd69e] px-2.5 py-0.5 text-[0.72rem] font-semibold text-[#946010]">
                    {bill.customer.plan} Member · {bill.rate}% Off
                  </span>
                )}
              </div>

              <div className="flex flex-col min-[440px]:items-end print:items-end justify-start">
                <p className="text-[0.7rem] print:text-[0.74rem] uppercase tracking-[0.18em] text-purple-kicker font-bold">
                  Payment status
                </p>
                <span className="inline-flex items-center gap-1.5 mt-2 rounded-full bg-emerald-50 border border-emerald-200 px-3.5 py-1 text-[0.78rem] print:text-[0.82rem] font-semibold text-emerald-700 w-fit">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" aria-hidden="true" />
                  PAID · {bill.payment}
                </span>

                <dl className="hidden print:block mt-3 text-[0.84rem] text-right space-y-1 text-purple-muted">
                  <div>
                    <dt className="inline font-medium text-heading">Invoice #: </dt>
                    <dd className="inline tabular-nums">{bill.number}</dd>
                  </div>
                  <div>
                    <dt className="inline font-medium text-heading">Date: </dt>
                    <dd className="inline">{formatDateLabel(bill.day)}</dd>
                  </div>
                  <div>
                    <dt className="inline font-medium text-heading">Hours: </dt>
                    <dd className="inline">Daily 9 AM – 9 PM</dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* Crisp Itemized Services Table */}
            <div className="overflow-hidden rounded-2xl border border-[#e7d8ee] bg-white">
              <table className="w-full border-collapse text-left text-[0.9rem] print:text-[0.95rem]">
                <thead>
                  <tr className="bg-[#f4eaf8] border-b border-[#e5d2ec] text-[0.7rem] print:text-[0.74rem] uppercase tracking-[0.14em] text-purple-dark font-bold">
                    <th className="hidden print:table-cell py-3.5 pl-5 pr-2 w-10">#</th>
                    <th className="py-3 print:py-3.5 px-4">Service description</th>
                    <th className="py-3 print:py-3.5 px-2 text-center w-16">Qty</th>
                    <th className="py-3 print:py-3.5 px-3 text-right hidden min-[420px]:table-cell print:table-cell w-28">
                      Rate
                    </th>
                    <th className="py-3 print:py-3.5 px-4 print:pr-5 text-right w-32">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f1e7f4]">
                  {bill.items.map((it, idx) => (
                    <tr key={`${it.name}-${idx}`} className={idx % 2 === 1 ? 'bg-[#fcf9fd]' : 'bg-white'}>
                      <td className="hidden print:table-cell py-4 pl-5 pr-2 text-purple-soft tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </td>
                      <td className="py-3 print:py-4 px-4 font-medium text-heading">
                        <span className="inline-flex flex-wrap items-center gap-1.5">
                          <span>{it.name}</span>
                          {!isDiscountEligibleService(it.name) && (
                            <span className="rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[0.66rem] font-semibold text-amber-800 leading-none">
                              No discount
                            </span>
                          )}
                        </span>
                        <span className="block min-[420px]:hidden print:hidden text-[0.76rem] font-normal text-purple-soft tabular-nums">
                          @ {formatCurrency(it.price)}
                        </span>
                      </td>
                      <td className="py-3 print:py-4 px-2 text-center text-purple-muted tabular-nums">
                        {it.qty}
                      </td>
                      <td className="py-3 print:py-4 px-3 text-right text-purple-soft tabular-nums hidden min-[420px]:table-cell print:table-cell">
                        {formatCurrency(it.price)}
                      </td>
                      <td className="py-3 print:py-4 px-4 print:pr-5 text-right font-semibold text-heading tabular-nums">
                        {formatCurrency(it.qty * it.price)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Right-aligned Totals Block */}
            <div className="flex flex-col print:items-end gap-4">
              <div className="w-full print:w-[310px] space-y-2.5 text-[0.92rem] print:text-[0.95rem] px-1">
                <div className="flex justify-between">
                  <span className="text-purple-soft">Subtotal</span>
                  <span className="tabular-nums font-medium text-heading">
                    {formatCurrency(bill.subtotal)}
                  </span>
                </div>

                {bill.discount > 0 && (
                  <div className="flex justify-between">
                    <span className="text-purple-soft">
                      Membership discount ({bill.rate}%{exclLabel})
                    </span>
                    <span className="text-emerald-700 font-medium tabular-nums">
                      −{formatCurrency(bill.discount)}
                    </span>
                  </div>
                )}

                {bill.special > 0 && (
                  <div className="flex justify-between">
                    <span className="text-purple-soft">
                      Special offer ({bill.offer}%{exclLabel})
                    </span>
                    <span className="text-emerald-700 font-medium tabular-nums">
                      −{formatCurrency(bill.special)}
                    </span>
                  </div>
                )}
              </div>

              {/* Signature Deep-Plum & Gold Total Paid Box */}
              <div className="w-full print:w-[320px] rounded-2xl bg-gradient-to-r from-[#f8effb] to-[#fdf6e6] print:from-[#38074d] print:to-[#5f0e7b] border border-[#e3cee9] print:border-[#d4af70] px-5 py-4 flex items-center justify-between gap-3 print:text-white">
                <div>
                  <p className="text-[0.72rem] uppercase tracking-[0.16em] text-purple-kicker print:text-[#f4dcab] font-bold">
                    Total paid
                  </p>
                  {totalSaved > 0 ? (
                    <p className="text-[0.8rem] text-emerald-700 print:text-[#bdf7d3] font-medium tabular-nums mt-0.5">
                      You saved {formatCurrency(totalSaved)}!
                    </p>
                  ) : (
                    <p className="text-[0.78rem] text-purple-soft print:text-white/75 mt-0.5">
                      Paid via {bill.payment}
                    </p>
                  )}
                </div>
                <strong className="font-display text-[2.4rem] leading-none text-purple print:text-[#fff6e0] font-normal tabular-nums">
                  {formatCurrency(bill.total)}
                </strong>
              </div>
            </div>

            {/* Print-Only Thank You & Signature Strip */}
            <div className="hidden print:block pt-12">
              <div className="flex items-end justify-between gap-8 pb-6">
                <div className="max-w-[380px]">
                  <p className="font-display text-[1.45rem] italic text-purple leading-snug">
                    Thank you for choosing Bella Beauty Salon!
                  </p>
                  <p className="text-[0.82rem] text-purple-muted mt-1 leading-relaxed">
                    We appreciate your trust and look forward to welcoming you again. Share your look and tag us on Instagram{' '}
                    <strong className="text-heading">{SALON_INSTAGRAM_HANDLE}</strong>.
                  </p>
                </div>

                <div className="text-center shrink-0 w-[180px]">
                  <div className="border-b border-[#b99ac2] h-10" />
                  <p className="text-[0.72rem] uppercase tracking-[0.14em] text-purple-soft mt-1.5 font-semibold">
                    Authorized Signatory
                  </p>
                </div>
              </div>
            </div>

            {/* Screen-Only Receipt Actions */}
            <div className="no-print space-y-3 pt-1">
              {/* Smart First-Time Google Review + Instagram Toggle */}
              <label className="flex items-start gap-3 rounded-2xl border border-[#e6d4ed] bg-gradient-to-r from-[#fbf5fe] to-[#fef9ee] px-4 py-3 cursor-pointer hover:border-[#cfaee0] transition-colors">
                <input
                  type="checkbox"
                  checked={includeExtras}
                  onChange={(e) => setIncludeExtras(e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-[#69058c] shrink-0 cursor-pointer"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[0.86rem] font-semibold text-heading leading-tight">
                      Include Google Review &amp; Instagram
                    </span>
                    {alreadySentBefore ? (
                      <span className="inline-flex items-center rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[0.68rem] font-semibold text-emerald-700">
                        Sent before
                      </span>
                    ) : isFirstBill ? (
                      <span className="inline-flex items-center rounded-full bg-[#f3e4fa] border border-[#dec3eb] px-2 py-0.5 text-[0.68rem] font-semibold text-purple">
                        First bill · Auto-added
                      </span>
                    ) : (
                      <span className="inline-flex items-center rounded-full bg-[#f5f2f7] border border-[#e4dce8] px-2 py-0.5 text-[0.68rem] font-semibold text-purple-soft">
                        Repeat visit
                      </span>
                    )}
                  </div>
                  <p className="text-[0.76rem] text-purple-muted mt-1 leading-snug">
                    Adds Google Review link (first, for WhatsApp preview card) +{' '}
                    <span className="font-medium text-heading">{SALON_INSTAGRAM_HANDLE}</span>.
                  </p>
                </div>
              </label>

              <div className="grid grid-cols-1 min-[430px]:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="btn-primary hero-cta-sheen min-h-[46px] px-4 py-2 text-[0.9rem]"
                >
                  <PrintIcon className="w-4 h-4 mr-2 shrink-0" />
                  Print / Save PDF
                </button>

                <button
                  type="button"
                  onClick={handleCopyAndOpenWhatsApp}
                  className="inline-flex items-center justify-center min-h-[46px] rounded-full bg-[#25D366] hover:bg-[#1fbd5a] text-white px-4 py-2 text-[0.9rem] font-medium shadow-sm transition-colors"
                >
                  <WhatsAppIcon className="w-4 h-4 mr-2 shrink-0" />
                  {copied
                    ? 'Copied! Opening...'
                    : hasRealWa
                      ? 'Send on WhatsApp'
                      : 'Copy & Open WhatsApp'}
                </button>
              </div>

              <details className="group rounded-2xl border border-[#e7d8ee] bg-[#faf6fc] overflow-hidden">
                <summary className="list-none cursor-pointer flex items-center justify-between px-4 py-3 text-[0.84rem] font-medium text-purple hover:bg-[#f4eaf8] transition-colors">
                  <span className="inline-flex items-center gap-2">
                    <WhatsAppIcon className="w-4 h-4 text-[#25D366]" />
                    Preview WhatsApp receipt message
                  </span>
                  <svg
                    className="w-4 h-4 transition-transform duration-200 group-open:rotate-180"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </summary>

                <div className="px-4 pb-4 pt-1 border-t border-[#eee2f2]">
                  <pre className="whitespace-pre-wrap break-words font-sans text-[0.83rem] leading-[1.6] text-[#3f2546] bg-white rounded-xl border border-[#eadced] p-3.5 mt-2">
                    {whatsappCopy}
                  </pre>
                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[0.76rem] text-[#756779]">
                    <span>
                      {includeExtras
                        ? 'Tip: Wait 1–2s in WhatsApp for the preview card before sending'
                        : 'Bill summary · Ready to share'}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="inline-flex items-center gap-1 font-medium text-purple hover:underline underline-offset-4 shrink-0"
                    >
                      <CopyIcon className="w-3.5 h-3.5" />
                      {copied ? 'Copied!' : 'Copy text'}
                    </button>
                  </div>
                </div>
              </details>
            </div>
          </div>

          {/* Print-Only Bottom Brand Footer Pinned to Edge of A4 */}
          <div className="hidden print:flex items-center justify-between px-14 py-5 bg-[#f7eef9] border-t-2 border-[#d4af70] text-[0.76rem] text-purple-muted mt-auto">
            <span>No tax added · Payment summary only</span>
            <span className="font-medium text-purple-dark">
              Bella Beauty Salon · Srirangam, Trichy · {SALON_PHONE}
            </span>
          </div>
        </div>
      )}
    </Modal>
  );
}
