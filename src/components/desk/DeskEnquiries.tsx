import { useMemo, useState } from 'react';
import { formatDateLabel } from '../../utils/format';
import type { BookingEnquiryItem } from './types';

interface DeskEnquiriesProps {
  enquiries: BookingEnquiryItem[];
  onDelete: (id: string) => Promise<void> | void;
}

function formatReceived(ms: number): string {
  if (!ms) return 'Just now';
  return new Date(ms).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'Asia/Kolkata',
  });
}

function buildReplyUrl(item: BookingEnquiryItem): string {
  const digits = item.phone.replace(/\D/g, '').slice(-10);
  const serviceSummary = item.services.slice(0, 5).join(', ');
  const more = item.services.length > 5 ? ` (+${item.services.length - 5} more)` : '';
  const schedule =
    item.date && item.time
      ? ` for ${formatDateLabel(item.date)} at ${item.time} IST`
      : item.date
        ? ` for ${formatDateLabel(item.date)}`
        : '';
  const message = `Hello ${item.name}, thank you for contacting Bella Beauty Salon regarding ${serviceSummary}${more}${schedule}. We'd be happy to confirm your booking!`;
  return digits.length === 10
    ? `https://wa.me/91${digits}?text=${encodeURIComponent(message)}`
    : `https://wa.me/?text=${encodeURIComponent(message)}`;
}

export function DeskEnquiries({ enquiries, onDelete }: DeskEnquiriesProps) {
  const [query, setQuery] = useState('');
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return enquiries;
    return enquiries.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.phone.toLowerCase().includes(q) ||
        item.services.some((s) => s.toLowerCase().includes(q)) ||
        (item.notes ?? '').toLowerCase().includes(q),
    );
  }, [enquiries, query]);

  const handleConfirmDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await onDelete(id);
      setConfirmId(null);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[0.78rem] uppercase tracking-[0.18em] font-bold text-purple-kicker">
            Website leads
          </p>
          <h1 className="text-[clamp(2.4rem,4vw,3.5rem)] mt-1 leading-[1.02] text-heading">
            Booking <em className="text-purple-em italic">enquiries</em>
          </h1>
        </div>
        <p className="text-[0.9rem] text-purple-muted tabular-nums">
          {enquiries.length} saved {enquiries.length === 1 ? 'enquiry' : 'enquiries'}
        </p>
      </div>

      <div className="mt-5">
        <input
          type="search"
          aria-label="Search booking enquiries"
          placeholder="Search by name, phone or service"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="field-input max-w-[420px] rounded-full bg-white px-5 py-2.5"
        />
      </div>

      {filtered.length === 0 ? (
        <section className="mt-6 rounded-[24px] bg-white border border-[#ece0ef] p-10 text-center shadow-[0_12px_28px_-20px_rgba(54,24,63,0.12)]">
          <p className="font-display text-3xl text-heading">
            {enquiries.length === 0 ? 'No website enquiries yet' : 'No matching enquiries'}
          </p>
          <p className="mt-2 text-[0.94rem] text-purple-muted">
            {enquiries.length === 0
              ? 'When visitors submit the booking form on the website, their enquiries appear here automatically.'
              : 'Try searching with a different name, number or service.'}
          </p>
        </section>
      ) : (
        <div className="mt-6 grid grid-cols-1 min-[1100px]:grid-cols-2 gap-4">
          {filtered.map((item) => {
            const isConfirming = confirmId === item.id;
            const isDeleting = deletingId === item.id;

            return (
              <article
                key={item.id}
                className="rounded-[22px] bg-white border border-[#ece0ef] p-5 shadow-[0_10px_24px_-18px_rgba(54,24,63,0.15)] flex flex-col gap-3.5"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h2 className="text-[1.45rem] leading-tight text-heading m-0 break-words">
                      {item.name}
                    </h2>
                    <a
                      href={`tel:+91${item.phone.replace(/\D/g, '').slice(-10)}`}
                      className="text-[0.92rem] text-purple underline underline-offset-4 mt-0.5 inline-block"
                    >
                      +91 {item.phone}
                    </a>
                  </div>
                  <span className="text-[0.76rem] text-purple-muted whitespace-nowrap">
                    {formatReceived(item.createdAtMs)}
                  </span>
                </div>

                {(item.date || item.time) && (
                  <p className="text-[0.88rem] text-[#55385e] m-0">
                    Preferred visit:{' '}
                    <strong>
                      {item.date ? formatDateLabel(item.date) : 'Date open'}
                      {item.time ? ` · ${item.time} IST` : ''}
                    </strong>
                  </p>
                )}

                <div className="flex flex-wrap gap-1.5">
                  {item.services.map((serviceName, idx) => (
                    <span
                      key={`${item.id}-${idx}`}
                      className="inline-flex items-center rounded-full bg-[#f7effa] border border-[#e7d8ee] px-3 py-1 text-[0.8rem] text-[#552269]"
                    >
                      {serviceName}
                    </span>
                  ))}
                </div>

                {item.notes && (
                  <p className="text-[0.9rem] text-[#5d4664] bg-[#faf5fc] border border-[#efe4f3] rounded-xl px-3.5 py-2.5 m-0 whitespace-pre-line break-words">
                    {item.notes}
                  </p>
                )}

                <div className="mt-auto pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#f2e8f6]">
                  <a
                    href={buildReplyUrl(item)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary min-h-[40px] px-4 py-1.5 text-[0.86rem]"
                  >
                    Reply on WhatsApp
                  </a>

                  {isConfirming ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={isDeleting}
                        onClick={() => void handleConfirmDelete(item.id)}
                        className="inline-flex items-center justify-center min-h-[38px] rounded-full bg-[#be2444] hover:bg-[#9f1c37] disabled:opacity-60 text-white px-3.5 py-1 text-[0.82rem] font-medium"
                      >
                        {isDeleting ? 'Deleting...' : 'Confirm delete'}
                      </button>
                      <button
                        type="button"
                        disabled={isDeleting}
                        onClick={() => setConfirmId(null)}
                        className="btn-ghost min-h-[38px] px-3 py-1 text-[0.82rem] bg-white"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmId(item.id)}
                      className="text-[0.84rem] text-[#8d2d45] hover:text-[#6d1930] underline underline-offset-4 px-2 py-1"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}
