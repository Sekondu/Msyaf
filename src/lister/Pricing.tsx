// Add a farm — step 2 (pricing + availability). Full CRUD on price tiers:
// create, edit, and delete. Deleting a tier cascades — every day painted with
// it becomes "stopped", and days pointing at later tiers are re-indexed (avail
// stores tier positions, not ids). Pick a tier, then paint the days it covers.
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useStore } from '../store';
import { WD_NAMES, TIER_COLORS, START_OPTS, END_OPTS, LISTER_SUB_END, listableMonths, monthMeta, monthLabel, isoOf, ymOf, weekdayOf, isPast, priceLabel, tierHours } from '../data';
import { BackButton } from '../ui';

const SELECT_CLASS = 'min-w-0 px-2.5 py-2.5 rounded-[10px] border border-[var(--line-2)] bg-white text-[12.5px] outline-none appearance-none';

type Draft = { name: string; syp: string; prepay: string; start: string; end: string };
const EMPTY_DRAFT: Draft = { name: '', syp: '', prepay: '', start: '10:00 ص', end: '10:00 م' };

export function Pricing() {
  const { id } = useParams();
  const { farms, updateFarm } = useStore();
  const navigate = useNavigate();
  const farm = farms.find((f) => f.id === Number(id));

  const [amSel, setAmSel] = useState(''); // '' → first listable month
  const [tierSel, setTierSel] = useState(0);
  const [editing, setEditing] = useState<number | 'new' | null>(null); // which tier form is open
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT);
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null);

  if (!farm) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-8 text-center">
        <p className="text-[15px] text-[var(--muted)]">لم يتم العثور على هذه المزرعة</p>
        <button onClick={() => navigate('/my')} className="text-[14px] font-semibold text-[var(--accent)]">العودة إلى مزارعي</button>
      </div>
    );
  }

  // The lister can only list months up to their subscription's end month.
  const months = listableMonths(LISTER_SUB_END);
  const am = months.includes(amSel) ? amSel : (months[0] ?? '');

  const canPaint = !!farm.tiers[tierSel] && !!am; // need a selected tier and a listable month

  // Toggle one day between the selected tier and "off".
  const paintDay = (iso: string) => {
    if (!canPaint) return;
    const avail = { ...farm.avail };
    if (avail[iso] === tierSel) delete avail[iso];
    else avail[iso] = tierSel;
    updateFarm(farm.id, { avail });
  };

  // Apply the selected tier to a set of weekdays (null = whole month), skipping busy/past days.
  const bulkApply = (wds: number[] | null) => {
    if (!canPaint) return;
    const avail = { ...farm.avail };
    const { days } = monthMeta(am);
    for (let d = 1; d <= days; d++) {
      const iso = isoOf(am, d);
      if (isPast(iso) || farm.busy.includes(iso)) continue;
      if (wds === null || wds.includes(weekdayOf(iso))) avail[iso] = tierSel;
    }
    updateFarm(farm.id, { avail });
  };

  // Clear only the active month's painted days.
  const clearMonth = () => {
    const avail: Record<string, number> = {};
    for (const [iso, t] of Object.entries(farm.avail)) if (ymOf(iso) !== am) avail[iso] = t;
    updateFarm(farm.id, { avail });
  };

  const openNew = () => { setDraft(EMPTY_DRAFT); setEditing('new'); setConfirmDelete(null); };
  const openEdit = (i: number) => {
    const t = farm.tiers[i];
    setDraft({ name: t.name, syp: t.syp > 0 ? String(t.syp) : '', prepay: t.prepay ? String(t.prepay) : '', start: t.start, end: t.end });
    setEditing(i);
    setConfirmDelete(null);
  };

  const saveDraft = () => {
    if (!draft.name.trim()) return;
    const syp = parseInt(draft.syp || '0', 10) || 0; // empty = بالتواصل
    const prepay = parseInt(draft.prepay || '0', 10) || 0; // empty/0 = no deposit for this tier
    const next = { name: draft.name.trim(), syp, usd: syp > 0 ? Math.round(syp / 10) : 0, prepay, start: draft.start, end: draft.end };
    if (editing === 'new') {
      const tiers = farm.tiers.concat(next);
      updateFarm(farm.id, { tiers });
      setTierSel(tiers.length - 1);
    } else if (typeof editing === 'number') {
      updateFarm(farm.id, { tiers: farm.tiers.map((t, i) => (i === editing ? next : t)) });
    }
    setEditing(null);
  };

  // Cascading delete: drop the tier, stop its days, and shift later tier indices.
  const deleteTier = (idx: number) => {
    const tiers = farm.tiers.filter((_, i) => i !== idx);
    const avail: Record<string, number> = {};
    for (const [iso, v] of Object.entries(farm.avail)) {
      if (v === idx) continue; // its day is no longer priced → stopped
      avail[iso] = v > idx ? v - 1 : v; // re-index days that pointed past the removed tier
    }
    updateFarm(farm.id, { tiers, avail });
    setConfirmDelete(null);
    if (editing === idx) setEditing(null);
    setTierSel((sel) => {
      const s = sel === idx ? 0 : sel > idx ? sel - 1 : sel;
      return Math.min(s, Math.max(0, tiers.length - 1));
    });
  };

  const BULK = [
    { label: 'كل الخميس', on: () => bulkApply([4]) },
    { label: 'كل الجمعة', on: () => bulkApply([5]) },
    { label: 'كل السبت', on: () => bulkApply([6]) },
    { label: 'كل الشهر', on: () => bulkApply(null) },
    { label: 'مسح الشهر', on: clearMonth },
  ];

  return (
    <div className="min-h-screen" style={{ animation: 'screenIn 0.28s ease' }}>
      <header className="px-[22px] pt-16 flex items-center gap-3">
        <BackButton onClick={() => navigate('/my')} />
        <div>
          <div className="text-[18px] font-semibold">الأسعار والأيام</div>
          <div className="text-[12px] font-light text-[var(--muted)]">{farm.name}</div>
        </div>
      </header>

      <div className="px-[22px] pt-5 pb-10">
        {/* Tiers */}
        <div className="flex flex-col gap-2">
          <span className="text-[13px] font-medium text-[#3D4C55]">
            فئات الأسعار <span className="font-light text-[var(--faint)]">— اختر فئة ثم علّم الأيام</span>
          </span>

          {farm.tiers.map((t, i) => {
            if (editing === i) {
              return <TierForm key={'edit' + i} draft={draft} color={TIER_COLORS[i]} showPrepay={!!farm.prepay} onChange={(p) => setDraft((d) => ({ ...d, ...p }))} onSave={saveDraft} onCancel={() => setEditing(null)} saveLabel="حفظ التعديل" />;
            }
            const on = tierSel === i;
            const count = Object.values(farm.avail).filter((v) => v === i).length;
            return (
              <div
                key={i}
                className="rounded-[14px] overflow-hidden"
                style={{
                  border: on ? '2px solid ' + TIER_COLORS[i] : '1.5px solid var(--line-2)',
                  boxShadow: on ? '0 4px 14px rgba(23,37,45,0.08)' : 'none',
                  background: '#FFFFFF',
                }}
              >
                <div className="flex items-stretch">
                  <button onClick={() => setTierSel(i)} className="flex-1 flex justify-between items-center gap-2 px-4 py-[13px] text-right min-w-0">
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span className="w-3 h-3 rounded-full shrink-0" style={{ background: TIER_COLORS[i] }} />
                      <span className="flex flex-col items-start min-w-0">
                        <span className="text-[13px] font-semibold truncate max-w-[120px]">{t.name}</span>
                        <span className="text-[11px] font-light text-[var(--muted)] whitespace-nowrap" dir="ltr">{tierHours(t)}</span>
                      </span>
                    </span>
                    <span className="flex flex-col items-end shrink-0">
                      <span className="text-[13.5px] font-bold" dir="ltr">{priceLabel(t.syp)}</span>
                      <span className="text-[11px] font-light text-[var(--faint)]">{count} يوم</span>
                    </span>
                  </button>
                  <div className="flex items-center gap-0.5 pl-1.5 pr-0.5">
                    <button onClick={() => openEdit(i)} aria-label="تعديل" className="w-9 h-9 flex items-center justify-center rounded-lg text-[var(--muted)] active:bg-[var(--sand)]">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                        <path d="M4 20h4L19 9l-4-4L4 16v4z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
                        <path d="M14 6l4 4" stroke="currentColor" strokeWidth="1.7" />
                      </svg>
                    </button>
                    <button onClick={() => setConfirmDelete(confirmDelete === i ? null : i)} aria-label="حذف" className="w-9 h-9 flex items-center justify-center rounded-lg text-[#B3402A] active:bg-[#FBEEEA]">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                        <path d="M5 7h14M10 7V5h4v2M6 7l1 13h10l1-13" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>
                  </div>
                </div>

                {confirmDelete === i && (
                  <div className="flex items-center gap-2 px-4 py-2.5 border-t border-[#F0DCD6] bg-[#FCF4F1]">
                    <span className="flex-1 text-[11.5px] font-light text-[#8A4636]">حذف الفئة؟ ستتوقف كل أيامها.</span>
                    <button onClick={() => deleteTier(i)} className="px-3 py-1.5 rounded-lg bg-[#B3402A] text-white text-[11.5px] font-semibold">حذف</button>
                    <button onClick={() => setConfirmDelete(null)} className="px-3 py-1.5 rounded-lg border border-[var(--line-2)] bg-white text-[11.5px] font-medium">تراجع</button>
                  </div>
                )}
              </div>
            );
          })}

          {editing === 'new' && (
            <TierForm draft={draft} color={TIER_COLORS[farm.tiers.length] || 'var(--accent)'} showPrepay={!!farm.prepay} onChange={(p) => setDraft((d) => ({ ...d, ...p }))} onSave={saveDraft} onCancel={() => setEditing(null)} saveLabel="إضافة الفئة" />
          )}

          {editing !== 'new' && farm.tiers.length < TIER_COLORS.length && (
            <button onClick={openNew} className="self-start text-[12.5px] font-semibold text-[var(--accent)] py-1">+ فئة سعر جديدة</button>
          )}

          {farm.tiers.length === 0 && editing !== 'new' && (
            <p className="text-[12px] font-light text-[var(--faint)] leading-[1.8]">أضف فئة سعر واحدة على الأقل لتبدأ بتعليم الأيام المتاحة.</p>
          )}
        </div>

        {/* Month tabs — limited to months within the subscription. */}
        <div className="flex gap-2 mt-[18px] mb-3 overflow-x-auto no-scrollbar">
          {months.map((ym) => (
            <button
              key={ym}
              onClick={() => setAmSel(ym)}
              className="shrink-0 px-[18px] py-2.5 rounded-full border text-[12.5px] transition-colors"
              style={{
                background: am === ym ? 'var(--accent)' : '#FFFFFF',
                color: am === ym ? '#FFFFFF' : '#4A5A64',
                borderColor: am === ym ? 'transparent' : 'var(--line-2)',
                fontWeight: am === ym ? 600 : 400,
              }}
            >
              {monthLabel(ym)}
            </button>
          ))}
          {months.length === 0 && (
            <span className="text-[12px] font-light text-[var(--faint)] py-2.5">انتهى اشتراكك — جدّده لإضافة أشهر.</span>
          )}
        </div>

        {/* Bulk actions */}
        <div className="flex flex-wrap gap-2 mb-3.5">
          {BULK.map((b) => (
            <button key={b.label} onClick={b.on} className="px-3.5 py-2 rounded-full border border-[var(--line-2)] bg-white text-[#4A5A64] text-[11.5px] font-medium active:bg-[var(--sand)] disabled:opacity-40" disabled={!canPaint && b.label !== 'مسح الشهر'}>
              {b.label}
            </button>
          ))}
        </div>

        {/* Weekday header */}
        <div className="grid grid-cols-7 gap-1.5 mb-2">
          {WD_NAMES.map((w) => (
            <div key={w} className="text-center text-[10.5px] text-[var(--faint)] py-0.5">{w}</div>
          ))}
        </div>

        {/* Paint grid */}
        {am && (
          <div className="grid grid-cols-7 gap-1.5">
            {buildPaintCells(farm, am, paintDay)}
          </div>
        )}

        <p className="mt-3 text-[11.5px] font-light text-[var(--faint)] leading-[1.8]">
          {canPaint
            ? 'اضغط على اليوم لتعليمه بالفئة المختارة، واضغط مجددًا لإيقافه. الأيام المحجوزة مقفلة.'
            : 'اختر فئة سعر أولًا لتتمكن من تعليم الأيام.'}
        </p>

        <button onClick={() => navigate('/my')} className="mt-5 w-full py-4 rounded-[14px] bg-[var(--accent)] text-white text-[15px] font-semibold active:scale-[0.98] transition-transform">
          حفظ ونشر
        </button>
      </div>
    </div>
  );
}

