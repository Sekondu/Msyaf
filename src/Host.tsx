// "Become a host" screen: the pitch for farm owners. Icons are drawn in the
// brand's visual language (thin teal strokes + a gold sun, echoing the logo)
// rather than stock/emoji glyphs.
import { Link } from 'react-router-dom';
import type { ReactNode } from 'react';

// Each perk's mark: a 24x24 line drawing that shares the logo's DNA.
const CalendarMark = (
  <svg viewBox="0 0 24 24" fill="none" width="24" height="24">
    <rect x="3.5" y="5" width="17" height="15" rx="3.5" stroke="var(--accent)" strokeWidth="1.6" />
    <path d="M3.5 9.5h17M8 3.5v3M16 3.5v3" stroke="var(--accent)" strokeWidth="1.6" strokeLinecap="round" />
    <circle cx="15.8" cy="14.6" r="1.9" fill="var(--gold)" />
  </svg>
);

const ShieldMark = (
  <svg viewBox="0 0 24 24" fill="none" width="24" height="24">
    <path d="M12 3l7 3v5c0 4.4-3 7.4-7 8.6C8 21.4 5 18.4 5 14V6l7-3z" stroke="var(--accent)" strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M9 12l2.1 2.2L15.4 10" stroke="var(--gold)" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// A page carrying the exact logo motif (wave + sun) — "your own branded page".
const PageMark = (
  <svg viewBox="0 0 24 24" fill="none" width="24" height="24">
    <rect x="4.5" y="3.5" width="15" height="17" rx="3" stroke="var(--accent)" strokeWidth="1.6" />
    <path d="M7 15 Q9.5 11.8 12 15 T17 14.4" stroke="var(--accent)" strokeWidth="1.6" strokeLinecap="round" fill="none" />
    <circle cx="15.4" cy="8.6" r="1.9" fill="var(--gold)" />
  </svg>
);

const PERKS: { icon: ReactNode; title: string; sub: string }[] = [
  { icon: CalendarMark, title: 'تقويم يدير الحجوزات عنك', sub: 'حدد أيامك وأسعارك، والزوار يطلبون الحجز مباشرة — لا رسائل ضائعة.' },
  { icon: ShieldMark, title: 'أنت صاحب القرار', sub: 'كل طلب يصلك باسم الزائر ورقمه وعدد الضيوف، وتقبله أو ترفضه بضغطة.' },
  { icon: PageMark, title: 'صفحة أنيقة باسم مزرعتك', sub: 'صور وميزات وأسعار بهوية مصيف — أرسل رابطها بدل منشور فيسبوك.' },
];

export function Host() {
  return (
    <div className="pb-10" style={{ animation: 'screenIn 0.28s ease' }}>
      <header className="px-[22px] pt-16">
        {/* Brand scene tile: teal field, white farmhouse on a wavy hill, gold sun */}
        <div className="w-[60px] h-[60px] rounded-[18px] bg-[var(--accent)] flex items-center justify-center overflow-hidden">
          <svg width="38" height="38" viewBox="0 0 40 40" fill="none">
            <circle cx="29" cy="12" r="3.4" fill="var(--gold)" />
            <path d="M13 18l7-5.5 7 5.5" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M15.5 16.5V25h9v-8.5" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M4 30 Q12 24 20 30 T36 30" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" fill="none" opacity="0.9" />
          </svg>
        </div>

        <h1 className="mt-[18px] text-[26px] font-bold leading-[1.5]">
          ضيّف مزرعتك
          <br />
          على مصيف
        </h1>
        <p className="mt-2.5 text-[13.5px] font-light leading-[2] text-[#4A5A64]">
          انقل إعلانك من مجموعات فيسبوك إلى صفحة أنيقة تُحجز من التقويم مباشرة، بدون رسائل ضائعة ولا تعليقات.
        </p>
      </header>

      {/* Perks as clean rows (branded icon tile + text) */}
      <div className="flex flex-col px-[22px] pt-6">
        {PERKS.map((p, i) => (
          <div key={p.title} className={'flex gap-3.5 items-start py-4' + (i > 0 ? ' border-t border-[var(--line)]' : '')}>
            <div className="w-11 h-11 shrink-0 rounded-[13px] bg-[#E8F2F4] flex items-center justify-center">{p.icon}</div>
            <div className="pt-0.5">
              <div className="text-[14.5px] font-semibold">{p.title}</div>
              <div className="text-[12.5px] font-light text-[var(--muted)] leading-[1.8] mt-1">{p.sub}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="px-[22px] pt-6">
        <a
          href="https://wa.me/963991552222"
          target="_blank"
          rel="noreferrer"
          className="flex items-center justify-center gap-2.5 py-4 rounded-[15px] bg-[#23A455] text-white text-[15px] font-semibold active:scale-[0.98] transition-transform no-underline"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="#FFFFFF">
            <path d="M12 2a9.9 9.9 0 0 0-8.5 15L2 22l5.2-1.4A10 10 0 1 0 12 2zm5.8 14.1c-.25.7-1.4 1.3-2 1.4-.5.1-1.2.15-1.9-.1-.45-.14-1-.32-1.75-.64-3.1-1.33-5.1-4.43-5.25-4.64-.15-.2-1.25-1.66-1.25-3.17 0-1.5.8-2.24 1.1-2.55.28-.3.6-.37.8-.37h.6c.2 0 .45-.04.7.53.25.6.85 2.1.93 2.25.07.15.12.33.02.53-.1.2-.15.33-.3.5l-.45.53c-.15.15-.3.32-.13.62.17.3.75 1.24 1.6 2 1.1 1 2.03 1.3 2.32 1.44.3.15.46.13.63-.07.17-.2.72-.84.92-1.13.2-.3.4-.25.66-.15.27.1 1.7.8 2 .95.3.15.48.22.55.34.07.13.07.72-.18 1.42z" />
          </svg>
          تواصل معنا عبر واتساب
        </a>
        <p className="mt-3 text-center text-[12px] font-light text-[var(--faint)]">نرد خلال ساعات ونجهّز حسابك ببضع دقائق</p>

        <Link
          to="/login"
          className="mt-[22px] w-full box-border py-[15px] rounded-[15px] border-[1.5px] border-[var(--line-2)] bg-white text-[var(--ink)] text-[14px] font-semibold flex items-center justify-center active:scale-[0.98] transition-transform no-underline"
        >
          أنا مضيف بالفعل — تسجيل الدخول
        </Link>
      </div>
    </div>
  );
}
