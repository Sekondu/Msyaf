// ─────────────────────────────────────────────────────────────
// The one place the admin panel reads/writes users, farms, and bookings.
// For now it's in-memory React state seeded with mock data. When the backend
// is wired, these functions become TanStack Query queries/mutations against
// msyaf_backend (/api/v1/admin/*) and the screens don't have to change.
// ─────────────────────────────────────────────────────────────
import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import {
  seedUsers, seedFarms, seedBookings, isoFromDays, subStatusOf,
  ADMIN_PHONE, ADMIN_PASSWORD, todayISO,
} from './data';
import type { AdminUser, AdminFarm, AdminBooking, Role, AccountStatus } from './data';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiFetch } from '../api/client'
import type { UseMutationResult } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';


type NewUser = {
  name: string; phone: string; password: string; role: Role; subscription_days: number | null;
};

const TOKEN_KEY = 'msyaf_admin_token'; // presence = logged in as admin (mock)


type Store = {
  users: AdminUser[];
  farms: AdminFarm[];
  bookings: AdminBooking[];

  isAdmin: boolean;
  logout: () => void;

  createUser: (u: NewUser) => void;
  updateUser: (id: string, patch: { name?: string; role?: Role; status?: AccountStatus }) => void;
  setSubscription: (id: string, by: { days: number } | { end_date: string }) => void;
  deleteUser: (id: string) => void;
  deleteFarm: (id: string) => void;
};

const StoreContext = createContext<Store | null>(null);

let seq = 100; // mock id generator
const nextId = () => 'u' + ++seq;


export const login = () => {

  
const navigate = useNavigate()

    return useMutation({
      mutationFn: async({phone, password}) =>  await apiFetch("auth/login",{method: "POST",auth: false, body: {phone, password}}),
      onSuccess: (data) => {
        localStorage.setItem(TOKEN_KEY, data.token);
        navigate("/", {replace: true})
      },
      onError: (error) => {
        console.log(error)
      }
    })
  };

export const useListUsers = ({searchQuery}) => {

  return useQuery({
    queryKey: ["all-users", searchQuery],
    queryFn: async () => {return await apiFetch(`admin/users?search=${searchQuery}`, {method: "GET",auth: true, role: 'ADMIN'})},

  })
}

export const useCreateNewUser = () => {

  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ name, phone, password, role, subscription_days }) => {
      const token = localStorage.getItem(TOKEN_KEY)

      return await apiFetch("admin/users", {method: "POST", auth: true ,headers: {"content-type": "application/json", "authorization": `Bearer ${token}`}, 
      body: {
      name,
      phone,
      country: "SY",
      password,
      role,
    subscription_days }})},
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["all-users"] })
    },
    onError: (error) => console.log(error)
    
  })
}

export const useUpdateUser = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({name, role, status, id}) => {
  
      return await apiFetch(`admin/users/${id}`, {method: "PATCH", auth: true, role: 'ADMIN', body: {
        name,
        role,
        status,
      }})
    },
    onSuccess: () => {
      queryClient.invalidateQueries({queryKey: ["all-users"]})
    },
    onError: (error) => console.log(error)
  })
}

export const useUpdateUserPassword = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({new_password, id}) => {
      return await apiFetch(`admin/users/${id}/reset-password`, {method: 'POST', auth: true, role: 'ADMIN', body: {
        new_password
      }})
    },
      onSuccess: () => {
        queryClient.invalidateQueries({queryKey: ["all-users"]})
      }
  })
}

export const useDeleteUser = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({id}) => {
      return apiFetch(`admin/users/${id}`, { method: "DELETE", auth: true, role: 'ADMIN'})
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["all-users"]})
  })
}

export const listAllFarms = () => {
  
  return useQuery({
    queryKey: ["all-farms"],
    queryFn: async () => await apiFetch("admin/farms", {method: "GET", auth: true, role: 'ADMIN'})
  })
}

export const deleteFarmAsAdmin = () => {

  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({id}) => {
      return await apiFetch(`admin/farms/${id}`, {method: 'DELETE', auth: true, role: 'ADMIN'})
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['all-farms'] })
  })
}

export const listAllBookings = () => {

  return useQuery({
    queryKey: ["all-bookings"],
    queryFn: async () => await apiFetch("admin/bookings", {method: "GET", auth: true, role: 'ADMIN'})
  })
}

export function AdminStoreProvider({ children }: { children: ReactNode }) {
  const [users, setUsers] = useState<AdminUser[]>(seedUsers);
  const [farms, setFarms] = useState<AdminFarm[]>(seedFarms);
  const [bookings] = useState<AdminBooking[]>(seedBookings); // read-only oversight in the mock
  const [isAdmin, setIsAdmin] = useState<boolean>(() => !!localStorage.getItem(TOKEN_KEY));


  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    setIsAdmin(false);
  };

  const createUser: Store['createUser'] = (u) => {
    const end = u.subscription_days ? isoFromDays(u.subscription_days) : null;
    setUsers((prev) => prev.concat({
      id: nextId(),
      name: u.name.trim(),
      phone: u.phone.trim(),
      role: u.role,
      status: 'ACTIVE',
      subscription_started_at: end ? todayISO() : null,
      subscription_end: end,
      created_at: todayISO(),
    }));
  };

  const updateUser: Store['updateUser'] = (id, patch) => {
    setUsers((prev) => prev.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  };

  // Set the subscription by an explicit end date OR a number of days from today
  // (mirrors PUT /admin/users/:id/subscription). started_at is set the first time.
  const setSubscription: Store['setSubscription'] = (id, by) => {
    const end = 'days' in by ? isoFromDays(by.days) : by.end_date;
    setUsers((prev) => prev.map((x) =>
      x.id === id ? { ...x, subscription_end: end, subscription_started_at: x.subscription_started_at ?? todayISO() } : x,
    ));
  };

  const deleteUser: Store['deleteUser'] = (id) => {
    setUsers((prev) => prev.filter((x) => x.id !== id));
    // Cascade in the mock the same way the DB does (owner delete removes farms).
    setFarms((prev) => prev.filter((f) => f.owner.id !== id));
  };

  const deleteFarm: Store['deleteFarm'] = (id) => {
    setFarms((prev) => prev.filter((f) => f.id !== id));
  };

  const value: Store = {
    users, farms, bookings,
    isAdmin, logout,
    createUser, updateUser, setSubscription, deleteUser, deleteFarm,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAdmin() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useAdmin must be used inside <AdminStoreProvider>');
  return ctx;
}

// Dashboard headline numbers, derived from current state (mirrors /admin/stats).
// eslint-disable-next-line react-refresh/only-export-components
export function statsOf(users: AdminUser[], farms: AdminFarm[], bookings: AdminBooking[]) {
  const admins = users.filter((u) => u.role === 'ADMIN').length;
  const activeSubs = users.filter((u) => subStatusOf(u.subscription_end) === 'active').length;
  const bookingCounts = { pending: 0, approved: 0, rejected: 0 };
  for (const b of bookings) bookingCounts[b.status]++;
  return {
    users: { total: users.length, admins, listers: users.length - admins, active_subscriptions: activeSubs },
    farms: farms.length,
    bookings: bookingCounts,
  };
}
