// Admin shell: top bar with brand + nav + logout, and the auth gate. Not logged
// in → the login screen.
import { NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom';
import { useAdmin } from './store';
import { Logo } from '../Logo';
import { getToken } from '../api/client';

const NAV = [
  { to: '/', label: 'الرئيسية', end: true },
  { to: '/users', label: 'المستخدمون', end: false },
  { to: '/farms', label: 'المزارع', end: false },
  { to: '/bookings', label: 'الحجوزات', end: false },
];

export function Layout() {
  const {  logout } = useAdmin();
  const navigate = useNavigate();
  if (!getToken('ADMIN')) return <Navigate to="/login" replace />;

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-[var(--line)]">
        <div className="max-w-6xl mx-auto px-5 h-16 flex items-center gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-[11px] bg-[var(--accent)] flex items-center justify-center">
              <Logo size={20} />
            </div>
            <div className="leading-tight">
              <div className="text-[15px] font-bold">مصيف</div>
              <div className="text-[10.5px] font-light text-[var(--muted)]">لوحة الإدارة</div>
            </div>
          </div>

          <nav className="flex items-center gap-1 ms-4">
            {NAV.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.end}
                className={({ isActive }) =>
                  'px-3.5 py-2 rounded-[10px] text-[13.5px] font-medium transition-colors ' +
                  (isActive ? 'bg-[var(--accent)] text-white' : 'text-[var(--muted)] hover:bg-[var(--sand)]')
                }
              >
                {n.label}
              </NavLink>
            ))}
          </nav>

          <button
            onClick={() => { logout(); navigate('/login', { replace: true }); }}
            className="ms-auto text-[13px] font-medium text-[var(--muted)] hover:text-[var(--coral)] transition-colors"
          >
            خروج
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-5 py-7">
        <Outlet />
      </main>
    </div>
  );
}
