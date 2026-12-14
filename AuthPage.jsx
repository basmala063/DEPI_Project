// src/features/auth/AuthPage.jsx
import { useEffect, useRef, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ROLE_HOME } from '../../services/authService';
import './auth.css';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const EMPTY = { fullName: '', email: '', password: '', confirmPassword: '' };
const NOTES = {
  login: 'السكرتارية والأطباء بيدخلوا من نفس الصفحة وبيتحولوا للوحتهم تلقائياً.',
  register: 'الحساب الجديد بيتعمل كمريض. حسابات الأطباء والسكرتارية بتتضاف من الإدارة.',
};

function validate(mode, v) {
  const e = {};
  if (mode === 'register' && v.fullName.trim().length < 3) e.fullName = 'اكتب اسمك بالكامل (3 حروف على الأقل)';
  if (!v.email.trim()) e.email = 'اكتب البريد الإلكتروني';
  else if (!EMAIL_RE.test(v.email.trim())) e.email = 'البريد الإلكتروني مش مكتوب صح';
  if (!v.password) e.password = 'اكتب كلمة المرور';
  else if (mode === 'register' && v.password.length < 8) e.password = 'كلمة المرور لازم تكون 8 حروف أو أرقام على الأقل';
  if (mode === 'register') {
    if (!v.confirmPassword) e.confirmPassword = 'أكّد كلمة المرور';
    else if (v.confirmPassword !== v.password) e.confirmPassword = 'كلمتين المرور مش متطابقين';
  }
  return e;
}

function Field({ id, label, type = 'text', ltr, error, children, ...props }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {children || (
        <input id={id} type={type} dir={ltr ? 'ltr' : undefined} className={error ? 'invalid' : ''}
          aria-invalid={!!error} aria-describedby={error ? `err-${id}` : undefined} {...props} />
      )}
      {error && <p className="error" id={`err-${id}`} role="alert">{error}</p>}
    </div>
  );
}

export default function AuthPage() {
  const { user, login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [alreadyIn] = useState(!!user);
  const [mode, setMode] = useState(location.hash === '#register' ? 'register' : 'login');
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [msg, setMsg] = useState(null); // { text, ok }
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);

  const isLogin = mode === 'login';
  const set = (name) => (e) => setValues((v) => ({ ...v, [name]: e.target.value }));

  function switchMode(m) {
    if (m === mode || loading) return;
    setMode(m);
    setValues((v) => ({ ...EMPTY, email: v.email })); // نحافظ على الإيميل بين التابين
    setErrors({});
    setMsg(null);
    window.history.replaceState(null, '', m === 'login' ? '#login' : '#register');
  }

  async function onSubmit(e) {
    e.preventDefault();
    setMsg(null);
    const errs = validate(mode, values);
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) { document.getElementById(first)?.focus(); return; }

    setLoading(true);
    try {
      const u = isLogin
        ? await login({ email: values.email.trim(), password: values.password })
        : await register({ fullName: values.fullName.trim(), email: values.email.trim(), password: values.password });
      setMsg({ text: `تمام ${u.fullName}، هنوديك للصفحة بتاعتك...`, ok: true });
      // لو جاي من صفحة محمية يرجعله، وإلا للصفحة الرئيسية بتاعة دوره
      const target = location.state?.from || ROLE_HOME[u.role] || '/';
      timer.current = setTimeout(() => navigate(target, { replace: true }), 900);
    } catch (err) {
      setMsg({ text: err.message, ok: false });
      setLoading(false);
    }
  }

  if (alreadyIn) return <Navigate to={ROLE_HOME[user.role] || '/'} replace />;

  return (
    <main className="auth">
      <aside className="auth__brand-side">
        <div>
          <p className="logo">MediQueue</p>
          <h1>صحتك أهم من الانتظار</h1>
          <p>احجز وتابع دورك من أي مكان.</p>
        </div>
      </aside>

      <section className="auth__form-side">
        <div className="auth__box">
          <div className="tabs" role="tablist">
            <button type="button" role="tab" className={isLogin ? 'active' : ''} aria-selected={isLogin}
              onClick={() => switchMode('login')}>دخول</button>
            <button type="button" role="tab" className={!isLogin ? 'active' : ''} aria-selected={!isLogin}
              onClick={() => switchMode('register')}>حساب جديد</button>
          </div>

          <form onSubmit={onSubmit} noValidate>
            {!isLogin && (
              <Field id="fullName" label="الاسم بالكامل" autoComplete="name" placeholder="الاسم ثلاثي"
                value={values.fullName} onChange={set('fullName')} error={errors.fullName} />
            )}

            <Field id="email" label="البريد الإلكتروني" type="email" ltr autoComplete="email"
              placeholder="name@example.com" value={values.email} onChange={set('email')} error={errors.email} />

            <Field id="password" label="كلمة المرور" error={errors.password}>
              <div className="pass">
                <input id="password" type={showPass ? 'text' : 'password'} dir="ltr" placeholder="••••••••"
                  autoComplete={isLogin ? 'current-password' : 'new-password'}
                  className={errors.password ? 'invalid' : ''} aria-invalid={!!errors.password}
                  aria-describedby={errors.password ? 'err-password' : undefined}
                  value={values.password} onChange={set('password')} />
                <button type="button" className="pass__toggle" aria-pressed={showPass}
                  onClick={() => setShowPass((s) => !s)}>{showPass ? 'إخفاء' : 'إظهار'}</button>
              </div>
            </Field>

            {!isLogin && (
              <Field id="confirmPassword" label="تأكيد كلمة المرور" type={showPass ? 'text' : 'password'} ltr
                autoComplete="new-password" placeholder="••••••••" value={values.confirmPassword}
                onChange={set('confirmPassword')} error={errors.confirmPassword} />
            )}

            {isLogin && (
              <a href="#" className="forgot" onClick={(e) => {
                e.preventDefault();
                setMsg({ text: 'ميزة استرجاع كلمة المرور لسه مش متاحة.', ok: false });
              }}>نسيت كلمة المرور؟</a>
            )}

            {msg && <div className={'alert' + (msg.ok ? ' success' : '')} role="alert">{msg.text}</div>}

            <button type="submit" className="submit" disabled={loading}>
              {loading ? 'ثواني...' : isLogin ? 'دخول' : 'إنشاء الحساب'}
            </button>
          </form>

          <p className="note">{NOTES[mode]}</p>
        </div>
      </section>
    </main>
  );
}
