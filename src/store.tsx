// ─────────────────────────────────────────────────────────────
// The one place the app reads/writes farms, requests, and login mode.
// For now it's React state persisted to localStorage. When the backend
// exists, these functions become TanStack Query queries/mutations and
// the screens that call them don't have to change.
// ─────────────────────────────────────────────────────────────
import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import {
  seedFarms, seedRequests, LISTER,
} from './data';
import type { Farm, BookingRequest } from './data';

// Keys carry a schema version — bumping it discards any older-shaped localStorage
// (avoids crashes when the data model changes) and re-seeds fresh.
const FARMS_KEY = 'msyaf_farms_v2';
const REQS_KEY = 'msyaf_requests_v2';
const TOKEN_KEY = 'JWT_TOKEN_MAKE'; // presence = logged in as a lister

// Read JSON from localStorage, falling back to seed data on first run / bad data.
function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

// Write JSON, swallowing quota errors (see the media note below).
function save<T>(key: string, value: T) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.warn('لم يتم حفظ البيانات محليًا (قد تكون المساحة ممتلئة):', e);
  }
}

// Backfill fields on farms saved before the current shape existed, so older
// localStorage data (e.g. from before `media`) can't crash the screens.
function normalizeFarms(farms: Farm[]): Farm[] {
  return farms.map((f) => ({
    ...f,
    media: f.media ?? [],
    // Backfill visit hours on tiers saved before they existed.
    tiers: (f.tiers ?? []).map((t) => ({ ...t, start: t.start ?? '10:00 ص', end: t.end ?? '10:00 م' })),
    avail: f.avail ?? {},
    busy: f.busy ?? [],
    amens: f.amens ?? [],
    prepay: f.prepay ?? null,
  }));
}

type Store = {
  farms: Farm[];
  requests: BookingRequest[];

  isLister: boolean;
  listerName: string;
  login: () => void;
  logout: () => void;

  addFarm: (farm: Omit<Farm, 'id'>) => number; // returns the new farm id
  updateFarm: (id: number, patch: Partial<Farm>) => void;
  addRequest: (req: Omit<BookingRequest, 'id' | 'status' | 'ago'>) => void;
  acceptRequest: (id: number) => void;
  declineRequest: (id: number) => void;
};

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [farms, setFarms] = useState<Farm[]>(() => normalizeFarms(load(FARMS_KEY, seedFarms())));
  const [requests, setRequests] = useState<BookingRequest[]>(() => load(REQS_KEY, seedRequests()));
  const [isLister, setIsLister] = useState<boolean>(() => !!localStorage.getItem(TOKEN_KEY));

  // Persist whenever data changes. Media is stored as data URLs for now, so a
  // farm with big photos/videos can exceed the localStorage quota — if that
  // happens we keep the data in memory for the session instead of crashing.
  useEffect(() => { save(FARMS_KEY, farms); }, [farms]);
  useEffect(() => { save(REQS_KEY, requests); }, [requests]);

  const login = () => {
    localStorage.setItem(TOKEN_KEY, '1');
    setIsLister(true);
  };
  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    setIsLister(false);
  };

  const nextId = (items: { id: number }[]) => (items.length ? Math.max(...items.map((i) => i.id)) + 1 : 1);

  const addFarm: Store['addFarm'] = (farm) => {
    const id = nextId(farms);
    setFarms((prev) => prev.concat({ ...farm, id }));
    return id;
  };

  const updateFarm: Store['updateFarm'] = (id, patch) => {
    setFarms((prev) => prev.map((f) => (f.id === id ? { ...f, ...patch } : f)));
  };

  const addRequest: Store['addRequest'] = (req) => {
    setRequests((prev) => prev.concat({ ...req, id: nextId(prev), status: 'pending', ago: 'الآن' }));
  };

  // Accepting a request confirms it and locks every booked day on the calendar.
  const acceptRequest: Store['acceptRequest'] = (id) => {
    const req = requests.find((r) => r.id === id);
    if (!req) return;
    setFarms((prev) =>
      prev.map((f) => {
        if (f.id !== req.farmId) return f;
        const busy = [...f.busy];
        for (const iso of req.days) if (!busy.includes(iso)) busy.push(iso);
        return { ...f, busy };
      }),
    );
    setRequests((prev) => prev.map((r) => (r.id === id ? { ...r, status: 'accepted' } : r)));
  };

  const declineRequest: Store['declineRequest'] = (id) => {
    setRequests((prev) => prev.map((r) => (r.id === id ? { ...r, status: 'declined' } : r)));
  };

  const value: Store = {
    farms, requests,
    isLister, listerName: LISTER, login, logout,
    addFarm, updateFarm, addRequest, acceptRequest, declineRequest,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside <StoreProvider>');
  return ctx;
}
