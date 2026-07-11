// Bottom tab bar + page area. Which tabs show depends on whether a lister
// is logged in. Standalone screens (listing, booking, add farm, pricing)
// render on their own without this layout.
import { NavLink, Outlet } from 'react-router-dom';
import type { ReactNode } from 'react';
import { useStore } from './store';

// Small wrapper so each tab icon is one line below.
function icon(children: ReactNode) {
  return (
    <svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      {children}
    </svg>
  );
}

const ICONS = {
  explore: icon(
    <>
      <path d="M12 3v2M12 3a8 8 0 0 1 8 8H4a8 8 0 0 1 8-8z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12 11v8m0 0h-2m2 0h2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </>,
  ),
  host: icon(
    <>
      <path d="M4 11.5L12 5l8 6.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6.5 10v7.5h11V10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10 17.5v-4h4v4" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    </>,
  ),
  my: icon(
    <>
      <rect x="4" y="4" width="7" height="7" rx="2" stroke="currentColor" strokeWidth="1.8" />
      <rect x="13" y="4" width="7" height="7" rx="2" stroke="currentColor" strokeWidth="1.8" />
      <rect x="4" y="13" width="7" height="7" rx="2" stroke="currentColor" strokeWidth="1.8" />
      <path d="M16.5 13.5v6m-3-3h6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </>,
  ),
  reqs: icon(
    <>
      <path d="M18 9.5a6 6 0 1 0-12 0c0 5-2 6-2 6h16s-2-1-2-6z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10.3 19a2 2 0 0 0 3.4 0" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </>,
  ),
};

export function TabLayout() {
  const { isLister, requests } = useStore();
  const pending = requests.filter((r) => r.status === 'pending').length;

  const tabs = isLister
    ? [
        { to: '/farms', label: 'استكشف', node: ICONS.explore, badge: 0 },
        { to: '/my', label: 'مزارعي', node: ICONS.my, badge: 0 },
        { to: '/requests', label: 'الطلبات', node: ICONS.reqs, badge: pending },
      ]
    : [
        { to: '/farms', label: 'استكشف', node: ICONS.explore, badge: 0 },
        { to: '/host', label: 'ضيّف مزرعتك', node: ICONS.host, badge: 0 },
      ];

  return (
    <div className="flex flex-col min-h-screen">
      <div className="flex-1">
        <Outlet />
      </div>

      <nav className="sticky bottom-0 flex bg-white border-t border-[var(--line)] px-2 pt-2.5 pb-6">
        {tabs.map((t) => (
          <NavLink key={t.to} to={t.to} end className="flex-1 flex flex-col items-center gap-1 py-1 no-underline">
            {({ isActive }) => {
              const color = isActive ? 'var(--accent)' : '#A9B4BB';
              return (
                <>
                  <span
                    className="relative inline-flex items-center justify-center px-4 py-1 rounded-full transition-colors duration-200"
                    style={{ color, background: isActive ? '#E8F2F4' : 'transparent' }}
                  >
                    {t.node}
                    {t.badge > 0 && (
                      <span
                        className="absolute top-0 left-1 min-w-[17px] h-[17px] rounded-full bg-[var(--coral)] text-white text-[10px] font-bold flex items-center justify-center px-1"
                        dir="ltr"
                      >
                        {t.badge}
                      </span>
                    )}
                  </span>
                  <span className="text-[10.5px]" style={{ color, fontWeight: isActive ? 600 : 400 }}>
                    {t.label}
                  </span>
                </>
              );
            }}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