// Shared create/edit form for a price tier (name, price, visit hours).
function TierForm({
  draft,
  color,
  showPrepay,
  onChange,
  onSave,
  onCancel,
  saveLabel,
}: {
  draft: Draft;
  color: string;
  showPrepay: boolean;
  onChange: (patch: Partial<Draft>) => void;
  onSave: () => void;
  onCancel: () => void;
  saveLabel: string;
}) {
  return (
    <div className="flex flex-col gap-2.5 bg-white rounded-[14px] p-3" style={{ border: '1.5px solid ' + color }}>
      <div className="flex gap-2">
        <input value={draft.name} onChange={(e) => onChange({ name: e.target.value })} placeholder="اسم الفئة" className="flex-[1.3] min-w-0 px-3 py-2.5 rounded-[10px] border border-[var(--line-2)] text-[12.5px] outline-none" />
        <input value={draft.syp} onChange={(e) => onChange({ syp: e.target.value.replace(/\D/g, '') })} dir="ltr" inputMode="numeric" placeholder="السعر بالآلاف (اختياري)" className="flex-1 min-w-0 px-3 py-2.5 rounded-[10px] border border-[var(--line-2)] text-[12.5px] outline-none text-left" />
      </div>

      {/* Per-tier deposit — only when the farm requires pre-payment. */}
      {showPrepay && (
        <input value={draft.prepay} onChange={(e) => onChange({ prepay: e.target.value.replace(/\D/g, '') })} dir="ltr" inputMode="numeric" placeholder="مبلغ العربون بالآلاف (اختياري)" className="min-w-0 px-3 py-2.5 rounded-[10px] border border-[var(--line-2)] text-[12.5px] outline-none text-left" />
      )}
      <div>
        <span className="text-[11px] font-light text-[var(--faint)]">ساعات الزيارة لهذه الفئة</span>
        <div className="flex items-center gap-2 mt-1">
          <select value={draft.start} onChange={(e) => onChange({ start: e.target.value })} className={SELECT_CLASS + ' flex-1'}>
            {START_OPTS.map((o) => (
              <option key={o} value={o}>{o}</option>
            ))}
          </select>
          <span className="text-[var(--faint)] text-[13px] shrink-0">–</span>
          <select value={draft.end} onChange={(e) => onChange({ end: e.target.value })} className={SELECT_CLASS + ' flex-1'}>
            {END_OPTS.map((o) => (
              <option key={o} value={o}>{o}</option>
            ))}
          </select>
        </div>
      </div>
      <div className="flex gap-2">
        <button onClick={onSave} className="flex-1 py-2.5 rounded-[10px] bg-[var(--accent)] text-white text-[12.5px] font-semibold active:scale-[0.98] transition-transform">{saveLabel}</button>
        <button onClick={onCancel} className="px-4 py-2.5 rounded-[10px] border border-[var(--line-2)] bg-white text-[12.5px] font-medium">تراجع</button>
      </div>
    </div>
  );
}

