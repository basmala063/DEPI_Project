import { useRef, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { Eye, EyeOff, AlertCircle } from "lucide-react";
import { useAuth, ROLE_HOME } from "../../context/AuthContext";
import { validateLogin, validateRegister } from "./validation";
import "./auth.css";

export function Field({ id, label, error, type = "text", value, onChange, ...rest }) {
  const [show, setShow] = useState(false);
  const isPassword = type === "password";
  return (
    <div className="mq-field">
      <label htmlFor={id}>{label}</label>
      <div className={`mq-input ${error ? "has-error" : ""}`}>
        <input
          id={id} name={id} value={value} onChange={onChange}
          type={isPassword && show ? "text" : type}
          aria-invalid={!!error} aria-describedby={error ? `${id}-err` : undefined}
          dir={type === "email" || isPassword ? "ltr" : undefined}
          {...rest}
        />
        {isPassword && (
          <button type="button" className="mq-eye" onClick={() => setShow((s) => !s)}
            aria-label={show ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}>
            {show ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
      {error && <p id={`${id}-err`} className="mq-error" role="alert"><AlertCircle size={14} /> {error}</p>}
    </div>
  );
}

export default function AuthPage({ mode = "login" }) {
  const isLogin = mode === "login";
  const { login, register, isAuthenticated, role } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ fullName: "", email: "", password: "", confirmPassword: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  // لو المستخدم كان داخل أصلاً أول ما الصفحة فتحت، نحوّله للوحته.
  // (بعد الدخول من الفورم، الـ navigate تحت هو اللي بيتحكم في التحويل)
  const wasAuthenticated = useRef(isAuthenticated);
  if (wasAuthenticated.current && isAuthenticated) return <Navigate to={ROLE_HOME[role] || "/"} replace />;

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((er) => ({ ...er, [name]: undefined }));
    setServerError("");
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const found = isLogin ? validateLogin(form) : validateRegister(form);
    setErrors(found);
    if (Object.keys(found).length) return;

    setLoading(true);
    try {
      const user = isLogin ? await login(form) : await register(form);
      // لو جاي من صفحة محمية (مريض) يرجع لها، وإلا يروح للوحته حسب نوعه
      const from = location.state?.from?.pathname;
      navigate(user.role === "patient" && from ? from : ROLE_HOME[user.role] || "/", { replace: true });
    } catch (err) {
      setServerError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mq-auth" dir="rtl">
      <section className="mq-auth__form">
        <div className="mq-auth__card">
          <div className="mq-tabs" role="tablist">
            <Link to="/login" role="tab" aria-selected={isLogin} className={isLogin ? "active" : ""}>دخول</Link>
            <Link to="/register" role="tab" aria-selected={!isLogin} className={!isLogin ? "active" : ""}>حساب جديد</Link>
          </div>

          <form onSubmit={onSubmit} noValidate>
            {!isLogin && (
              <Field id="fullName" label="الاسم بالكامل" value={form.fullName} onChange={onChange}
                error={errors.fullName} autoComplete="name" placeholder="مثال: أحمد محمد" />
            )}
            <Field id="email" label="البريد الإلكتروني" type="email" value={form.email} onChange={onChange}
              error={errors.email} autoComplete="email" placeholder="name@example.com" />
            <Field id="password" label="كلمة المرور" type="password" value={form.password} onChange={onChange}
              error={errors.password} autoComplete={isLogin ? "current-password" : "new-password"} />
            {!isLogin && (
              <Field id="confirmPassword" label="تأكيد كلمة المرور" type="password" value={form.confirmPassword}
                onChange={onChange} error={errors.confirmPassword} autoComplete="new-password" />
            )}

            {isLogin && <Link to="/forgot-password" className="mq-forgot">نسيت كلمة المرور؟</Link>}
            {serverError && <p className="mq-server-error" role="alert"><AlertCircle size={16} /> {serverError}</p>}

            <button type="submit" className="mq-submit" disabled={loading}>
              {loading ? "لحظة..." : isLogin ? "دخول" : "إنشاء الحساب"}
            </button>
          </form>

          <p className="mq-note">
            {isLogin
              ? "السكرتارية والأطباء بيدخلوا من نفس الصفحة وبيتحولوا للوحتهم تلقائياً."
              : "الحساب الجديد بيتعمل كمريض. حسابات الأطباء والسكرتارية بتضيفها الإدارة."}
          </p>

          {isLogin && (
            <details className="mq-demo-box">
              <summary>حسابات تجريبية للاختبار السريع</summary>
              <div className="mq-demo-actions">
                {[
                  { label: "سكرتارية", email: "reception@mediqueue.com", pass: "Reception123" },
                  { label: "إدارة", email: "admin@mediqueue.com", pass: "Admin123" },
                  { label: "دكتور", email: "doctor@mediqueue.com", pass: "Doctor123" },
                  { label: "مريض", email: "patient@mediqueue.com", pass: "Patient123" },
                ].map((acc) => (
                  <button
                    key={acc.email}
                    type="button"
                    className="mq-demo-pill"
                    onClick={() => {
                      setForm((f) => ({ ...f, email: acc.email, password: acc.pass }));
                      setErrors({});
                      setServerError("");
                    }}
                  >
                    {acc.label}
                  </button>
                ))}
              </div>
            </details>
          )}
        </div>
      </section>

      <aside className="mq-auth__brand">
        <div>
          <p className="mq-auth__logo">MediQueue</p>
          <h1>صحتك أهم من الانتظار</h1>
          <p className="mq-auth__sub">احجز وتابع دورك من أي مكان.</p>
        </div>
      </aside>
    </main>
  );
}
