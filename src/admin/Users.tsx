// User management: list every account, create users, edit role/status, configure
// each user's subscription (by days OR end date — both are shown), reset a
// password, and delete. Mirrors the /admin/users endpoints.
import { useState, useEffect } from 'react';
import { useAdmin, useListUsers, useCreateNewUser, useUpdateUser, useUpdateUserPassword, useDeleteUser } from './store';
import {
  ROLE_LABEL, STATUS_LABEL, SUB_LABEL, daysUntil, subStatusOf, todayISO,
} from './data';
import type { AdminUser, Role } from './data';
import { Badge, Modal, INPUT_CLASS, LABEL_CLASS } from './ui';

// Which modal is open, if any.
type ModalState =
  | { type: 'create' }
  | { type: 'sub'; user: AdminUser }
  | { type: 'reset'; user: AdminUser }
  | null;

export function Users() {
  const { updateUser, deleteUser } = useAdmin();
  const [q, setQ] = useState('');
  const [modal, setModal] = useState<ModalState>(null);
  const {mutate, error: updateError} = useUpdateUser()
  const {mutate: deleteMutate} = useDeleteUser()
  // Call with a direct string matching our updated hook signature
  const { data: response, isLoading, isError, error } = useListUsers(q);

  console.log(response ?? [])

  const visible = response?.data || [];

  const remove = (u: AdminUser) => {
    if (u.role === 'ADMIN') return alert('لا يمكن حذف حساب مدير من هنا.');
    deleteMutate({id: u.id})
  };

  const update = (id, status) => {

    mutate({status, id})
  }

  return (
    <div>
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-[22px] font-bold">المستخدمون</h1>
          {/* Read aggregate total directly from backend payload */}
          <p className="mt-1 text-[13px] font-light text-[var(--muted)]">
            {isLoading ? 'جاري التحميل...' : `${response?.total || visible.length} حساب`}
          </p>
        </div>
        <div className="flex gap-2.5">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="بحث بالاسم أو الهاتف…" className={INPUT_CLASS + ' w-[260px]'} />
          <button onClick={() => setModal({ type: 'create' })} className="shrink-0 px-4 rounded-xl bg-[var(--accent)] text-white text-[13.5px] font-semibold active:scale-[0.98] transition-transform">
            + مستخدم جديد
          </button>
        </div>
      </div>

      <div className="mt-5 bg-white rounded-[16px] border border-[var(--line)] overflow-x-auto" style={{ boxShadow: 'var(--shadow-card)' }}>
        <table className="w-full text-[13.5px] min-w-[820px]">
          <thead>
            <tr className="text-[12px] text-[var(--muted)] border-b border-[var(--line)]">
              <th className="text-start font-medium px-5 py-3">الاسم</th>
              <th className="text-start font-medium px-5 py-3">الدور</th>
              <th className="text-start font-medium px-5 py-3">الحالة</th>
              <th className="text-start font-medium px-5 py-3">الاشتراك</th>
              <th className="px-5 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {isLoading && (
              <tr><td colSpan={5} className="px-5 py-10 text-center text-[13px] font-light text-[var(--faint)]">جاري تحميل البيانات...</td></tr>
            )}

            {isError && (
              <tr><td colSpan={5} className="px-5 py-10 text-center text-[13px] font-medium text-[#B3402A]">{error?.message}</td></tr>
            )}

            {!isLoading && visible.map((u) => {
              // Extract calculated properties directly from backend map wrapper!
              const sub = u.subscription_status || 'none';

              return (
                <tr key={u.id} className="border-b border-[var(--line)] last:border-0">
                  <td className="px-5 py-3.5">
                    <div className="font-semibold">{u.name}</div>
                    <div className="text-[11.5px] font-light text-[var(--faint)]" dir="ltr">{u.phone}</div>
                  </td>
                  <td className="px-5 py-3.5">
                    <Badge tone={u.role === 'ADMIN' ? 'teal' : 'gray'}>{ROLE_LABEL[u.role]}</Badge>
                  </td>
                  <td className="px-5 py-3.5">
                    {/* Fixed: u.status dictates account visibility labels */}
                    <Badge tone={u.status === 'ACTIVE' ? 'green' : 'red'}>{STATUS_LABEL[u.status]}</Badge>
                  </td>
                  <td className="px-5 py-3.5">
                    {sub === 'none' ? (
                      <Badge tone="gray">{SUB_LABEL.none}</Badge>
                    ) : (
                      <div className="flex items-center gap-2">
                        <span dir="ltr" className="text-[12.5px] text-[var(--muted)]">
                          {u.subscription_end ? new Date(u.subscription_end).toLocaleDateString('en-CA') : ''}
                        </span>
                        <Badge tone={sub === 'active' ? 'green' : 'red'}>
                          {sub === 'active' ? `باقٍ ${u.days_remaining} يوم` : SUB_LABEL.expired}
                        </Badge>
                      </div>
                    )}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center justify-end gap-3 text-[12.5px] font-medium whitespace-nowrap">
                      <button onClick={() => setModal({ type: 'sub', user: u })} className="text-[var(--accent)] hover:underline">الاشتراك</button>
                      <button onClick={() => update(u.id,   u.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE' )} className="text-[var(--muted)] hover:underline">
                        {u.status === 'ACTIVE' ? 'إيقاف' : 'تفعيل'}
                      </button>
                      <button onClick={() => setModal({ type: 'reset', user: u })} className="text-[var(--muted)] hover:underline">كلمة المرور</button>
                      <button onClick={() => remove(u)} className="text-[#B3402A] hover:underline">حذف</button>
                    </div>
                  </td>
                </tr>
              );
            })}

            {!isLoading && visible.length === 0 && (
              <tr><td colSpan={5} className="px-5 py-10 text-center text-[13px] font-light text-[var(--faint)]">لا نتائج</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {modal?.type === 'create' && <CreateUserModal onClose={() => setModal(null)} />}
      {modal?.type === 'sub' && <SubscriptionModal user={modal.user} onClose={() => setModal(null)} />}
      {modal?.type === 'reset' && <ResetPasswordModal user={modal.user} onClose={() => setModal(null)} />}
    </div>
  );
}


// ── Create user ──────────────────────────────────────────────
function CreateUserModal({ onClose }: { onClose: () => void }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role>('LISTER');
  const [days, setDays] = useState('30'); // subscription days; empty = no subscription
  const [err, setErr] = useState('');
  const {mutate, isPending, error} = useCreateNewUser()

  const save = () => {
    if (name.trim().length < 2) return setErr('الاسم قصير جدًا.');
    if (phone.trim().length < 6) return setErr('رقم هاتف غير صحيح.');
    if (password.length < 8) return setErr('كلمة المرور 8 أحرف على الأقل.');
    mutate({ name, phone, password, role, subscription_days: days ? Number(days) : null },
  {onSuccess: () => onClose()});
  };

  return (
    <Modal title="مستخدم جديد" onClose={onClose}>
      <div className="flex flex-col gap-3.5">
        <Field label="الاسم"><input value={name} onChange={(e) => setName(e.target.value)} className={INPUT_CLASS} /></Field>
        <Field label="رقم الهاتف"><input value={phone} onChange={(e) => setPhone(e.target.value)} dir="ltr" placeholder="09XXXXXXXX" className={INPUT_CLASS + ' text-left'} /></Field>
        <Field label="كلمة المرور"><input value={password} onChange={(e) => setPassword(e.target.value)} type="password" className={INPUT_CLASS} /></Field>
        <div className="flex gap-3">
          <Field label="الدور" className="flex-1">
            <select value={role} onChange={(e) => setRole(e.target.value as Role)} className={INPUT_CLASS}>
              <option value="LISTER">مضيف</option>
              <option value="ADMIN">مدير</option>
            </select>
          </Field>
          <Field label="مدة الاشتراك (أيام)" className="flex-1">
            <input value={days} onChange={(e) => setDays(e.target.value.replace(/\D/g, ''))} dir="ltr" inputMode="numeric" placeholder="بدون" className={INPUT_CLASS + ' text-left'} />
          </Field>
        </div>
        {error && <div className="text-[12px] font-medium text-[#B3402A]">{error.message}</div>}
        <button onClick={save} className="mt-1 py-3 rounded-xl bg-[var(--accent)] text-white text-[14px] font-semibold active:scale-[0.98] transition-transform">إنشاء</button>
      </div>
    </Modal>
  );
}

// ── Configure subscription (by days OR end date) ─────────────
function SubscriptionModal({ user, onClose }: { user: AdminUser; onClose: () => void }) {
  const { setSubscription } = useAdmin();
  const [mode, setMode] = useState<'days' | 'date'>('days');
  const [days, setDays] = useState('30');
  const [date, setDate] = useState(user.subscription_end ?? todayISO());
  
  const save = () => {
    if (mode === 'days') setSubscription(user.id, { days: Number(days) || 0 });
    else setSubscription(user.id, { end_date: date });
    onClose();
  };

  return (
    <Modal title={`اشتراك: ${user.name}`} onClose={onClose}>
      <div className="flex flex-col gap-4">
        {/* Current state — both values shown, matching the list. */}
        <div className="bg-[var(--sand)] rounded-xl px-4 py-3 text-[13px]">
          <div className="flex justify-between"><span className="text-[var(--muted)]">ينتهي في</span><span dir="ltr" className="font-semibold">{new Date(date).toLocaleDateString('ar-EG', {weekday: 'long', year: 'numeric', month: 'short', day: '2-digit'}) ?? '—'}</span></div>
          <div className="flex justify-between mt-1"><span className="text-[var(--muted)]">المتبقّي</span><span className="font-semibold">{user.subscription_end ? `${daysUntil(user.subscription_end)} يوم` : '—'}</span></div>
        </div>

        <div className="flex gap-2">
          <ModeTab active={mode === 'days'} onClick={() => setMode('days')}>بعدد الأيام</ModeTab>
          <ModeTab active={mode === 'date'} onClick={() => setMode('date')}>بتاريخ الانتهاء</ModeTab>
        </div>

        {mode === 'days' ? (
          <Field label="عدد الأيام من اليوم">
            <input value={days} onChange={(e) => setDays(e.target.value.replace(/\D/g, ''))} dir="ltr" inputMode="numeric" className={INPUT_CLASS + ' text-left'} />
          </Field>
        ) : (
          <Field label="تاريخ الانتهاء">
            <input value={date} onChange={(e) => setDate(e.target.value)} type="date" dir="ltr" className={INPUT_CLASS + ' text-left'} />
          </Field>
        )}

        <button onClick={save} className="py-3 rounded-xl bg-[var(--accent)] text-white text-[14px] font-semibold active:scale-[0.98] transition-transform">حفظ</button>
      </div>
    </Modal>
  );
}

// ── Reset password (mock: no real effect until the backend is wired) ─
function ResetPasswordModal({ user, onClose }: { user: AdminUser; onClose: () => void }) {
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const {mutate, error} = useUpdateUserPassword()

  const save = () => {
    if (password.length < 8) return setErr('كلمة المرور 8 أحرف على الأقل.');
    mutate({new_password: password, id: user.id},
      {onSuccess: (onClose)}
    )
  };

  return (
    <Modal title={`كلمة مرور جديدة: ${user.name}`} onClose={onClose}>
      <div className="flex flex-col gap-3.5">
        <Field label="كلمة المرور الجديدة"><input value={password} onChange={(e) => setPassword(e.target.value)} type="password" className={INPUT_CLASS} /></Field>
        {error && <div className="text-[12px] font-medium text-[#B3402A]">{error.message}</div>}
        <button onClick={save} className="py-3 rounded-xl bg-[var(--accent)] text-white text-[14px] font-semibold active:scale-[0.98] transition-transform">تعيين</button>
      </div>
    </Modal>
  );
}

// Small labelled field — local to this file (only the modals use it).
function Field({ label, children, className = '' }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={'flex flex-col gap-1.5 ' + className}>
      <span className={LABEL_CLASS}>{label}</span>
      {children}
    </label>
  );
}

function ModeTab({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={'flex-1 py-2 rounded-lg text-[13px] font-medium transition-colors ' +
        (active ? 'bg-[var(--accent)] text-white' : 'bg-[var(--sand)] text-[var(--muted)]')}
    >
      {children}
    </button>
  );
}
