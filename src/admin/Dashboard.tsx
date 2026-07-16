// Dashboard: headline numbers derived from current data (mirrors /admin/stats),
// plus a small list of subscriptions expiring soon so the admin knows who to renew.
import { useAdmin, statsOf } from './store';
import { daysUntil, subStatusOf } from './data';
import { Badge } from './ui';

export function Dashboard() {
  const { users, farms, bookings } = useAdmin();
  const stats = statsOf(users, farms, bookings);

  const expiringSoon = users
    .filter((u) => subStatusOf(u.subscription_end) === 'active' && daysUntil(u.subscription_end) <= 7)
    .sort((a, b) => daysUntil(a.subscription_end) - daysUntil(b.subscription_end));

  const cards = [
    { label: 'المستخدمون', value: stats.users.total, sub: `${stats.users.listers} مضيف · ${stats.users.admins} مدير` },
    { label: 'اشتراكات نشطة', value: stats.users.active_subscriptions, sub: 'مضيفون مشتركون حاليًا' },
    { label: 'المزارع', value: stats.farms, sub: 'إجمالي المزارع المدرجة' },
    { label: 'حجوزات قيد الانتظار', value: stats.bookings.pending, sub: `${stats.bookings.approved} مقبول · ${stats.bookings.rejected} مرفوض` },
  ];

  return (
    <div>
      <h1 className="text-[22px] font-bold">نظرة عامة</h1>
      <p className="mt-1 text-[13px] font-light text-[var(--muted)]">ملخّص حالة المنصة</p>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-5">
        {cards.map((c) => (
          <div key={c.label} className="bg-white rounded-[16px] p-5 border border-[var(--line)]" style={{ boxShadow: 'var(--shadow-card)' }}>
            <div className="text-[13px] font-medium text-[var(--muted)]">{c.label}</div>
            <div className="mt-2 text-[30px] font-bold leading-none" dir="ltr">{c.value}</div>
            <div className="mt-2 text-[11.5px] font-light text-[var(--faint)]">{c.sub}</div>
          </div>
        ))}
      </div>

      <div className="mt-7 bg-white rounded-[16px] border border-[var(--line)] overflow-hidden" style={{ boxShadow: 'var(--shadow-card)' }}>
        <div className="px-5 py-4 border-b border-[var(--line)]">
          <h2 className="text-[15px] font-semibold">اشتراكات تنتهي قريبًا</h2>
          <p className="mt-0.5 text-[11.5px] font-light text-[var(--muted)]">خلال ٧ أيام أو أقل</p>
        </div>
        {expiringSoon.length === 0 ? (
          <div className="px-5 py-8 text-center text-[13px] font-light text-[var(--faint)]">لا شيء قريب الانتهاء 🌤️</div>
        ) : (
          <ul>
            {expiringSoon.map((u) => (
              <li key={u.id} className="px-5 py-3.5 flex items-center gap-3 border-b border-[var(--line)] last:border-0">
                <div className="flex-1 min-w-0">
                  <div className="text-[14px] font-semibold">{u.name}</div>
                  <div className="text-[11.5px] font-light text-[var(--faint)]" dir="ltr">{u.phone}</div>
                </div>
                <Badge tone="amber">باقٍ {daysUntil(u.subscription_end)} يوم</Badge>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
