// ─────────────────────────────────────────────────────────────
// Admin data layer: types (shaped like the backend's JSON responses),
// mock seed data, and small shared helpers. When TanStack Query is wired
// in, only store.tsx changes — the screens keep these same types.
// See msyaf_backend/README.md for the real endpoint shapes.
// ─────────────────────────────────────────────────────────────

// ---------- types ----------
export type Role = 'LISTER' | 'ADMIN';
export type AccountStatus = 'ACTIVE' | 'SUSPENDED';
export type SubStatus = 'active' | 'expired' | 'none';
export type BookingStatus = 'pending' | 'approved' | 'rejected';

// A person with an account (lister or admin). Dates are 'yyyy-mm-dd' strings.
// days_remaining / subscription_status are DERIVED at render (see helpers) so
// they can never drift from subscription_end.
export type AdminUser = {
  id: string;
  name: string;
  phone: string;
  role: Role;
  status: AccountStatus;
  subscription_started_at: string | null;
  subscription_end: string | null;
  created_at: string;
};

export type AdminFarm = {
  id: string;
  name: string;
  city: string;
  cap: number;
  created_at: string;
  owner: { id: string; name: string; phone: string };
};

export type AdminBooking = {
  id: string;
  farm_id: string;
  farm_name: string;
  name: string;
  phone: string;
  people: number;
  dates: string[]; // a booking can span multiple days
  status: BookingStatus;
  created_at: string;
};

// ---------- constants ----------
export const ADMIN_PHONE = '0997770151'; // the seeded admin (matches the backend seed)
export const ADMIN_PASSWORD = 'Rwid1234';

export const ROLE_LABEL: Record<Role, string> = { LISTER: 'مضيف', ADMIN: 'مدير' };
export const STATUS_LABEL: Record<AccountStatus, string> = { ACTIVE: 'نشط', SUSPENDED: 'موقوف' };
export const SUB_LABEL: Record<SubStatus, string> = { active: 'مشترك', expired: 'منتهٍ', none: 'بلا اشتراك' };
export const BOOKING_LABEL: Record<BookingStatus, string> = { pending: 'قيد الانتظار', approved: 'مقبول', rejected: 'مرفوض' };

// ---------- helpers (shared across screens) ----------
export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

// yyyy-mm-dd  →  a whole number of days from today (0 if past/none).
export function daysUntil(end: string | null): number {
  if (!end) return 0;
  end = end.slice(0,10)
  const diff = new Date(end + 'T23:59:59').getTime() - Date.now();
  return Math.max(0, Math.ceil(diff / 86400000));
}

export function subStatusOf(end: string | null): SubStatus {
  if (!end) return 'none';
  return new Date(end + 'T23:59:59').getTime() >= Date.now() ? 'active' : 'expired';
}

// end date = today + days (as 'yyyy-mm-dd').
export function isoFromDays(days: number): string {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

// ---------- mock seed (frontend only — never written to the DB) ----------
export function seedUsers(): AdminUser[] {
  return [
    { id: 'u1', name: 'أبو العبد', phone: '+963991234567', role: 'LISTER', status: 'ACTIVE', subscription_started_at: '2026-06-20', subscription_end: isoFromDays(18), created_at: '2026-06-20' },
    { id: 'u2', name: 'أبو ليث', phone: '+963944555210', role: 'LISTER', status: 'ACTIVE', subscription_started_at: '2026-05-01', subscription_end: isoFromDays(3), created_at: '2026-05-01' },
    { id: 'u3', name: 'أبو محمود', phone: '+963955111222', role: 'LISTER', status: 'ACTIVE', subscription_started_at: '2026-04-10', subscription_end: '2026-07-01', created_at: '2026-04-10' },
    { id: 'u4', name: 'رنا مارتيني', phone: '+963966333444', role: 'LISTER', status: 'SUSPENDED', subscription_started_at: '2026-06-01', subscription_end: isoFromDays(40), created_at: '2026-06-01' },
    { id: 'u5', name: 'سامر ونوس', phone: '+963933777888', role: 'LISTER', status: 'ACTIVE', subscription_started_at: null, subscription_end: null, created_at: '2026-07-05' },
    { id: 'admin', name: 'مدير المنصة', phone: ADMIN_PHONE, role: 'ADMIN', status: 'ACTIVE', subscription_started_at: null, subscription_end: null, created_at: '2026-01-01' },
  ];
}

export function seedFarms(): AdminFarm[] {
  return [
    { id: 'f1', name: 'مزرعة الياسمين', city: 'دير عطية', cap: 30, created_at: '2026-06-21', owner: { id: 'u1', name: 'أبو العبد', phone: '+963991234567' } },
    { id: 'f2', name: 'مزرعة نبع القلمون', city: 'النبك', cap: 40, created_at: '2026-05-02', owner: { id: 'u2', name: 'أبو ليث', phone: '+963944555210' } },
    { id: 'f3', name: 'مزرعة بيت جدّي', city: 'دير عطية', cap: 25, created_at: '2026-06-22', owner: { id: 'u1', name: 'أبو العبد', phone: '+963991234567' } },
    { id: 'f4', name: 'مزرعة الواحة الخضراء', city: 'النبك', cap: 50, created_at: '2026-04-11', owner: { id: 'u3', name: 'أبو محمود', phone: '+963955111222' } },
  ];
}

export function seedBookings(): AdminBooking[] {
  return [
    { id: 'b1', farm_id: 'f1', farm_name: 'مزرعة الياسمين', name: 'أحمد شعبان', phone: '0991234567', people: 12, dates: ['2026-07-18', '2026-07-19'], status: 'pending', created_at: '2026-07-11' },
    { id: 'b2', farm_id: 'f3', farm_name: 'مزرعة بيت جدّي', name: 'لينا حداد', phone: '0944555210', people: 8, dates: ['2026-07-19'], status: 'pending', created_at: '2026-07-11' },
    { id: 'b3', farm_id: 'f1', farm_name: 'مزرعة الياسمين', name: 'عمر قباني', people: 25, phone: '0933777888', dates: ['2026-08-06', '2026-08-07', '2026-08-08'], status: 'approved', created_at: '2026-07-10' },
    { id: 'b4', farm_id: 'f2', farm_name: 'مزرعة نبع القلمون', name: 'سامر ونوس', phone: '0955111222', people: 15, dates: ['2026-07-11'], status: 'approved', created_at: '2026-07-09' },
    { id: 'b5', farm_id: 'f4', farm_name: 'مزرعة الواحة الخضراء', name: 'رنا مارتيني', phone: '0966333444', people: 6, dates: ['2026-07-05'], status: 'rejected', created_at: '2026-07-04' },
  ];
}
