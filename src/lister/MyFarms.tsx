// Lister home: the owner's farms with quick stats, plus entry points to add a
// farm or edit a farm's pricing/availability.
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { MONTH_NUMS, isPast, priceLabel, startingPrice } from '../data';
import type { Farm } from '../data';
import { FarmMedia } from '../ui';

export function MyFarms() {
  const { farms, requests, listerName, logout } = useStore();
  const navigate = useNavigate();
  const myFarms = farms.filter((f) => f.owner === listerName);

  const signOut = () => {
    logout();
    navigate('/farms');
  };

  return (
    <div style={{ animation: 'screenIn 0.28s ease' }}>
      <header className="px-[22px] pt-16 flex items-start justify-between">
        <div>
          <h1 className="text-[24px] font-bold">مزارعي</h1>
          <p className="mt-1 text-[12.5px] font-light text-[var(--muted)]">أهلًا {listerName} 👋</p>
        </div>
        <button onClick={signOut} className="text-[12px] font-medium text-[var(--faint)] py-1.5">
          تسجيل الخروج
        </button>
      </header>

      <div className="flex flex-col gap-4 px-[22px] pt-5 pb-10">
        <button
          onClick={() => navigate('/my/add')}
          className="flex items-center justify-center gap-2 py-[17px] rounded-[18px] border-[1.5px] border-dashed border-[#B9CDD3] bg-[#F3F8F9] text-[var(--accent)] text-[14px] font-semibold active:scale-[0.98] transition-transform"
        >
          <span className="text-[18px] leading-none">+</span> أضف مزرعة جديدة
        </button>

        {myFarms.map((f) => (
          <FarmRow key={f.id} farm={f} pending={requests.filter((r) => r.farmId === f.id && r.status === 'pending').length} navigate={navigate} />
        ))}
      </div>
    </div>
  );
}

function FarmRow({ farm, pending, navigate }: { farm: Farm; pending: number; navigate: (to: string) => void }) {
  let availCount = 0;
  let busyCount = 0;
  MONTH_NUMS.forEach((m) => {
    const days = Object.keys(farm.avail[m] || {}).map(Number);
    availCount += days.filter((d) => !(farm.busy[m] || []).includes(d) && !isPast(m, d)).length;
    busyCount += (farm.busy[m] || []).length;
  });

  return (
    <article className="bg-white border border-[var(--line)] rounded-[22px] p-[9px]" style={{ boxShadow: 'var(--shadow-card)' }}>
      <FarmMedia media={farm.media} className="h-[130px] rounded-[15px]">
        <span className="absolute top-2.5 right-2.5 bg-white/95 text-[10.5px] font-medium px-2.5 py-1 rounded-full">{farm.city}</span>
      </FarmMedia>

      <div className="px-[7px] pt-[11px] pb-1">
        <div className="flex items-baseline justify-between gap-2.5">
          <h3 className="text-[15.5px] font-semibold">{farm.name}</h3>
          <span className="text-[12px] font-semibold text-[var(--coral)] whitespace-nowrap" dir="ltr">{priceLabel(startingPrice(farm).syp)}</span>
        </div>

        <div className="flex gap-3.5 mt-[7px] text-[11.5px] font-light text-[var(--muted)]">
          <span>{availCount} يوم متاح</span>
          <span>·</span>
          <span>{busyCount} حجز</span>
          <span>·</span>
          <span>{pending} طلب معلق</span>
        </div>

        <div className="flex gap-2 mt-3 pb-1.5">
          <button
            onClick={() => navigate('/my/' + farm.id + '/pricing')}
            className="flex-1 py-[11px] rounded-xl bg-[var(--accent)] text-white text-[12.5px] font-semibold active:scale-[0.97] transition-transform"
          >
            الأسعار والأيام
          </button>
          <button
            onClick={() => navigate('/farm/' + farm.id)}
            className="flex-1 py-[11px] rounded-xl border-[1.5px] border-[var(--line-2)] bg-white text-[12.5px] font-semibold active:scale-[0.97] transition-transform"
          >
            عرض الصفحة
          </button>
        </div>
      </div>
    </article>
  );
}
