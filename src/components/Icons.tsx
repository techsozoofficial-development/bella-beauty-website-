interface IconProps {
  className?: string;
}

export function CalendarIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.65}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="5" width="18" height="16" rx="3" />
      <path d="M7.5 3v4M16.5 3v4M3 10h18m-13 5 2.5 2.5 5-5" />
    </svg>
  );
}

export function PinIcon({ className = 'w-[18px] h-[18px]' }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

export function LotusIcon({ className = 'w-10 h-[26px]' }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 54 32" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth={1.4}>
        <path d="M27 29Q13 18 27 2Q41 18 27 29ZM27 29Q10 27 10 8Q18 10 21 16M27 29Q44 27 44 8Q36 10 33 16M27 29Q9 33 2 17L12 19M27 29Q45 33 52 17L42 19" />
      </g>
    </svg>
  );
}

export function SparkIcon({
  className,
  x,
  y,
  width,
  height,
}: {
  className?: string;
  x?: number;
  y?: number;
  width?: number;
  height?: number;
}) {
  return (
    <svg
      className={className}
      viewBox="0 0 40 50"
      x={x}
      y={y}
      width={width}
      height={height}
      aria-hidden="true"
    >
      <path
        fill="currentColor"
        d="M20 0C22 20 25 23 40 25C25 27 22 30 20 50C18 30 15 27 0 25C15 23 18 20 20 0Z"
      />
    </svg>
  );
}

export function HeroSparkles({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 64 65" aria-hidden="true">
      <SparkIcon width={37} height={49} y={15} />
      <SparkIcon width={21} height={28} x={37} />
      <SparkIcon width={13} height={16} x={41} y={38} />
    </svg>
  );
}

export function HeroWave({ className }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 1440 86"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path d="M0 12C440 164 896 -42 1440 44V88H0Z" fill="#f1e5f6" opacity=".72" />
      <path d="M0 28C405 154 1040 -23 1440 61V88H0Z" fill="#fffcf9" />
      <path
        d="M0 16C448 166 1041 -61 1440 51"
        fill="none"
        stroke="#d4af70"
        strokeWidth={1.5}
      />
    </svg>
  );
}

export function HeartIcon({
  className = 'w-5 h-5',
  filled = false,
}: IconProps & { filled?: boolean }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={1.65}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 21 3 12C-3 4 7-1 12 6 17-1 27 4 21 12Z" />
    </svg>
  );
}
