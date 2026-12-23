import { useEffect, useRef, useState } from 'react';
import {
  CARD_EXPORT_HEIGHT,
  CARD_EXPORT_WIDTH,
  type MembershipRecord,
} from '../../config/membership';
import { renderMembershipCardToCanvas } from '../../utils/membershipCardRenderer';

interface MembershipCardProps {
  record: MembershipRecord;
  className?: string;
}

/**
 * Responsive digital membership card preview backed by the exact same 1536×1024
 * Canvas renderer used for PNG/PDF downloads, guaranteeing preview === export.
 */
export function MembershipCard({ record, className = '' }: MembershipCardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    renderMembershipCardToCanvas(record, canvas)
      .then(() => {
        if (active) setLoading(false);
      })
      .catch((err: Error) => {
        if (!active) return;
        setLoading(false);
        setError(err.message || 'Could not render membership card.');
      });

    return () => {
      active = false;
    };
  }, [
    record.membershipId,
    record.customerName,
    record.membershipPlan,
    record.discountPercentage,
    record.joiningDate,
    record.expiryDate,
  ]);

  return (
    <div
      className={`relative w-full aspect-[3/2] rounded-[18px] overflow-hidden bg-[#2b0936] shadow-[0_22px_50px_-18px_rgba(49,6,68,0.45)] ${className}`}
    >
      <canvas
        ref={canvasRef}
        width={CARD_EXPORT_WIDTH}
        height={CARD_EXPORT_HEIGHT}
        role="img"
        aria-label={`${record.membershipPlan} membership card for ${record.customerName}, ID ${record.membershipId}`}
        className={`block w-full h-full object-contain transition-opacity duration-300 ${
          loading ? 'opacity-0' : 'opacity-100'
        }`}
      />

      {loading && (
        <div className="absolute inset-0 grid place-items-center bg-[#2e0939] text-[#f5dc9f] text-sm">
          Rendering high-res card...
        </div>
      )}

      {error && (
        <div className="absolute inset-0 grid place-items-center bg-[#2e0939] text-rose-200 text-sm p-6 text-center">
          {error}
        </div>
      )}
    </div>
  );
}
