// Small pieces shared across the admin screens. Same philosophy as the app's
// ui.tsx: if something ends up used in only one place, inline it instead.
import type { ReactNode } from 'react';

// Colored status pill. Pass one of the tone presets.
const TONES: Record<string, { bg: string; fg: string }> = {
  teal: { bg: '#E8F2F4', fg: '#0C7B93' },
  green: { bg: '#E4F4E9', fg: '#1E7A42' },
  amber: { bg: '#FBF3E0', fg: '#9A6B14' },
  red: { bg: '#FBEAE5', fg: '#B3402A' },
  gray: { bg: '#EEEAE0', fg: '#6B7A85' },
};

export function Badge({ tone, children }: { tone: keyof typeof TONES; children: ReactNode }) {
  const t = TONES[tone];
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-semibold whitespace-nowrap" style={{ background: t.bg, color: t.fg }}>
      {children}
    </span>
  );
}

// Centered modal dialog. `onClose` fires on backdrop click / Escape isn't wired
// (kept intentionally minimal); pass the form + buttons as children.
export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(23,37,45,0.45)' }} onClick={onClose}>
      <div className="w-full max-w-[440px] bg-white rounded-[20px] p-6" style={{ boxShadow: 'var(--shadow-card)' }} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-[17px] font-bold">{title}</h2>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-[var(--sand)] text-[var(--muted)] text-[16px] leading-none active:scale-90 transition-transform" aria-label="إغلاق">×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

export const INPUT_CLASS =
  'w-full box-border px-3.5 py-2.5 rounded-xl border-[1.5px] border-[var(--line-2)] bg-white text-[14px] text-[var(--ink)] outline-none focus:border-[var(--accent)]';

export const LABEL_CLASS = 'text-[12.5px] font-medium text-[#3D4C55]';
