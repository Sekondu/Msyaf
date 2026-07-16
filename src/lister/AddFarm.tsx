// Add a farm — step 1 (details + media). On "next" we create the farm with a
// single "available — price on request" tier and an empty calendar, then jump
// to pricing (step 2). Media is read as data URLs for now (real uploads land
// with the backend).
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { AMENITIES, CITIES, MAX_MEDIA, START_OPTS, END_OPTS } from '../data';
import type { Media } from '../data';
import { BackButton, Chip, INPUT_CLASS } from '../ui';

const SELECT_CLASS =
  'px-3 py-3.5 rounded-2xl border-[1.5px] border-[var(--line-2)] bg-white text-[14px] outline-none appearance-none';

export function AddFarm() {
  const { addFarm, listerName } = useStore();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [city, setCity] = useState(CITIES[0]);
  const [line, setLine] = useState('');
  const [desc, setDesc] = useState('');
  const [amens, setAmens] = useState<string[]>([]);
  const [media, setMedia] = useState<Media[]>([]);
  const [start, setStart] = useState('10:00 ص');
  const [end, setEnd] = useState('10:00 م');
  const [cap, setCap] = useState(30);
  const [prepayOn, setPrepayOn] = useState(false);
  const [prepayDays, setPrepayDays] = useState('3');
  const [err, setErr] = useState('');

  const toggleAmen = (id: string) =>
    setAmens((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : prev.concat(id)));

  // Read chosen files (up to the remaining slots) into data URLs.
  const addFiles = (files: FileList | null) => {
    if (!files) return;
    const room = MAX_MEDIA - media.length;
    Array.from(files).slice(0, room).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        const item: Media = { type: file.type.startsWith('video') ? 'video' : 'photo', url: reader.result as string };
        setMedia((prev) => (prev.length >= MAX_MEDIA ? prev : prev.concat(item)));
      };
      reader.readAsDataURL(file);
    });
  };
  const removeMedia = (i: number) => setMedia((prev) => prev.filter((_, idx) => idx !== i));

  const next = () => {
    if (name.trim().length < 3) return setErr('يرجى كتابة اسم المزرعة.');
    if (line.trim().length < 5) return setErr('يرجى كتابة السطر التعريفي.');
    if (desc.trim().length < 10) return setErr('يرجى كتابة وصف أطول قليلًا.');
    if (amens.length < 3) return setErr('اختر 3 ميزات على الأقل.');

    const id = addFarm({
      name: name.trim(),
      city,
      owner: listerName,
      cap,
      tagline: line.trim(),
      media,
      // syp 0 = "بالتواصل" by default; the lister sets prices + per-day hours in step 2.
      tiers: [{ name: 'متاح', syp: 0, usd: 0, start, end }],
      avail: {},
      busy: [],
      amens: amens.slice(),
      desc: desc.trim(),
      prepay: prepayOn ? { daysBefore: Number(prepayDays) || 0 } : null,
    });
    navigate('/my/' + id + '/pricing', { replace: true });
  };

  return (
    <div className="min-h-screen" style={{ animation: 'screenIn 0.28s ease' }}>
      <header className="px-[22px] pt-16 flex items-center gap-3">
        <BackButton onClick={() => navigate('/my')} />
        <div>
          <div className="text-[18px] font-semibold">مزرعة جديدة</div>
          <div className="text-[12px] font-light text-[var(--muted)]">الخطوة 1 من 2 — المعلومات</div>
        </div>
      </header>

      <div className="px-[22px] pt-5 pb-12 flex flex-col gap-[18px]">
        {/* Media */}
        <div className="flex flex-col gap-2">
          <span className="text-[13px] font-medium text-[#3D4C55]">
            صور وفيديوهات المزرعة <span className="font-light text-[var(--faint)]" dir="ltr">({media.length}/{MAX_MEDIA})</span>
          </span>
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
            {media.map((mm, i) => (
              <div key={i} className="relative shrink-0 w-[92px] h-[92px] rounded-[14px] overflow-hidden bg-[var(--accent)]">
                {mm.type === 'video' ? (
                  <video src={mm.url} muted playsInline preload="metadata" className="w-full h-full object-cover" />
                ) : (
                  <img src={mm.url} alt="" className="w-full h-full object-cover" />
                )}
                <button
                  onClick={() => removeMedia(i)}
                  className="absolute top-1 left-1 w-6 h-6 rounded-full bg-black/55 text-white text-[14px] flex items-center justify-center"
                  aria-label="حذف"
                >
                  ×
                </button>
                {mm.type === 'video' && (
                  <span className="absolute bottom-1 right-1 text-[9.5px] text-white bg-black/45 px-1.5 py-0.5 rounded-full">فيديو</span>
                )}
              </div>
            ))}

            {media.length < MAX_MEDIA && (
              <label className="shrink-0 w-[92px] h-[92px] rounded-[14px] border-[1.5px] border-dashed border-[#B9CDD3] bg-[#F3F8F9] flex flex-col items-center justify-center gap-0.5 cursor-pointer text-[var(--accent)]">
                <span className="text-[22px] leading-none">+</span>
                <span className="text-[11px]">أضف</span>
                <input
                  type="file"
                  accept="image/*,video/*"
                  multiple
                  hidden
                  onChange={(e) => {
                    addFiles(e.target.files);
                    e.target.value = ''; // allow re-selecting the same file
                  }}
                />
              </label>
            )}
          </div>
          <span className="text-[11px] font-light text-[var(--faint)]">أضف حتى ١٠ عناصر — الأولى تكون صورة الغلاف</span>
        </div>

        <label className="flex flex-col gap-2">
          <span className="text-[13px] font-medium text-[#3D4C55]">اسم المزرعة</span>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="مثال: مزرعة الوادي الأخضر" className={INPUT_CLASS} />
        </label>

        <div className="flex flex-col gap-2">
          <span className="text-[13px] font-medium text-[#3D4C55]">المدينة</span>
          <div className="flex gap-2">
            {CITIES.map((c) => (
              <Chip key={c} active={city === c} onClick={() => setCity(c)} className="flex-1 py-3 text-[13.5px] rounded-[14px]">
                {c}
              </Chip>
            ))}
          </div>
        </div>

        <label className="flex flex-col gap-2">
          <span className="text-[13px] font-medium text-[#3D4C55]">سطر تعريفي واحد</span>
          <input value={line} onChange={(e) => setLine(e.target.value)} placeholder="مثال: مسبح كبير وجلسات مطلة على البساتين" className={INPUT_CLASS} />
        </label>

        <label className="flex flex-col gap-2">
          <span className="text-[13px] font-medium text-[#3D4C55]">الوصف الكامل</span>
          <textarea value={desc} onChange={(e) => setDesc(e.target.value)} rows={4} placeholder="اوصف المسبح، الجلسات، المطبخ، وكل ما يميز مزرعتك…" className={INPUT_CLASS + ' resize-none font-light leading-[1.9]'} />
        </label>

        <div className="flex flex-col gap-2">
          <span className="text-[13px] font-medium text-[#3D4C55]">
            الميزات <span className="font-light text-[var(--faint)]">({amens.length} مختارة)</span>
          </span>
          <div className="flex flex-wrap gap-2">
            {AMENITIES.map((a) => (
              <Chip key={a.id} active={amens.includes(a.id)} onClick={() => toggleAmen(a.id)} className="px-3.5 py-2 text-[12px]">
                {a.label}
              </Chip>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-[13px] font-medium text-[#3D4C55]">
            ساعات الزيارة الافتراضية <span className="font-light text-[var(--faint)]">— تقدر تخصص أيامًا بساعات مختلفة في الخطوة التالية</span>
          </span>
          <div className="flex gap-2.5">
          <label className="flex-1 flex flex-col gap-2">
            <span className="text-[13px] font-medium text-[#3D4C55]">من الساعة</span>
            <select value={start} onChange={(e) => setStart(e.target.value)} className={SELECT_CLASS}>
              {START_OPTS.map((o) => (
                <option key={o} value={o}>{o}</option>
              ))}
            </select>
          </label>
          <label className="flex-1 flex flex-col gap-2">
            <span className="text-[13px] font-medium text-[#3D4C55]">إلى الساعة</span>
            <select value={end} onChange={(e) => setEnd(e.target.value)} className={SELECT_CLASS}>
              {END_OPTS.map((o) => (
                <option key={o} value={o}>{o}</option>
              ))}
            </select>
          </label>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-[13px] font-medium text-[#3D4C55]">الحد الأقصى للأشخاص</span>
          <div className="flex items-center justify-between border-[1.5px] border-[var(--line-2)] bg-white rounded-2xl px-2.5 py-2">
            <button onClick={() => setCap((c) => Math.min(150, c + 5))} className="w-11 h-11 rounded-[12px] bg-[var(--sand)] text-[20px] active:scale-90 transition-transform">
              +
            </button>
            <span className="text-[17px] font-bold" dir="ltr">{cap}</span>
            <button onClick={() => setCap((c) => Math.max(5, c - 5))} className="w-11 h-11 rounded-[12px] bg-[var(--sand)] text-[20px] active:scale-90 transition-transform">
              −
            </button>
          </div>
        </div>

        {/* Optional pre-payment (deposit) policy. */}
        <div className="flex flex-col gap-2.5">
          <label className="flex items-center justify-between">
            <span className="flex flex-col">
              <span className="text-[13px] font-medium text-[#3D4C55]">طلب عربون مقدّم</span>
              <span className="text-[11.5px] font-light text-[var(--faint)]">مبلغ يُدفع قبل موعد الزيارة لتأكيد الحجز</span>
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={prepayOn}
              onClick={() => setPrepayOn((v) => !v)}
              className="relative w-12 h-7 rounded-full transition-colors shrink-0"
              style={{ background: prepayOn ? 'var(--accent)' : '#D8D2C2' }}
            >
              <span className="absolute top-1 h-5 w-5 rounded-full bg-white transition-all" style={{ insetInlineStart: prepayOn ? 24 : 4 }} />
            </button>
          </label>

          {prepayOn && (
            <div className="flex flex-col gap-1.5">
              <label className="flex flex-col gap-1.5 max-w-[180px]">
                <span className="text-[12px] font-light text-[var(--faint)]">يُدفع قبل كم يوم</span>
                <input value={prepayDays} onChange={(e) => setPrepayDays(e.target.value.replace(/\D/g, ''))} dir="ltr" inputMode="numeric" className={INPUT_CLASS + ' text-left'} />
              </label>
              <span className="text-[11px] font-light text-[var(--faint)]">مبلغ العربون يُحدَّد لكل فئة سعر في الخطوة التالية.</span>
            </div>
          )}
        </div>

        {err && <div className="text-[12.5px] font-medium text-[#B3402A] bg-[#FBEEEA] rounded-xl px-4 py-3">{err}</div>}

        <button onClick={next} className="py-4 rounded-[14px] bg-[var(--accent)] text-white text-[15px] font-semibold active:scale-[0.98] transition-transform">
          التالي: الأسعار والأيام ←
        </button>
      </div>
    </div>
  );
}
