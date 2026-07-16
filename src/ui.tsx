// Small pieces shared across screens. Everything here is used in at least
// three places — if something ends up used only once, inline it instead.
import type { ReactNode } from 'react';
import type { Media } from './data';
import { Logo } from './Logo';

// Pill filter/toggle button. Caller controls padding + font-size via className.
export function Chip({
  active,
  onClick,
  children,
  activeColor = 'var(--accent)',
  className = '',
}: {
  active: boolean;
  onClick?: () => void;
  children: ReactNode;
  activeColor?: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`shrink-0 whitespace-nowrap rounded-full border cursor-pointer transition-colors ${className}`}
      style={{
        background: active ? activeColor : '#FFFFFF',
        color: active ? '#FFFFFF' : '#4A5A64',
        borderColor: active ? 'transparent' : 'var(--line-2)',
        fontWeight: active ? 600 : 400,
      }}
    >
      {children}
    </button>
  );
}

// Round back button (RTL chevron points right → goes "back").
export function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-[38px] h-[38px] shrink-0 rounded-full border border-[var(--line-2)] bg-white flex items-center justify-center active:scale-90 transition-transform"
      aria-label="رجوع"
    >
      <svg width="9" height="15" viewBox="0 0 12 20" fill="none">
        <path d="M2 2l8 8-8 8" stroke="#17252D" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}

// The farm's cover: first photo/video if it has any, otherwise a decorative
// brand panel. Pass height via className, and badges as children (overlaid).
export function FarmMedia({ media, className = '', children }: { media?: Media[]; className?: string; children?: ReactNode }) {
  const cover = media && media[0];
  return (
    <div className={`relative overflow-hidden bg-[var(--accent)] ${className}`}>
      {cover ? (
        <>
          {cover.type === 'video' ? (
            <video src={cover.url} muted playsInline preload="metadata" className="absolute inset-0 w-full h-full object-cover" />
          ) : (
            <img src={cover.url} alt="" className="absolute inset-0 w-full h-full object-cover" />
          )}
          {/* Scrim so overlaid badges stay legible on any photo. */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{ background: 'linear-gradient(to top, rgba(23,37,45,0.28), rgba(23,37,45,0) 38%), linear-gradient(to bottom, rgba(23,37,45,0.16), rgba(23,37,45,0) 30%)' }}
          />
        </>
      ) : (
        <>
          {/* Soft hills fill the panel — safe to stretch to any card size. */}
          <svg viewBox="0 0 400 200" preserveAspectRatio="none" className="absolute inset-0 w-full h-full">
            <path d="M0 150 Q100 110 200 140 T400 132 L400 200 L0 200 Z" fill="rgba(255,255,255,0.10)" />
            <path d="M0 170 Q120 138 240 162 T400 152 L400 200 L0 200 Z" fill="rgba(255,255,255,0.16)" />
          </svg>
          {/* Centered brand mark at a fixed size, so it stays perfectly
              proportioned — the old stretched <circle> sun became an oval. */}
          <div className="absolute inset-0 flex items-center justify-center">
            <Logo size={54} stroke="rgba(255,255,255,0.92)" />
          </div>
        </>
      )}
      {children}
    </div>
  );
}

// Shared text input / textarea styling.
export const INPUT_CLASS =
  'w-full box-border px-4 py-3.5 rounded-2xl border-[1.5px] border-[var(--line-2)] bg-white text-[14.5px] text-[var(--ink)] outline-none focus:border-[var(--accent)]';
