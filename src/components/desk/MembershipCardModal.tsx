import { useState } from 'react';
import {
  buildMembershipWhatsAppMessage,
  formatCardDate,
  getMembershipStatus,
  type MembershipRecord,
  type MembershipStatus,
} from '../../config/membership';
import { formatCurrency } from '../../utils/format';
import {
  downloadMembershipCardPdf,
  downloadMembershipCardPng,
  shareMembershipCardOnWhatsApp,
} from '../../utils/membershipCardRenderer';
import { Modal } from '../Modal';
import { MembershipCard } from './MembershipCard';

interface MembershipCardModalProps {
  record: MembershipRecord | null;
  whatsAppNumber: string;
  today: string;
  onClose: () => void;
}

const STATUS_BADGE: Record<MembershipStatus, string> = {
  Active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Expiring Soon': 'bg-amber-50 text-amber-800 border-amber-200',
  Upcoming: 'bg-sky-50 text-sky-700 border-sky-200',
  Expired: 'bg-rose-50 text-rose-700 border-rose-200',
};

function DownloadIcon() {
  return (
    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z" />
    </svg>
  );
}

export function MembershipCardModal({
  record,
  whatsAppNumber,
  today,
  onClose,
}: MembershipCardModalProps) {
  const [busy, setBusy] = useState<'png' | 'pdf' | 'wa' | null>(null);
  const [feedback, setFeedback] = useState<{ tone: 'info' | 'error'; text: string } | null>(null);

  const statusInfo = record
    ? getMembershipStatus(record.joiningDate, record.expiryDate, today)
    : null;
  const welcomeMessage = record ? buildMembershipWhatsAppMessage(record) : '';

  const handlePng = async () => {
    if (!record) return;
    setBusy('png');
    setFeedback(null);
    try {
      const file = await downloadMembershipCardPng(record);
      setFeedback({ tone: 'info', text: `Downloaded high-resolution PNG: ${file} (1536×1024).` });
    } catch (err) {
      setFeedback({ tone: 'error', text: (err as Error).message || 'PNG export failed.' });
    } finally {
      setBusy(null);
    }
  };

  const handlePdf = async () => {
    if (!record) return;
    setBusy('pdf');
    setFeedback(null);
    try {
      const file = await downloadMembershipCardPdf(record);
      setFeedback({ tone: 'info', text: `Downloaded print-ready PDF: ${file}.` });
    } catch (err) {
      setFeedback({ tone: 'error', text: (err as Error).message || 'PDF export failed.' });
    } finally {
      setBusy(null);
    }
  };

  const handleWhatsAppShare = async () => {
    if (!record) return;
    setBusy('wa');
    setFeedback(null);
    try {
      const result = await shareMembershipCardOnWhatsApp(record, whatsAppNumber);
      setFeedback({ tone: 'info', text: result.message });
    } catch (err) {
      setFeedback({ tone: 'error', text: (err as Error).message || 'WhatsApp share failed.' });
    } finally {
      setBusy(null);
    }
  };

  return (
    <Modal
      open={Boolean(record)}
      onClose={onClose}
      labelledBy="membershipCardModalTitle"
      className="w-[min(760px,95vw)] bg-[#fffcf9]"
      closeLabel="Close"
    >
      {record && statusInfo && (
        <div className="p-5 min-[640px]:p-7 space-y-5">
          {/* Header */}
          <div className="flex flex-wrap items-start justify-between gap-3 pr-8">
            <div>
              <p className="text-[0.72rem] uppercase tracking-[0.18em] font-bold text-purple-kicker">
                Digital Membership Card
              </p>
              <h2
                id="membershipCardModalTitle"
                className="text-[1.9rem] min-[640px]:text-[2.25rem] leading-tight text-heading m-0 mt-0.5"
              >
                {record.membershipPlan} · {record.membershipId}
              </h2>
            </div>
            <span
              className={`inline-flex items-center rounded-full border px-3 py-1 text-[0.76rem] font-semibold ${STATUS_BADGE[statusInfo.status]}`}
            >
              {statusInfo.label}
            </span>
          </div>

          {/* Live exact 1536×1024 Canvas preview */}
          <MembershipCard record={record} />

          {/* Summary metadata */}
          <div className="grid grid-cols-2 min-[560px]:grid-cols-4 gap-3 rounded-2xl bg-[#faf5fc] border border-[#eadced] p-4 text-[0.84rem]">
            <div>
              <p className="text-[0.7rem] uppercase tracking-[0.12em] text-purple-soft font-semibold">
                Member
              </p>
              <p className="font-medium text-heading mt-0.5 break-words">{record.customerName}</p>
            </div>
            <div>
              <p className="text-[0.7rem] uppercase tracking-[0.12em] text-purple-soft font-semibold">
                Discount / Fee
              </p>
              <p className="font-medium text-purple mt-0.5 tabular-nums">
                {record.discountPercentage}% · {formatCurrency(record.membershipPrice)}
              </p>
            </div>
            <div>
              <p className="text-[0.7rem] uppercase tracking-[0.12em] text-purple-soft font-semibold">
                Valid From
              </p>
              <p className="font-medium text-heading mt-0.5 tabular-nums">
                {formatCardDate(record.joiningDate)}
              </p>
            </div>
            <div>
              <p className="text-[0.7rem] uppercase tracking-[0.12em] text-purple-soft font-semibold">
                Valid Until
              </p>
              <p className="font-medium text-heading mt-0.5 tabular-nums">
                {formatCardDate(record.expiryDate)}
              </p>
            </div>
          </div>

          {feedback && (
            <p
              role={feedback.tone === 'error' ? 'alert' : 'status'}
              className={`rounded-2xl px-4 py-3 text-[0.84rem] leading-relaxed border ${
                feedback.tone === 'error'
                  ? 'bg-rose-50 border-rose-200 text-rose-700'
                  : 'bg-[#f4ecfa] border-[#dfc6eb] text-[#4b2358]'
              }`}
            >
              {feedback.text}
            </p>
          )}

          {/* Action buttons */}
          <div className="grid grid-cols-1 min-[520px]:grid-cols-3 gap-2.5">
            <button
              type="button"
              disabled={busy !== null}
              onClick={() => void handlePng()}
              className="btn-primary hero-cta-sheen min-h-[46px] px-4 py-2 text-[0.88rem] gap-2 disabled:opacity-60"
            >
              <DownloadIcon />
              {busy === 'png' ? 'Exporting PNG...' : 'Download PNG'}
            </button>

            <button
              type="button"
              disabled={busy !== null}
              onClick={() => void handlePdf()}
              className="btn-ghost min-h-[46px] px-4 py-2 text-[0.88rem] gap-2 bg-white disabled:opacity-60"
            >
              <DownloadIcon />
              {busy === 'pdf' ? 'Exporting PDF...' : 'Download PDF'}
            </button>

            <button
              type="button"
              disabled={busy !== null}
              onClick={() => void handleWhatsAppShare()}
              className="inline-flex items-center justify-center gap-2 min-h-[46px] rounded-full bg-[#25D366] hover:bg-[#1fbd5a] text-white px-4 py-2 text-[0.88rem] font-medium shadow-sm transition-colors disabled:opacity-60"
            >
              <WhatsAppIcon />
              {busy === 'wa' ? 'Preparing...' : 'Share on WhatsApp'}
            </button>
          </div>

          {/* Collapsible WhatsApp message preview */}
          <details className="group rounded-2xl border border-[#e7d8ee] bg-[#faf6fc] overflow-hidden">
            <summary className="list-none cursor-pointer flex items-center justify-between px-4 py-3 text-[0.84rem] font-medium text-purple hover:bg-[#f4eaf8] transition-colors">
              <span>Preview WhatsApp welcome message</span>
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
              <pre className="whitespace-pre-wrap break-words font-sans text-[0.82rem] leading-[1.6] text-[#3f2546] bg-white rounded-xl border border-[#eadced] p-3.5 mt-2">
                {welcomeMessage}
              </pre>
            </div>
          </details>
        </div>
      )}
    </Modal>
  );
}
