export function LogoMark({ size = 40, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect width="64" height="64" rx="14" fill="#1C1030" />
      <path d="M12 16 L24 48 L30 34 L20 16 Z" fill="white" />
      <path d="M30 16 L46 46 L38 46 L30 30 L26 16 Z" fill="white" />
      <path d="M40 20 L52 14 L48 28 L40 28 Z" fill="#FFD23F" />
    </svg>
  );
}

export function LogoText({ light = false }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-3">
      <LogoMark size={38} />
      <span
        className={`font-[family-name:var(--font-bodoni)] text-2xl font-bold tracking-wide ${
          light ? 'text-white' : 'text-[#1C1030]'
        }`}
      >
        VIDITRECH
      </span>
    </span>
  );
}
