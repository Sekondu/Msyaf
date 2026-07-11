// Lister login. For now it accepts anything and just flips us into lister
// mode — the real credential check arrives with the backend.
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useStore } from './store';
import { Logo } from './Logo';

export function Login() {
  const { login } = useStore();
  const navigate = useNavigate();
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');

  const submit = () => {
    login();
    navigate('/my', { replace: true });
  };

  const inputStyle =
    'w-full box-border px-4 py-3.5 rounded-2xl border-[1.5px] border-[var(--line-2)] bg-white text-[14.5px] outline-none focus:border-[var(--accent)]';

  return (
    <div className="min-h-screen flex flex-col px-6 pt-24 pb-10" style={{ animation: 'screenIn 0.28s ease' }}>
      {/* Brand */}
      <div className="flex flex-col items-center text-center">
        <div className="w-16 h-16 rounded-[20px] bg-[var(--accent)] flex items-center justify-center">
          <Logo size={34} />
        </div>
        <h1 className="mt-4 text-[26px] font-bold">مصيف</h1>
        <p className="mt-1 text-[13px] font-light text-[var(--muted)]">دخول المضيفين لإدارة مزارعهم</p>
      </div>

      {/* Form */}
      <div className="mt-10 flex flex-col gap-4">
        <label className="flex flex-col gap-2">
          <span className="text-[13px] font-medium text-[#3D4C55]">رقم الهاتف</span>
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            dir="ltr"
            inputMode="tel"
            placeholder="09XX XXX XXX"
            className={inputStyle + ' text-left'}
          />
        </label>

        <label className="flex flex-col gap-2">
          <span className="text-[13px] font-medium text-[#3D4C55]">كلمة المرور</span>
          <input
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type="password"
            placeholder="••••••••"
            className={inputStyle}
          />
        </label>

        <button
          onClick={submit}
          className="mt-2 py-4 rounded-2xl bg-[var(--accent)] text-white text-[15px] font-semibold active:scale-[0.98] transition-transform"
        >
          تسجيل الدخول
        </button>

        <p className="text-center text-[12px] font-light text-[var(--faint)]">
          نسخة تجريبية — أدخل أي بيانات للمتابعة
        </p>
      </div>

      <div className="mt-auto pt-8 text-center">
        <Link to="/farms" className="text-[13px] font-medium text-[var(--accent)]">
          تصفّح المزارع كزائر ←
        </Link>
      </div>
    </div>
  );
}
