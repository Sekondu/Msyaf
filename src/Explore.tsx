// Explore tab: the public farm list with city + amenity filters.
// Shown to both visitors and (logged-in) listers.
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from './store';
import { AMENITIES, AMEN_LABEL, CITY_FILTERS, fmt, startingPrice } from './data';
import type { Farm } from './data';
import { Logo } from './Logo';
import { Chip, FarmMedia } from './ui';

export function Explore() {
  const { farms, isLister, listerName } = useStore();
  const navigate = useNavigate();
  const [city, setCity] = useState('الكل');
  const [filters, setFilters] = useState<string[]>([]);

  const toggleFilter = (id: string) =>
    setFilters((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : prev.concat(id)));

  const visible = farms
    .filter((f) => city === 'الكل' || f.city === city)
    .filter((f) => filters.every((id) => f.amens.includes(id)));

  return (
    <div style={{ animation: 'screenIn 0.28s ease' }}>
      <header className="px-[22px] pt-16">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-[13px] bg-[var(--accent)] flex items-center justify-center shrink-0">
            <Logo />
          </div>
          <div>
            <div className="text-[22px] font-bold leading-tight">مصيف</div>
            <div className="text-[11.5px] font-light text-[var(--muted)]">مزارع للإيجار اليومي</div>
          </div>
          {isLister && (
            <span className="ms-auto bg-[#E8F2F4] text-[var(--accent)] text-[11px] font-semibold px-3 py-1.5 rounded-full">
              وضع المضيف
            </span>
          )}
        </div>

        <h1 className="mt-5 text-[26px] font-semibold leading-[1.5]">
          وين بدك{' '}
          <span className="relative inline-block">
            تصيّف
            <svg width="100%" height="7" viewBox="0 0 80 7" preserveAspectRatio="none" className="absolute right-0 -bottom-[7px]">
              <path d="M2 5 Q20 1 40 4 T78 3" fill="none" stroke="var(--gold)" strokeWidth="3.5" strokeLinecap="round" />
            </svg>
          </span>{' '}
          هالصيف؟
        </h1>
      </header>

      {/* City filter */}
      <div className="flex gap-2 px-[22px] pt-5 overflow-x-auto no-scrollbar">
        {CITY_FILTERS.map((c) => (
          <Chip key={c} active={c === city} onClick={() => setCity(c)} className="px-5 py-2.5 text-[13px]">
            {c}
          </Chip>
        ))}
      </div>

      {/* Amenity filter */}
      <div className="flex gap-2 px-[22px] pt-3 overflow-x-auto no-scrollbar">
        {AMENITIES.map((a) => (
          <Chip
            key={a.id}
            active={filters.includes(a.id)}
            activeColor="#17252D"
            onClick={() => toggleFilter(a.id)}
            className="px-4 py-2.5 text-[12.5px]"
          >
            {a.label}
          </Chip>
        ))}
      </div>

      {visible.length === 0 && (
        <div className="flex flex-col items-center text-center px-10 py-16">
          <div className="w-16 h-16 rounded-full bg-[var(--sand)] flex items-center justify-center">
            <Logo size={30} stroke="var(--faint)" />
          </div>
          <div className="mt-4 text-[15px] font-semibold">ما في مزارع بهالمواصفات</div>
          <div className="mt-1.5 text-[12.5px] font-light text-[var(--muted)]">جرّب تشيل شي فلتر وتشوف خيارات أكثر</div>
        </div>
      )}

      <div className="flex flex-col gap-[22px] px-[22px] pt-4 pb-10">
        {visible.map((f) => (
          <FarmCard key={f.id} farm={f} mine={isLister && f.owner === listerName} onClick={() => navigate('/farm/' + f.id)} />
        ))}
      </div>
    </div>
  );
}

function FarmCard({ farm, mine, onClick }: { farm: Farm; mine: boolean; onClick: () => void }) {
  return (
    <article
      onClick={onClick}
      className="lift bg-white border border-[var(--line)] rounded-[24px] p-[9px] pb-0 cursor-pointer transition-transform duration-200 active:scale-[0.985]"
      style={{ boxShadow: 'var(--shadow-card)' }}
    >
      <FarmMedia media={farm.media} className="h-[205px] rounded-[17px]">
        <span className="absolute top-[11px] right-[11px] bg-white/95 text-[var(--ink)] text-[11px] font-medium px-3 py-[5px] rounded-full">
          {farm.city}
        </span>
        {mine && (
          <span className="absolute top-[11px] left-[11px] bg-[var(--accent)] text-white text-[11px] font-semibold px-3 py-[5px] rounded-full">
            مزرعتك
          </span>
        )}
        <span className="absolute bottom-2.5 left-2.5 flex items-center gap-1.5 bg-white/95 pr-3 pl-2.5 py-1 rounded-full">
          <Logo size={14} stroke="var(--accent)" />
          <span className="text-[10.5px] font-bold text-[var(--accent)]">مصيف</span>
        </span>
      </FarmMedia>

      <div className="px-2 pt-3 pb-3.5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-[16px] font-semibold leading-[1.5]">{farm.name}</h3>
            <p className="mt-0.5 text-[12px] font-light text-[var(--muted)] leading-[1.7]">{farm.tagline}</p>
          </div>
          {(() => {
            const price = startingPrice(farm);
            return (
              <div className="text-start shrink-0">
                {price.onRequest ? (
                  <>
                    <div className="text-[15px] font-bold text-[var(--coral)] whitespace-nowrap">بالتواصل</div>
                    <div className="text-[11px] font-light text-[var(--muted)] whitespace-nowrap">للسعر</div>
                  </>
                ) : (
                  <>
                    <div className="text-[16px] font-bold text-[var(--coral)] whitespace-nowrap" dir="ltr">
                      {fmt(price.syp)} <span className="text-[10.5px] font-medium">ل.س</span>
                    </div>
                    <div className="text-[11px] font-light text-[var(--muted)] whitespace-nowrap">
                      لليوم · <span dir="ltr">${price.usd}</span>
                    </div>
                  </>
                )}
              </div>
            );
          })()}
        </div>

        {/* Meta: capacity + a couple of amenities */}
        <div className="flex flex-wrap items-center gap-1.5 mt-3">
          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--sand)] px-2.5 py-1 text-[11px] font-medium text-[#5B6B74]">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="8" r="3.4" stroke="currentColor" strokeWidth="1.7" />
              <path d="M5 20c0-3.3 3.1-5.5 7-5.5s7 2.2 7 5.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            </svg>
            حتى {farm.cap}
          </span>
          {farm.amens.slice(0, 2).map((id) => (
            <span key={id} className="rounded-full border border-[var(--line-2)] px-2.5 py-1 text-[11px] text-[#5B6B74]">
              {AMEN_LABEL[id] || id}
            </span>
          ))}
          {farm.amens.length > 2 && <span className="text-[11px] text-[var(--faint)]">+{farm.amens.length - 2}</span>}
        </div>
      </div>
    </article>
  );
}
