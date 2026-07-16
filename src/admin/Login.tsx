// Admin login. Mock: accepts the seeded admin credentials (phone 0997770151 /
// password Rwid1234). The real credential check arrives with the backend.
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login } from './store';
import { Logo } from '../Logo';
import { INPUT_CLASS, LABEL_CLASS } from './ui';
import type { ReactFormState } from 'react-dom/client';

export function Login() {
  const {mutate, isPending, isError, error} = login()
  const [phone, setPhone] = useState('');
  const navigate = useNavigate()
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');

  const submit = () => {
    mutate({phone, password},
      {onSuccess: () => { navigate("/", {replace: true}) }}
    )

  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="w-full max-w-[380px]">
        <div className="flex flex-col items-center text-center">
          <div className="w-16 h-16 rounded-[20px] bg-[var(--accent)] flex items-center justify-center">
            <Logo size={34} />
          </div>
          <h1 className="mt-4 text-[24px] font-bold">لوحة إدارة مصيف</h1>
          <p className="mt-1 text-[13px] font-light text-[var(--muted)]">دخول فريق التشغيل</p>
        </div>

        <div className="mt-8 flex flex-col gap-4 bg-white rounded-[20px] p-6" style={{ boxShadow: 'var(--shadow-card)' }}>
          <label className="flex flex-col gap-1.5">
            <span className={LABEL_CLASS}>رقم الهاتف</span>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} dir="ltr" inputMode="tel" placeholder="0997770151" className={INPUT_CLASS + ' text-left'} />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className={LABEL_CLASS}>كلمة المرور</span>
            <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" placeholder="••••••••" className={INPUT_CLASS}
              onKeyDown={(e) => e.key === 'Enter' && submit()} />
          </label>

          {isError && <div className="text-[12.5px] font-medium text-[#B3402A] bg-[#FBEEEA] rounded-xl px-4 py-2.5">{error.message}</div>}

          <button onClick={submit} disabled={isPending} style={{backgroundColor: isPending ? "var(--muted)" : "var(--accent)"}} className="mt-1 py-3.5 rounded-xl text-white text-[14.5px] font-semibold active:scale-[0.98] transition-transform">
            تسجيل الدخول
          </button>
        </div>
      </div>
    </div>
  );
}
