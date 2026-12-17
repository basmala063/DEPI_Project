import { useState } from "react";
import { X, Users } from "lucide-react";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function UserFormModal({ onClose, onSave, initialUser }) {
  const [fullName, setFullName] = useState(initialUser?.fullName || "");
  const [email, setEmail] = useState(initialUser?.email || "");
  const [role, setRole] = useState(initialUser?.role || "receptionist");
  const [status, setStatus] = useState(initialUser?.status || "active");
  const [errors, setErrors] = useState({});

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = {};
    if (fullName.trim().length < 3) errs.fullName = "يرجى إدخال الاسم بالكامل";
    if (!EMAIL_RE.test(email.trim())) errs.email = "البريد الإلكتروني غير صحيح";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    onSave({
      ...(initialUser ? { id: initialUser.id } : {}),
      fullName: fullName.trim(),
      email: email.trim(),
      role,
      status,
    });
    onClose();
  };

  return (
    <div className="mq-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="usr-modal-title">
      <div className="mq-modal">
        <div className="mq-modal__header">
          <h2 id="usr-modal-title">
            <Users size={20} />
            {initialUser ? "تعديل بيانات المستخدم" : "إضافة مستخدم جديد"}
          </h2>
          <button type="button" className="mq-icon-btn" onClick={onClose} aria-label="إغلاق">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="mq-form-group">
            <label htmlFor="usr-name">الاسم بالكامل *</label>
            <input
              id="usr-name"
              type="text"
              placeholder="مثال: أميرة عادل"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
            {errors.fullName && <p className="mq-form-err">{errors.fullName}</p>}
          </div>

          <div className="mq-form-group">
            <label htmlFor="usr-email">البريد الإلكتروني *</label>
            <input
              id="usr-email"
              type="email"
              dir="ltr"
              placeholder="name@mediqueue.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            {errors.email && <p className="mq-form-err">{errors.email}</p>}
          </div>

          <div className="adm-form-row">
            <div className="mq-form-group">
              <label htmlFor="usr-role">الصلاحية / الدور</label>
              <select
                id="usr-role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                <option value="patient">مريض (Patient)</option>
                <option value="receptionist">سكرتارية (Receptionist)</option>
                <option value="doctor">دكتور (Doctor)</option>
                <option value="admin">مدير النظام (Admin)</option>
              </select>
            </div>

            <div className="mq-form-group">
              <label htmlFor="usr-status">الحالة</label>
              <select
                id="usr-status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="active">نشط</option>
                <option value="inactive">موقوف</option>
              </select>
            </div>
          </div>

          <div className="mq-modal__actions">
            <button type="button" className="btn btn-outline" onClick={onClose}>
              إلغاء
            </button>
            <button type="submit" className="btn">
              {initialUser ? "حفظ" : "إضافة"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
