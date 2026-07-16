// Booking request form. Reads the chosen farm (:id) and days (?days=7-18,7-19),
// collects the visitor's details, and on submit files a pending request in the
// store. The success state is shown in-place instead of a separate route.
import { useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useStore } from './store';
import { dayLabel, fmt, tierHours, daysTotal, prepayTotal } from './data';
import { BackButton, INPUT_CLASS } from './ui';

export function Book() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { farms, addRequest } = useStore();

  const farm = farms.find((f) => f.id === Number(id));

  // Parse ?days=2026-07-18,2026-07-19 and keep only days that are available here.
  const requested = (params.get('days') ?? '').split(',').filter(Boolean);
  const days = farm ? requested.filter((iso) => farm.avail[iso] != null) : [];

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [people, setPeople] = useState(10);
  const [notes, setNotes] = useState('');
  const [err, setErr] = useState('');
  const [sent, setSent] = useState(false);

  // No valid farm/days → nothing to book, go back to the listing (or list).
  if (!farm || days.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-8 text-center">
        <p className="text-[15px] text-[var(--muted)]">لم يتم اختيار أيام صالحة للحجز</p>
        <button onClick={() => navigate('/farm/' + id)} className="text-[14px] font-semibold text-[var(--accent)]">
          العودة إلى المزرعة
        </button>
      </div>
    );
  }

  const total = daysTotal(farm, days);
  const totalText = total.syp > 0 ? `${fmt(total.syp)} ل.س${total.hasOnRequest ? ' +' : ''}` : 'بالتواصل';
  const prepay = prepayTotal(farm, days); // summed across the chosen days' tiers

  const submit = () => {
    if (name.trim().length < 3) return setErr('يرجى كتابة الاسم الكامل.');
    if (phone.replace(/\D/g, '').length < 9) return setErr('يرجى إدخال رقم هاتف صحيح.');
    addRequest({ farmId: farm.id, name: name.trim(), phone, people, days, notes: notes.trim() });
    setErr('');
    setSent(true);
  };

  if (sent) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-center px-[30px] pt-6 pb-16" style={{ animation: 'screenIn 0.28s ease' }}>
        <div style={{ animation: 'popIn 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)' }}>
          <svg width="84" height="84" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="11" fill="var(--accent)" />
            <path d="M7.6 12.3l2.7 2.7 6-6.3" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <h2 className="mt-5 text-[22px] font-semibold">تم إرسال طلبك</h2>
        <p className="mt-2 text-[13px] font-light leading-[2] text-[var(--muted)]">
          وصل طلبك إلى {farm.owner}.
          <br />
          عند موافقته سيتواصل معك على <span dir="ltr" className="font-semibold text-[var(--ink)]">{phone}</span>
        </p>

        <div className="mt-6 w-full bg-white border border-[var(--line)] rounded-2xl px-[18px] py-[15px] flex flex-col gap-2 text-right">
          <Row label="المزرعة" value={farm.name} />
          <Row label="عدد الأيام" value={<span dir="ltr">{days.length}</span>} />
          <Row label="عدد الأشخاص" value={<span dir="ltr">{people}</span>} />
          {prepay > 0 && (
            <Row label="العربون" value={<span dir="ltr">{fmt(prepay)} ل.س</span>} />
          )}
          <div className="flex justify-between items-center text-[13px]">
            <span className="font-light text-[var(--muted)]">الحالة</span>
            <span className="flex items-center gap-1.5 font-medium text-[#9A6B14]">
              <span className="w-[7px] h-[7px] rounded-full bg-[var(--gold)]" /> بانتظار الموافقة
            </span>
          </div>
        </div>

        <button
          onClick={() => navigate('/farms')}
          className="mt-7 px-9 py-3.5 rounded-[14px] border-[1.5px] border-[var(--line-2)] bg-white text-[14px] font-semibold active:scale-[0.97] transition-transform"
        >
          العودة إلى المزارع
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ animation: 'screenIn 0.28s ease' }}>
      <header className="px-[22px] pt-16 flex items-center gap-3">
        <BackButton onClick={() => navigate('/farm/' + farm.id)} />
        <div>
          <div className="text-[18px] font-semibold leading-tight">طلب حجز</div>
          <div className="text-[12px] font-light text-[var(--muted)]">
            {farm.name} · {farm.city}
          </div>
        </div>
      </header>

      <div className="px-[22px] pt-5 pb-12 flex flex-col gap-[18px]">
        {/* Summary: one row per chosen day, then the total. */}
        <div className="bg-[var(--sand)] rounded-2xl px-[18px] py-[15px] flex flex-col gap-2.5">
          {days.map((iso) => {
            const tier = farm.tiers[farm.avail[iso]!];
            return (
              <div key={iso} className="flex justify-between items-baseline text-[13px]">
                <span className="font-medium">{dayLabel(iso)}</span>
                <span className="flex items-baseline gap-2">
                  <span className="text-[11px] font-light text-[var(--muted)]" dir="ltr">{tierHours(tier)}</span>
                  <span className="font-semibold text-[var(--coral)]" dir="ltr">{tier.syp > 0 ? `${fmt(tier.syp)}` : '☎'}</span>
                </span>
              </div>
            );
          })}
          <div className="flex justify-between items-baseline text-[13px] border-t border-[#E9E2D0] pt-2.5">
            <span className="font-light text-[var(--muted)]">الإجمالي ({days.length} {days.length === 1 ? 'يوم' : 'أيام'})</span>
            <span className="font-bold text-[16px] text-[var(--coral)]" dir="ltr">{totalText}</span>
          </div>
          {farm.prepay && prepay > 0 && (
            <div className="flex justify-between items-baseline text-[12px] text-[#9A6B14]">
              <span className="font-light">عربون مقدّم (قبل {farm.prepay.daysBefore} أيام)</span>
              <span className="font-semibold" dir="ltr">{fmt(prepay)} ل.س</span>
            </div>
          )}
        </div>

        <label className="flex flex-col gap-2">
          <span className="text-[13px] font-medium text-[#3D4C55]">الاسم الكامل</span>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="مثال: محمد العلي" className={INPUT_CLASS} />
        </label>

        <label className="flex flex-col gap-2">
          <span className="text-[13px] font-medium text-[#3D4C55]">رقم الهاتف</span>
          <input value={phone} onChange={(e) => setPhone(e.target.value)} dir="ltr" inputMode="tel" placeholder="09XX XXX XXX" className={INPUT_CLASS + ' text-left'} />
        </label>

        <div className="flex flex-col gap-2">
          <span className="text-[13px] font-medium text-[#3D4C55]">العدد المتوقع للأشخاص</span>
          <div className="flex items-center justify-between border-[1.5px] border-[var(--line-2)] bg-white rounded-2xl px-2.5 py-2">
            <button onClick={() => setPeople((p) => Math.min(80, p + 1))} className="w-11 h-11 rounded-[12px] bg-[var(--sand)] text-[20px] active:scale-90 transition-transform">
              +
            </button>
            <span className="text-[17px] font-bold" dir="ltr">{people}</span>
            <button onClick={() => setPeople((p) => Math.max(1, p - 1))} className="w-11 h-11 rounded-[12px] bg-[var(--sand)] text-[20px] active:scale-90 transition-transform">
              −
            </button>
          </div>
        </div>

        <label className="flex flex-col gap-2">
          <span className="text-[13px] font-medium text-[#3D4C55]">
            ملاحظات <span className="font-light text-[var(--faint)]">(اختياري)</span>
          </span>
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} placeholder="أي طلبات خاصة لصاحب المزرعة…" className={INPUT_CLASS + ' resize-none font-light'} />
        </label>

        <p className="text-[12px] font-light leading-[1.9] text-[var(--muted)]">
          {farm.prepay && prepay > 0
            ? `الحجز يتأكد بعد موافقة صاحب المزرعة، ويُدفع عربون ${fmt(prepay)} ل.س قبل ${farm.prepay.daysBefore} أيام من أول يوم. باقي الاتفاق يتم بينكما مباشرة.`
            : 'الحجز يتأكد بعد موافقة صاحب المزرعة، والاتفاق على العربون والدفع يتم بينكما مباشرة.'}
        </p>

        {err && <div className="text-[12.5px] font-medium text-[#B3402A] bg-[#FBEEEA] rounded-xl px-4 py-3">{err}</div>}

        <button onClick={submit} className="py-4 rounded-[14px] bg-[var(--accent)] text-white text-[15px] font-semibold active:scale-[0.98] transition-transform">
          إرسال طلب الحجز
        </button>
      </div>
    </div>
  );
}

// A label/value row used in the confirmation card.
function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between text-[13px]">
      <span className="font-light text-[var(--muted)]">{label}</span>
      <span className="font-semibold">{value}</span>
    </div>
  );
}