// Day cells (with leading blanks) for the pricing painter. Each available day is
// tinted with its tier colour; busy/past days are locked.
function buildPaintCells(farm: import('../data').Farm, am: string, onPaint: (iso: string) => void) {
  const { days, firstCol } = monthMeta(am);
  const cells = [];
  for (let i = 0; i < firstCol; i++) cells.push(<div key={'b' + i} />);

  for (let d = 1; d <= days; d++) {
    const iso = isoOf(am, d);
    const tierIdx = farm.avail[iso];
    const tier = tierIdx != null ? farm.tiers[tierIdx] : undefined;
    const busy = farm.busy.includes(iso);
    const past = isPast(iso);

    let bg = '#FFFFFF', border = '1.5px dashed #D8D2C2', color = '#93A1AA', sub = 'متوقف', subColor = '#C6CED3';
    if (tier) {
      const color6 = TIER_COLORS[tierIdx!];
      bg = color6 + '1A';
      border = '1.5px solid ' + color6 + '66';
      color = '#17252D';
      sub = tier.syp > 0 ? String(tier.syp) : '☎';
      subColor = color6;
    }
    if (busy) { bg = '#EDE9DE'; border = 'none'; color = '#A9B4BB'; sub = 'محجوز'; subColor = '#A9B4BB'; }
    if (past) { bg = 'transparent'; border = 'none'; color = '#D5DBDE'; sub = ''; }

    const clickable = !busy && !past;
    cells.push(
      <div
        key={d}
        onClick={clickable ? () => onPaint(iso) : undefined}
        className="min-h-[52px] rounded-xl flex flex-col items-center justify-center gap-0.5 box-border"
        style={{ background: bg, border, cursor: clickable ? 'pointer' : 'default' }}
      >
        <span style={{ fontSize: 13.5, fontWeight: 500, color }}>{d}</span>
        <span style={{ fontSize: 9, fontWeight: 500, color: subColor }}>{sub}</span>
      </div>,
    );
  }
  return cells;
}
