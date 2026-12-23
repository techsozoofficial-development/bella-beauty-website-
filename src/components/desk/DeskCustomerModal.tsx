import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  MEMBERSHIP_PLANS,
  PLAN_NAMES,
  calculateExpiryDate,
  formatCardDate,
  formatMembershipId,
  getMembershipStatus,
  isValidIsoDate,
  type MembershipPlanId,
  type MembershipRecord,
  type MembershipStatus,
  type PlanName,
} from '../../config/membership';
import { getNextLocalSequence } from '../../lib/membershipService';
import { formatCurrency } from '../../utils/format';
import { Modal } from '../Modal';
import type { Customer } from './types';

interface DeskCustomerModalProps {
  open: boolean;
  today: string;
  editId: number | null;
  people: Customer[];
  memberships: MembershipRecord[];
  onClose: () => void;
  onSave: (customer: Customer, editId: number | null) => Promise<void> | void;
}

const STATUS_STYLE: Record<MembershipStatus, string> = {
  Active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Expiring Soon': 'bg-amber-50 text-amber-800 border-amber-200',
  Upcoming: 'bg-sky-50 text-sky-700 border-sky-200',
  Expired: 'bg-rose-50 text-rose-700 border-rose-200',
};

export function DeskCustomerModal({
  open,
  today,
  editId,
  people,
  memberships,
  onClose,
  onSave,
}: DeskCustomerModalProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [wa, setWa] = useState('');
  const [plan, setPlan] = useState<PlanName>('None');
  const [start, setStart] = useState(today);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const submitLockRef = useRef(false);

  useEffect(() => {
    if (!open) return;
    const existing = editId != null ? people[editId] : undefined;
    setName(existing?.name ?? '');
    setPhone(existing?.phone ?? '');
    setWa(existing?.wa ?? '');
    setPlan(existing?.plan ?? 'None');
    setStart(existing?.start ?? today);
    setError('');
    setSubmitting(false);
    submitLockRef.current = false;
  }, [open, editId, people, today]);

  // Existing active/latest membership record for the customer when editing
  const existingRecord = useMemo(() => {
    if (editId == null) return null;
    const matches = memberships
      .filter((m) => m.customerId === editId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return matches[0] ?? null;
  }, [editId, memberships]);

  const planDetails = useMemo(() => {
    if (plan === 'None') return null;
    const cfg = MEMBERSHIP_PLANS[plan as MembershipPlanId];
    const expiryDate = isValidIsoDate(start) ? calculateExpiryDate(start) : '';
    const statusInfo = expiryDate ? getMembershipStatus(start, expiryDate, today) : null;
    const keepsExistingId =
      existingRecord !== null && existingRecord.membershipPlan === plan;
    const membershipIdPreview = keepsExistingId
      ? existingRecord.membershipId
      : formatMembershipId(plan, getNextLocalSequence(plan, memberships));

    return {
      cfg,
      expiryDate,
      statusInfo,
      keepsExistingId,
      membershipIdPreview,
    };
  }, [plan, start, today, existingRecord, memberships]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitLockRef.current) return;

    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Please enter a customer name.');
      return;
    }
    if (plan !== 'None' && !isValidIsoDate(start)) {
      setError('Choose a valid membership joining date.');
      return;
    }
    if (people.some((p, i) => i !== editId && p.phone === phone)) {
      setError('That mobile number already has a profile.');
      return;
    }

    submitLockRef.current = true;
    setSubmitting(true);
    setError('');
    try {
      await onSave(
        {
          name: trimmedName,
          phone,
          wa: wa || phone,
          plan,
          start: isValidIsoDate(start) ? start : today,
        },
        editId,
      );
    } catch (err) {
      setError((err as Error).message || 'Could not save customer profile.');
      submitLockRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      labelledBy="deskCustomerTitle"
      className="w-[min(560px,95vw)] bg-white"
      closeLabel="Close"
    >
      <div className="p-[32px_18px_22px] min-[681px]:p-8">
        <h2 id="deskCustomerTitle" className="text-[2rem] mb-5">
          {editId == null ? 'Add customer' : 'Edit profile'}
        </h2>
        <form onSubmit={(e) => void handleSubmit(e)}>
          <label className="block mt-3 text-[0.92rem]">
            Customer Name (English or Tamil)
            <input
              type="text"
              required
              maxLength={80}
              placeholder="e.g. Priya R or பிரியா"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="field-input mt-1.5 p-[11px]"
            />
          </label>

          <div className="grid grid-cols-1 min-[681px]:grid-cols-2 gap-x-3">
            <label className="block mt-4 text-[0.92rem]">
              Mobile Number
              <input
                type="tel"
                inputMode="numeric"
                pattern="[0-9]{10}"
                maxLength={10}
                required
                placeholder="10 digits"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="field-input mt-1.5 p-[11px]"
              />
            </label>

            <label className="block mt-4 text-[0.92rem]">
              WhatsApp Number
              <input
                type="tel"
                inputMode="numeric"
                pattern="[0-9]{10}"
                maxLength={10}
                placeholder="Same as mobile"
                value={wa}
                onChange={(e) => setWa(e.target.value)}
                className="field-input mt-1.5 p-[11px]"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 min-[681px]:grid-cols-2 gap-x-3">
            <label className="block mt-4 text-[0.92rem]">
              Membership Plan
              <select
                value={plan}
                onChange={(e) => setPlan(e.target.value as PlanName)}
                className="field-input mt-1.5 p-[11px]"
              >
                {PLAN_NAMES.map((p) => (
                  <option key={p} value={p}>
                    {p === 'None'
                      ? 'No membership'
                      : `${p} · ${MEMBERSHIP_PLANS[p].discountPercent}% off (${formatCurrency(MEMBERSHIP_PLANS[p].price)})`}
                  </option>
                ))}
              </select>
            </label>

            <label className="block mt-4 text-[0.92rem]">
              Membership Joining Date
              <input
                type="date"
                required
                disabled={plan === 'None'}
                value={start}
                onChange={(e) => setStart(e.target.value)}
                className="field-input mt-1.5 p-[11px] disabled:opacity-50"
              />
            </label>
          </div>

          {/* Live Auto-Generated Membership Summary */}
          {planDetails ? (
            <div className="mt-4 rounded-2xl border border-[#e5d2ec] bg-gradient-to-br from-[#faf3fd] to-[#fef9ee] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[0.72rem] uppercase tracking-[0.16em] font-bold text-purple-kicker">
                  {planDetails.keepsExistingId
                    ? 'Existing membership preserved'
                    : 'New membership card will be generated'}
                </p>
                {planDetails.statusInfo && (
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[0.72rem] font-semibold ${STATUS_STYLE[planDetails.statusInfo.status]}`}
                  >
                    {planDetails.statusInfo.label}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 text-[0.86rem]">
                <div>
                  <span className="block text-[0.7rem] uppercase tracking-[0.12em] text-purple-soft font-semibold">
                    Membership ID
                  </span>
                  <strong className="text-heading tabular-nums">
                    {planDetails.membershipIdPreview}
                  </strong>
                </div>
                <div>
                  <span className="block text-[0.7rem] uppercase tracking-[0.12em] text-purple-soft font-semibold">
                    Expiry Date
                  </span>
                  <strong className="text-heading tabular-nums">
                    {planDetails.expiryDate ? formatCardDate(planDetails.expiryDate) : '—'}
                  </strong>
                </div>
                <div>
                  <span className="block text-[0.7rem] uppercase tracking-[0.12em] text-purple-soft font-semibold">
                    Discount
                  </span>
                  <strong className="text-purple tabular-nums">
                    {planDetails.cfg.discountPercent}% off
                  </strong>
                </div>
                <div>
                  <span className="block text-[0.7rem] uppercase tracking-[0.12em] text-purple-soft font-semibold">
                    Membership Amount
                  </span>
                  <strong className="text-heading tabular-nums">
                    {formatCurrency(planDetails.cfg.price)}
                  </strong>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-[#756779] text-[0.88rem] my-3">
              Customers without a membership will not receive a digital membership card.
            </p>
          )}

          {error && (
            <p role="alert" className="text-[#a4223c] text-sm mt-3">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="btn-primary w-full min-h-[46px] py-2.5 px-5 mt-5 mb-2 disabled:opacity-60"
          >
            {submitting
              ? 'Saving...'
              : plan !== 'None' && !planDetails?.keepsExistingId
                ? 'Save & Generate Membership Card'
                : 'Save profile'}
          </button>
        </form>
      </div>
    </Modal>
  );
}
