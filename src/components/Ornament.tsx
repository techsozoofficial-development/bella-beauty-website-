import { LotusIcon } from './Icons';

export function Ornament() {
  return (
    <div
      className="reveal-zoom flex items-center justify-center gap-[13px] text-gold-orn"
      aria-hidden="true"
    >
      <span className="orn-line orn-line-left" />
      <LotusIcon className="w-10 h-[26px]" />
      <span className="orn-line orn-line-right -scale-x-100" />
    </div>
  );
}
