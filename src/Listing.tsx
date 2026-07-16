// Farm detail page: hero, info, amenities, and the booking calendar.
// Picking an available day enables the "book" CTA, which carries the chosen
// day to the request form via URL params (?m=&d=) so a refresh keeps it.
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useStore } from './store';
import { AMEN_LABEL, WD_NAMES, monthMeta, monthLabel, farmMonths, isoOf, priceLabel, startingPrice, tierHours, isPast, daysTotal, prepayTotal, fmt } from './data';
import type { Farm } from './data';
import { Logo } from './Logo';
import { FarmMedia } from './ui';

export function Listing() {
  const { id } = useParams();
  const { farms } = useStore();
  const navigate = useNavigate();
  const farm = farms.find((f) => f.id === Number(id));

  const [monthSel, setMonthSel] = useState(''); // '' → first available month
  const [selDays, setSelDays] = useState<string[]>([]); // ISO dates chosen to book
  const [slide, setSlide] = useState(0); // active photo in the hero gallery

  if (!farm) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-8 text-center">
        <p className="text-[15px] text-[var(--muted)]">لم يتم العثور على هذه المزرعة</p>
        <button onClick={() => navigate('/farms')} className="text-[14px] font-semibold text-[var(--accent)]">
          العودة إلى المزارع
        </button>
      </div>
    );
  }

  const media = farm.media ?? [];
  const price = startingPrice(farm);

  // Months this farm has availability in, and the active tab.
  const months = farmMonths(farm);
  const month = months.includes(monthSel) ? monthSel : (months[0] ?? '');

  // Total of the chosen days, and a toggle helper for the calendar.
  const hasSel = selDays.length > 0;
  const total = daysTotal(farm, selDays);
  const totalText = total.syp > 0 ? `${fmt(total.syp)} ل.س${total.hasOnRequest ? ' +' : ''}` : 'بالتواصل';
  const prepay = prepayTotal(farm, selDays); // deposit for the chosen days
  const toggleDay = (iso: string) =>
    setSelDays((cur) => (cur.includes(iso) ? cur.filter((x) => x !== iso) : cur.concat(iso)));

  // Visit hours vary per day (per tier). Show a single value if they all match,
  // otherwise say they differ per day.
  const hoursSet = new Set(farm.tiers.map((t) => tierHours(t)));
  const hoursLabel = hoursSet.size === 1 && farm.tiers[0] ? tierHours(farm.tiers[0]) : 'تختلف حسب اليوم';

  return (
    <div className="min-h-screen" style={{ animation: 'screenIn 0.28s ease' }}>
      {/* Hero */}
      <div className="relative">
        {media.length > 0 ? (
          <div
            className="flex overflow-x-auto no-scrollbar snap-x snap-mandatory"
            onScroll={(e) => setSlide(Math.round(Math.abs(e.currentTarget.scrollLeft) / e.currentTarget.clientWidth))}
          >
            {media.map((mm, i) => (
              <div key={i} className="shrink-0 w-full h-[295px] snap-start bg-[var(--accent)]">
                {mm.type === 'video' ? (
                  <video src={mm.url} controls playsInline className="w-full h-full object-cover" />
                ) : (
                  <img src={mm.url} alt="" className="w-full h-full object-cover" />
                )}
              </div>
            ))}
          </div>
        ) : (
          <FarmMedia className="h-[295px]" />
        )}

        {/* Top scrim so the close button reads on bright photos. */}
        <div
          className="absolute inset-x-0 top-0 h-24 pointer-events-none"
          style={{ background: 'linear-gradient(to bottom, rgba(23,37,45,0.28), rgba(23,37,45,0))' }}
        />

        <button
          onClick={() => navigate('/farms')}
          className="absolute top-[62px] right-4 w-10 h-10 rounded-full bg-white/95 flex items-center justify-center active:scale-90 transition-transform"
          style={{ boxShadow: 'var(--shadow-pop)' }}
          aria-label="إغلاق"
        >
          <svg width="10" height="16" viewBox="0 0 12 20" fill="none">
            <path d="M2 2l8 8-8 8" stroke="#17252D" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>

        <span className="absolute bottom-3 left-3 flex items-center gap-1.5 bg-white/95 pr-3 pl-2.5 py-1 rounded-full">
          <Logo size={14} stroke="var(--accent)" />
          <span className="text-[10.5px] font-bold text-[var(--accent)]">مصيف</span>
        </span>

        {/* Gallery position dots */}
        {media.length > 1 && (
          <div className="absolute bottom-3 right-3 flex gap-1.5">
            {media.map((_, i) => (
              <span
                key={i}
                className="h-1.5 rounded-full transition-all duration-300"
                style={{ width: i === slide ? 16 : 6, background: i === slide ? '#FFFFFF' : 'rgba(255,255,255,0.55)' }}
              />
            ))}
          </div>
        )}
      </div>

      <div className="px-[22px] pt-5">
        <span className="text-[12px] text-[var(--accent)]">{farm.city}</span>
        <div className="mt-1 flex items-start justify-between gap-3">
          <h2 className="text-[23px] font-semibold leading-[1.45]">{farm.name}</h2>
          <div className="text-start shrink-0 pt-1">
            {price.onRequest ? (
              <div className="text-[17px] font-bold text-[var(--coral)] whitespace-nowrap">بالتواصل</div>
            ) : (
              <>
                <div className="text-[10.5px] font-light text-[var(--muted)]">يبدأ من</div>
                <div className="text-[19px] font-bold text-[var(--coral)] leading-none whitespace-nowrap" dir="ltr">
                  {priceLabel(price.syp)}
                </div>
              </>
            )}
          </div>
        </div>
        <p className="mt-1.5 text-[12.5px] font-light text-[var(--muted)]">يديرها {farm.owner} · يردّ عادة خلال ساعة</p>

        {/* Time + capacity */}
        <div className="flex items-center gap-6 mt-[18px] px-[18px] py-[15px] bg-[var(--sand)] rounded-2xl">
          <div className="flex-1">
            <div className="text-[11.5px] font-light text-[var(--muted)]">وقت الزيارة</div>
            <div className="text-[14px] font-semibold mt-0.5 whitespace-nowrap" dir={hoursLabel === 'تختلف حسب اليوم' ? undefined : 'ltr'}>
              {hoursLabel}
            </div>
          </div>
          <div className="w-px h-8 bg-[#E2DAC6]" />
          <div className="flex-1">
            <div className="text-[11.5px] font-light text-[var(--muted)]">يوم كامل حتى</div>
            <div className="text-[14px] font-semibold mt-0.5">{farm.cap} شخصًا</div>
          </div>
        </div>

        {/* Deposit policy, if the lister requires one. */}
        {farm.prepay && (
          <div className="flex items-start gap-2.5 mt-3 px-[16px] py-3 rounded-2xl bg-[#FBF3E0] text-[#9A6B14]">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" className="shrink-0 mt-0.5">
              <rect x="3.5" y="6" width="17" height="12" rx="2.5" stroke="currentColor" strokeWidth="1.7" />
              <circle cx="12" cy="12" r="2.4" stroke="currentColor" strokeWidth="1.7" />
            </svg>
            <span className="text-[12.5px] font-light leading-[1.8]">
              يتطلب عربونًا مقدّمًا يُدفع قبل <span className="font-semibold">{farm.prepay.daysBefore} أيام</span> من أول يوم زيارة —
              يُحتسب حسب الأيام المختارة.
            </span>
          </div>
        )}

        <p className="mt-[18px] text-[13.5px] font-light leading-[2] text-[#3D4C55]">{farm.desc}</p>

        {/* Amenities */}
        <h3 className="mt-[26px] mb-3 text-[16px] font-semibold">الميزات</h3>
        <div className="grid grid-cols-2 gap-x-3.5 gap-y-3">
          {farm.amens.map((a) => (
            <div key={a} className="flex items-center gap-2.5 text-[12.5px] font-light text-[#3D4C55]">
              <svg width="14" height="14" viewBox="0 0 24 24" className="shrink-0">
                <circle cx="12" cy="12" r="11" fill="#E8F2F4" />
                <path d="M7.5 12.2l2.8 2.8 6-6.2" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>{AMEN_LABEL[a] || a}</span>
            </div>
          ))}
        </div>

        {/* Calendar */}
        <h3 className="mt-7 mb-0.5 text-[16px] font-semibold">اختر أيام الزيارة</h3>
        <p className="mb-3 text-[12px] font-light text-[var(--muted)]">يمكنك اختيار أكثر من يوم · السعر تحت كل يوم بآلاف الليرات</p>

        <div className="flex gap-2 mb-3.5 overflow-x-auto no-scrollbar">
          {months.map((ym) => (
            <button
              key={ym}
              onClick={() => setMonthSel(ym)}
              className="shrink-0 px-[18px] py-2.5 rounded-full border text-[12.5px] cursor-pointer transition-colors"
              style={{
                background: month === ym ? 'var(--accent)' : '#FFFFFF',
                color: month === ym ? '#FFFFFF' : '#4A5A64',
                borderColor: month === ym ? 'transparent' : 'var(--line-2)',
                fontWeight: month === ym ? 600 : 400,
              }}
            >
              {monthLabel(ym)}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1.5 mb-2">
          {WD_NAMES.map((w) => (
            <div key={w} className="text-center text-[10.5px] text-[var(--faint)] py-0.5">
              {w}
            </div>
          ))}
        </div>

        {month ? (
          <div className="grid grid-cols-7 gap-1.5 pb-2">
            {buildCalendarCells(farm, month, selDays, toggleDay)}
          </div>
        ) : (
          <p className="py-6 text-center text-[13px] font-light text-[var(--faint)]">لا توجد أيام متاحة حاليًا</p>
        )}

        {/* Legend */}
        <div className="flex items-center gap-4 pb-2.5 text-[11px] font-light text-[var(--muted)]">
          <span className="flex items-center gap-1.5">
            <span className="w-[9px] h-[9px] rounded-full bg-white border-[1.5px] border-[#CBD5DB]" /> متاح
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-[9px] h-[9px] rounded-full bg-[#EDE9DE]" /> محجوز
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-[9px] h-[9px] rounded-full bg-[var(--accent)]" /> اختيارك
          </span>
        </div>
      </div>

      {/* Sticky book CTA */}
      <div
        className="sticky bottom-0 px-[22px] pt-3.5 pb-10"
        style={{ background: 'linear-gradient(to top, var(--bg) 78%, rgba(252,249,242,0))' }}
      >
        {hasSel && (
          <div className="mb-2.5 flex flex-wrap items-center justify-center gap-x-1.5 text-[12px] font-light text-[var(--muted)]">
            <span className="font-medium text-[var(--ink)]">{selDays.length} {selDays.length === 1 ? 'يوم مختار' : 'أيام مختارة'}</span>
            · الإجمالي <span className="font-semibold text-[var(--coral)]" dir="ltr">{totalText}</span>
            {prepay > 0 && (
              <>· عربون <span className="font-semibold text-[#9A6B14]" dir="ltr">{fmt(prepay)} ل.س</span></>
            )}
          </div>
        )}
        <button
          // Carry the chosen days to the request form as ?days=2026-07-18,2026-07-19 (refresh-safe).
          onClick={() => hasSel && navigate(`/farm/${farm.id}/book?days=${[...selDays].sort().join(',')}`)}
          disabled={!hasSel}
          className="w-full py-4 rounded-[14px] text-[14.5px] font-semibold transition-transform active:scale-[0.98]"
          style={{
            background: hasSel ? 'var(--accent)' : '#EDE9DE',
            color: hasSel ? '#FFFFFF' : 'var(--faint)',
            cursor: hasSel ? 'pointer' : 'default',
          }}
        >
          {hasSel ? `احجز ${selDays.length} ${selDays.length === 1 ? 'يوم' : 'أيام'} — ${totalText}` : 'اختر يومًا أو أكثر من التقويم'}
        </button>
      </div>
    </div>
  );
}

// Build the day cells (with leading blanks) for one month (ym) of the calendar.
function buildCalendarCells(
  farm: Farm,
  ym: string,
  selDays: string[],
  onPick: (iso: string) => void,
) {
  const { days, firstCol } = monthMeta(ym);
  const cells = [];
  for (let i = 0; i < firstCol; i++) cells.push(<div key={'b' + i} />);

  for (let d = 1; d <= days; d++) {
    const iso = isoOf(ym, d);
    const tierIdx = farm.avail[iso];
    const busy = farm.busy.includes(iso);
    const past = isPast(iso);
    const off = tierIdx == null;
    const sel = selDays.includes(iso);
    const clickable = !busy && !past && !off;

    let bg = '#FFFFFF', border = '1.5px solid var(--line-2)', color = '#17252D', subColor = 'var(--muted)', sub = '';
    if (past || off) {
      bg = 'transparent'; border = 'none'; color = '#C6CED3';
    } else if (busy) {
      bg = '#EDE9DE'; border = 'none'; color = '#A9B4BB'; subColor = '#A9B4BB'; sub = '—';
    } else {
      const syp = farm.tiers[tierIdx].syp;
      sub = syp > 0 ? String(syp) : '☎'; // ☎ = price on request
    }
    if (sel) {
      bg = 'var(--accent)'; border = 'none'; color = '#FFFFFF'; subColor = 'rgba(255,255,255,0.85)';
    }

    cells.push(
      <div
        key={d}
        onClick={clickable ? () => onPick(iso) : undefined}
        className="min-h-[52px] rounded-xl flex flex-col items-center justify-center gap-0.5"
        style={{ background: bg, border, cursor: clickable ? 'pointer' : 'default' }}
      >
        <span style={{ fontSize: 13.5, fontWeight: sel ? 700 : 500, color }}>{d}</span>
        <span style={{ fontSize: 9.5, color: subColor }}>{sub}</span>
      </div>,
    );
  }
  return cells;
}
