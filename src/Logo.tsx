// The Msyaf brand mark: a wavy water/hill line with a small gold sun.
// This is our identity — reuse it everywhere instead of a generic icon.
export function Logo({ size = 22, stroke = '#FFFFFF' }: { size?: number; stroke?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-label="مصيف">
      <path
        d="M3 14.5 Q7.5 9.5 12 14.5 T21 14.5"
        fill="none"
        stroke={stroke}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="17.5" cy="7" r="2.6" fill="#F4B840" />
    </svg>
  );
}
