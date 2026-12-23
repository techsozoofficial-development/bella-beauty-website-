import {
  doc,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  CARD_TEMPLATE_VERSION,
  MEMBERSHIP_PLANS,
  calculateExpiryDate,
  formatMembershipId,
  type MembershipPlanId,
  type MembershipRecord,
} from '../config/membership';
import { db } from './firebase';

export interface ActivateMembershipInput {
  customerId: number;
  customerName: string;
  plan: MembershipPlanId;
  joiningDate: string;
}

/**
 * Future backend integration boundary for WhatsApp Business Cloud API.
 * No paid API keys or credentials are ever stored in the frontend.
 */
export interface WhatsAppCloudApiAdapter {
  sendMembershipCard: (payload: {
    toWhatsAppNumber: string;
    record: MembershipRecord;
    cardPngBlob: Blob;
    message: string;
  }) => Promise<{ queued: boolean; mode: 'manual' | 'cloud-api' }>;
}

/**
 * Allocates the next unique sequential Membership ID for a plan using an
 * atomic Firestore transaction on `membershipCounters/{plan}` so concurrent
 * admins can NEVER produce duplicate or reused IDs.
 */
export async function allocateMembershipId(
  plan: MembershipPlanId,
  _existingRecords: readonly MembershipRecord[],
  isLive: boolean,
): Promise<string> {
  if (!isLive || !db) {
    throw new Error('Firebase Firestore must be connected to allocate a live Membership ID.');
  }
  const counterRef = doc(db, 'membershipCounters', plan);
  const nextSeq = await runTransaction(db, async (tx) => {
    const snap = await tx.get(counterRef);
    const current = snap.exists() ? Number(snap.data().lastSequence ?? 0) : 0;
    const next = (Number.isFinite(current) && current >= 0 ? Math.floor(current) : 0) + 1;
    tx.set(
      counterRef,
      {
        plan,
        lastSequence: next,
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );
    return next;
  });
  return formatMembershipId(plan, nextSeq);
}

export function getNextLocalSequence(
  plan: MembershipPlanId,
  existingRecords: readonly MembershipRecord[],
): number {
  const prefix = `BB-${MEMBERSHIP_PLANS[plan].code}-`;
  let maxSeq = 0;
  for (const rec of existingRecords) {
    if (rec.membershipId.startsWith(prefix)) {
      const num = Number(rec.membershipId.slice(prefix.length));
      if (Number.isInteger(num) && num > maxSeq) {
        maxSeq = num;
      }
    }
  }
  return maxSeq + 1;
}

export function buildMembershipRecord(
  membershipId: string,
  input: ActivateMembershipInput,
  nowIso = new Date().toISOString(),
): MembershipRecord {
  const plan = MEMBERSHIP_PLANS[input.plan];
  return {
    membershipId,
    customerId: input.customerId,
    customerName: input.customerName.trim(),
    membershipPlan: input.plan,
    membershipPrice: plan.price,
    discountPercentage: plan.discountPercent,
    joiningDate: input.joiningDate,
    expiryDate: calculateExpiryDate(input.joiningDate),
    createdAt: nowIso,
    updatedAt: nowIso,
    cardGeneratedAt: nowIso,
    templateVersion: CARD_TEMPLATE_VERSION,
  };
}

export async function saveMembershipDoc(record: MembershipRecord): Promise<void> {
  if (!db) return;
  await setDoc(doc(db, 'memberships', record.membershipId), {
    membershipId: record.membershipId,
    customerId: record.customerId,
    customerName: record.customerName,
    membershipPlan: record.membershipPlan,
    membershipPrice: record.membershipPrice,
    discountPercentage: record.discountPercentage,
    joiningDate: record.joiningDate,
    expiryDate: record.expiryDate,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
    cardGeneratedAt: record.cardGeneratedAt,
    templateVersion: record.templateVersion,
  });
}

export async function updateMembershipRecordDoc(
  membershipId: string,
  patch: Partial<Pick<MembershipRecord, 'customerName' | 'joiningDate' | 'expiryDate' | 'cardGeneratedAt'>>,
): Promise<void> {
  if (!db) return;
  await updateDoc(doc(db, 'memberships', membershipId), {
    ...patch,
    updatedAt: new Date().toISOString(),
  });
}
