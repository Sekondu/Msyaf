// Farms oversight: every farm with its owner, with the ability to remove any
// farm (mirrors GET /admin/farms + DELETE /admin/farms/:id).
import { useState } from 'react';
import { deleteFarmAsAdmin, listAllFarms, useAdmin } from './store';
import { INPUT_CLASS } from './ui';

export function Farms() {
  
  const [q, setQ] = useState('');

  const { data: farms } = listAllFarms()
  const {mutate, error} = deleteFarmAsAdmin()

  const visible = farms !== undefined && farms.data !== null && farms.data !== undefined && farms.data.length > 0 ? farms.data.filter((f) =>
    !q || f.name.includes(q) || f.city.includes(q) || f.owner.name.includes(q),
  ) : [];

  console.log(farms)

  const remove = (id: string, name: string) => {
    if (confirm(`حذف «${name}» نهائيًا؟ لا يمكن التراجع.`)) mutate({id});
  };

  return (
    <div>
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-[22px] font-bold">المزارع</h1>
          <p className="mt-1 text-[13px] font-light text-[var(--muted)]">{farms ? farms.length : 0} مزرعة على المنصة</p>
        </div>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="بحث بالاسم أو المدينة أو المالك…" className={INPUT_CLASS + ' max-w-[320px]'} />
      </div>

      <div className="mt-5 bg-white rounded-[16px] border border-[var(--line)] overflow-x-auto" style={{ boxShadow: 'var(--shadow-card)' }}>
        <table className="w-full text-[13.5px] min-w-[640px]">
          <thead>
            <tr className="text-[12px] text-[var(--muted)] border-b border-[var(--line)]">
              <th className="text-start font-medium px-5 py-3">المزرعة</th>
              <th className="text-start font-medium px-5 py-3">المدينة</th>
              <th className="text-start font-medium px-5 py-3">السعة</th>
              <th className="text-start font-medium px-5 py-3">المالك</th>
              <th className="px-5 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {farms !== undefined && visible.map((f) => (
              <tr key={f.id} className="border-b border-[var(--line)] last:border-0">
                <td className="px-5 py-3.5 font-semibold">{f.name}</td>
                <td className="px-5 py-3.5 text-[var(--muted)]">{f.city}</td>
                <td className="px-5.5 py-3.5">{f.cap}</td>
                <td className="px-5 py-3.5">
                  <div className="font-medium py-3.5">{f.owner.name}</div>
                  <div className="text-[11.5px] font-light text-[var(--faint)]">{f.owner.phone}</div>
                </td>
                <td className="px-5 py-3.5 text-end">
                  <button onClick={() => remove(f.id, f.name)} className="text-[12.5px] font-medium text-[#B3402A] hover:underline">حذف</button>
                </td>
              </tr>
            ))}
            {visible.length === 0 && (
              <tr><td colSpan={5} className="px-5 py-10 text-center text-[13px] font-light text-[var(--faint)]">لا نتائج</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
