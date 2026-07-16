// Bookings oversight (read-only): all bookings across the platform with a status
// filter (mirrors GET /admin/bookings?status=). Admins don't accept/decline —
// that's the lister's job — so there are no actions here.
import { useState } from 'react';
import { listAllBookings } from './store';
import { BOOKING_LABEL } from './data';
import type { BookingStatus } from './data';
import { Badge } from './ui';

const FILTERS: { key: BookingStatus | 'all'; label: string }[] = [
  { key: 'all', label: 'الكل' },
  { key: 'pending', label: 'قيد الانتظار' },
  { key: 'approved', label: 'مقبول' },
  { key: 'rejected', label: 'مرفوض' },
];

const TONE: Record<BookingStatus, 'amber' | 'green' | 'red'> = { pending: 'amber', approved: 'green', rejected: 'red' };

export function Bookings() {
  const {data: bookings} = listAllBookings()
  const [filter, setFilter] = useState<BookingStatus | 'all'>('all');

  const visible = bookings !== undefined && bookings.data.length > 0 ? bookings.data.filter((b) => filter === 'all' || b.status === filter) : [];

  return (
    <div>
      <h1 className="text-[22px] font-bold">الحجوزات</h1>
      <p className="mt-1 text-[13px] font-light text-[var(--muted)]">كل طلبات الحجز على المنصة</p>

      <div className="flex gap-2 mt-5">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={'px-4 py-2 rounded-full text-[13px] font-medium transition-colors ' +
              (filter === f.key ? 'bg-[var(--accent)] text-white' : 'bg-white border border-[var(--line-2)] text-[var(--muted)]')}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="mt-5 bg-white rounded-[16px] border border-[var(--line)] overflow-x-auto" style={{ boxShadow: 'var(--shadow-card)' }}>
        <table className="w-full text-[13.5px] min-w-[720px]">
          <thead>
            <tr className="text-[12px] text-[var(--muted)] border-b border-[var(--line)]">
              <th className="text-start font-medium px-5 py-3">الزائر</th>
              <th className="text-start font-medium px-5 py-3">المزرعة</th>
              <th className="text-start font-medium px-5 py-3">الأيام</th>
              <th className="text-start font-medium px-5 py-3">الأشخاص</th>
              <th className="text-start font-medium px-5 py-3">الحالة</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((b) => (
              <tr key={b.id} className="border-b border-[var(--line)] last:border-0">
                <td className="px-5 py-3.5">
                  <div className="font-semibold">{b.name}</div>
                  <div className="text-[11.5px] font-light text-[var(--faint)]">{b.phone}</div>
                </td>
                <td className="px-5 py-3.5 text-[var(--muted)]">{b.farm_name}</td>
                {/* First day, with a +N when the booking spans several. Title lists them all. */}
                <td className="px-5 py-3.5" title={b.dates.join('، ')}>
                  {b.dates[0]}{b.dates.length > 1 && <span className="text-[var(--faint)]"> +{b.dates.length - 1}</span>}
                </td>
                <td className="px-5 py-3.5">{b.people}</td>
                <td className="px-5 py-3.5"><Badge tone={TONE[b.status]}>{BOOKING_LABEL[b.status]}</Badge></td>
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
