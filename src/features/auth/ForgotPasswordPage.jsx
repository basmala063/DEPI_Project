import { useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import { Field } from "./AuthPage";
import { validateEmailOnly, validateNewPassword } from "./validation";
import { forgotPasswordRequest, resetPasswordRequest } from "../../services/authService";
import "./auth.css";

// الخطوات: email -> reset (تجريبي بدل لينك الإيميل) -> done
export default function ForgotPasswordPage() {
  const [step, setStep] = useState("email");
  const [form, setForm] = useState({ email: "", password: "", confirmPassword: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((er) => ({ ...er, [name]: undefined }));
    setServerError("");
  };

  const submitEmail = async (e) => {
    e.preventDefault();
    const found = validateEmailOnly(form);
    setErrors(found);
    if (Object.keys(found).length) return;
    setLoading(true);
    try {
      const res = await forgotPasswordRequest(form);
      // الرد واحد دايماً. في التجربة بس بنكمل لو الإيميل موجود.
      if (res.exists === false) setStep("sent-only");
      else setStep("reset");
    } catch (err) {
      setServerError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const submitReset = async (e) => {
    e.preventDefault();
    const found = validateNewPassword(form);
    setErrors(found);
    if (Object.keys(found).length) return;
    setLoading(true);
    try {
      await resetPasswordRequest({ email: form.email, password: form.password, code: form.code });
      setStep("done");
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
          {step === "email" && (
            <form onSubmit={submitEmail} noValidate>
              <h2 style={{ marginTop: 0 }}>نسيت كلمة المرور؟</h2>
              <p className="mq-note" style={{ marginTop: 0, marginBottom: 20 }}>اكتب البريد الإلكتروني بتاعك وهنبعتلك لينك لتغيير كلمة المرور.</p>
              <Field id="email" label="البريد الإلكتروني" type="email" value={form.email} onChange={onChange}
                error={errors.email} autoComplete="email" placeholder="name@example.com" />
              {serverError && <p className="mq-server-error" role="alert">{serverError}</p>}
              <button type="submit" className="mq-submit" disabled={loading}>{loading ? "لحظة..." : "إرسال"}</button>
            </form>
          )}

          {step === "sent-only" && (
            <div>
              <h2 style={{ marginTop: 0 }}>اتبعت الطلب</h2>
              <p>لو البريد ده مسجل عندنا، هيوصلك لينك لتغيير كلمة المرور. (نفس الرسالة بتظهر دايماً عشان الأمان.)</p>
            </div>
          )}

          {step === "reset" && (
            <form onSubmit={submitReset} noValidate>
              <h2 style={{ marginTop: 0 }}>كلمة مرور جديدة</h2>
              <p className="mq-note" style={{ marginTop: 0, marginBottom: 20 }}>نسخة تجريبية: بدل لينك الإيميل، اكتب كلمة المرور الجديدة هنا.</p>
              <input name="code" inputMode="numeric" dir="ltr" placeholder="الكود اللي وصلك على الإيميل" value={form.code || ""} onChange={(e) => setForm((v) => ({ ...v, code: e.target.value }))} style={{ width: "100%", padding: 12, marginBottom: 16 }} />
              <Field id="password" label="كلمة المرور الجديدة" type="password" value={form.password} onChange={onChange}
                error={errors.password} autoComplete="new-password" />
              <Field id="confirmPassword" label="تأكيد كلمة المرور" type="password" value={form.confirmPassword}
                onChange={onChange} error={errors.confirmPassword} autoComplete="new-password" />
              {serverError && <p className="mq-server-error" role="alert">{serverError}</p>}
              <button type="submit" className="mq-submit" disabled={loading}>{loading ? "لحظة..." : "حفظ كلمة المرور"}</button>
            </form>
          )}

          {step === "done" && (
            <div>
              <h2 style={{ marginTop: 0, display: "flex", gap: 8, alignItems: "center" }}><CheckCircle2 /> اتغيرت كلمة المرور</h2>
              <p>تقدر دلوقتي تسجل دخول بكلمة المرور الجديدة.</p>
            </div>
          )}

          <p className="mq-note"><Link to="/login" style={{ color: "#0f766e", fontWeight: 700 }}>← الرجوع لتسجيل الدخول</Link></p>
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
