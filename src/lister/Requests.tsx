// Lister requests: pending booking requests to accept/decline, then a history
// list of everything already handled.
import { useStore } from '../store';
import { dayLabel, daysLabel, daysTotal, priceLabel } from '../data';
import type { BookingRequest, Farm } from '../data';

// WhatsApp deep link for a Syrian number (drop the leading 0, prefix 963).
// Pass `text` to prefill a message (used to notify the visitor of the decision).
function waLink(phone: string, text?: string) {
  const base = 'https://wa.me/963' + phone.replace(/\D/g, '').replace(/^0/, '');
  return text ? base + '?text=' + encodeURIComponent(text) : base;
}

// Total price across all of a request's days ("… ل.س" / "بالتواصل"), or '—'.
function reqPrice(farm: Farm | undefined, r: BookingRequest) {
  if (!farm) return '—';
  const total = daysTotal(farm, r.days);
  return total.syp > 0 ? priceLabel(total.syp) + (total.hasOnRequest ? ' +' : '') : 'بالتواصل';
}

// The day(s) of a request, compact: first day plus a "+N" when there are more.
function reqDaysShort(r: BookingRequest) {
  const first = r.days[0];
  if (!first) return '';
  return dayLabel(first) + (r.days.length > 1 ? ` +${r.days.length - 1}` : '');
}

export function Requests() {
  const { farms, requests, acceptRequest, declineRequest } = useStore();
  const farmOf = (id: number) => farms.find((f) => f.id === id);

  const pending = requests.filter((r) => r.status === 'pending');
  const done = requests.filter((r) => r.status !== 'pending');

  return (
    <div style={{ animation: 'screenIn 0.28s ease' }}>
      <header className="px-[22px] pt-16">
        <h1 className="text-[24px] font-bold">طلبات الحجز</h1>
        <p className="mt-1 text-[12.5px] font-light text-[var(--muted)]">قبولك أو رفضك يفتح واتساب لإبلاغ الزائر مباشرة</p>
      </header>

      <div className="flex flex-col gap-3.5 px-[22px] pt-5 pb-2">
        {pending.length === 0 && (
          <div className="text-center px-5 py-[34px] bg-white border border-[var(--line)] rounded-[18px] text-[var(--faint)] text-[13px] font-light">
            لا توجد طلبات جديدة 🌤️
          </div>
        )}

        {pending.map((r) => {
          const farm = farmOf(r.farmId);
          // Open WhatsApp to the visitor with the decision (they never log in,
          // so this is how they hear back).
          const notify = (approved: boolean) => {
            const when = daysLabel(r.days);
            const msg = approved
              ? `مرحبًا ${r.name} 👋\nتمت الموافقة على حجزك في ${farm?.name} ليوم ${when}.\nبانتظارك، وأي تفاصيل أخرى نتفق عليها هنا. — مصيف`
              : `مرحبًا ${r.name}\nنعتذر، تعذّر تأكيد حجز ${farm?.name} ليوم ${when}.\nيسعدنا استضافتك في يوم آخر. — مصيف`;
            window.open(waLink(r.phone, msg), '_blank');
          };
          return (
            <article key={r.id} className="bg-white border border-[var(--line)] rounded-[20px] px-[18px] py-4" style={{ boxShadow: 'var(--shadow-card)' }}>
              <div className="flex justify-between items-center">
                <span className="bg-[#FBF3E0] text-[#9A6B14] text-[11px] font-semibold px-3 py-[5px] rounded-full">{farm?.name}</span>
                <span className="text-[11px] font-light text-[var(--faint)]">{r.ago}</span>
              </div>

              <div className="flex justify-between items-baseline mt-3">
                <div className="text-[15.5px] font-semibold">{r.name}</div>
                <a href={waLink(r.phone)} target="_blank" rel="noreferrer" className="text-[12.5px] font-medium text-[#23A455]" dir="ltr">
                  {r.phone}
                </a>
              </div>

              <div className="flex gap-4 mt-2 text-[12.5px] font-light text-[#4A5A64]">
                <span className="font-medium text-[var(--ink)]" title={daysLabel(r.days)}>📅 {reqDaysShort(r)}</span>
                <span>{r.people} شخصًا</span>
                <span className="ms-auto font-semibold text-[var(--coral)]" dir="ltr">{reqPrice(farm, r)}</span>
              </div>

              {r.notes && (
                <p className="mt-2.5 text-[12px] font-light text-[var(--muted)] bg-[#FAF7EF] rounded-[10px] px-3 py-2.5 leading-[1.8]">”{r.notes}“</p>
              )}

              <div className="flex gap-2 mt-3.5">
                <button
                  onClick={() => { acceptRequest(r.id); notify(true); }}
                  className="flex-[1.4] py-3 rounded-xl bg-[#23A455] text-white text-[13px] font-semibold active:scale-[0.97] transition-transform"
                >
                  قبول وإبلاغ عبر واتساب
                </button>
                <button
                  onClick={() => { declineRequest(r.id); notify(false); }}
                  className="flex-1 py-3 rounded-xl border-[1.5px] border-[#F0DCD6] bg-white text-[#B3402A] text-[13px] font-medium active:scale-[0.97] transition-transform"
                >
                  رفض
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {done.length > 0 && (
        <div className="px-[22px] pt-3 pb-10">
          <h2 className="mb-3 text-[14px] font-semibold text-[var(--muted)]">السجل</h2>
          <div className="flex flex-col gap-2.5">
            {done.map((r) => {
              const accepted = r.status === 'accepted';
              return (
                <div key={r.id} className="flex items-center gap-3 bg-white border border-[#F3EEE2] rounded-[15px] px-4 py-3">
                  <div className="flex-1 min-w-0">
                    <div className="text-[13px] font-medium">
                      {r.name} · <span className="font-light text-[var(--muted)]">{farmOf(r.farmId)?.name}</span>
                    </div>
                    <div className="text-[11.5px] font-light text-[var(--faint)] mt-0.5" title={daysLabel(r.days)}>
                      {reqDaysShort(r)} · {r.people} شخصًا
                    </div>
                  </div>
                  <span
                    className="shrink-0 text-[11px] font-semibold px-3 py-[5px] rounded-full"
                    style={{ background: accepted ? '#E4F4E9' : '#F4EFEA', color: accepted ? '#1E7A42' : '#93A1AA' }}
                  >
                    {accepted ? 'تم التأكيد' : 'مرفوض'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
