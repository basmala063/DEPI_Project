import { useState } from "react";
import { X, UserPlus } from "lucide-react";

export default function WalkInModal({ isOpen, onClose, onAdd, doctorName }) {
  const [patientName, setPatientName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (patientName.trim().length < 2) {
      setError("يرجى إدخال اسم المريض بالكامل");
      return;
    }
    onAdd({ patientName: patientName.trim(), phone: phone.trim() });
    setPatientName("");
    setPhone("");
    setError("");
    onClose();
  };

  return (
    <div className="mq-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="walkin-title">
      <div className="mq-modal">
        <div className="mq-modal__header">
          <h2 id="walkin-title">
            <UserPlus size={20} />
            إضافة مريض للطابور
          </h2>
          <button type="button" className="mq-icon-btn" onClick={onClose} aria-label="إغلاق">
            <X size={20} />
          </button>
        </div>

        <p className="mq-modal__sub">سيتم إصدار رقم انتظار جديد في عيادة د. {doctorName}.</p>

        <form onSubmit={handleSubmit} noValidate>
          <div className="mq-form-group">
            <label htmlFor="walkin-name">اسم المريض *</label>
            <input
              id="walkin-name"
              type="text"
              placeholder="مثال: كريم محمد علي"
              value={patientName}
              onChange={(e) => {
                setPatientName(e.target.value);
                setError("");
              }}
              autoFocus
            />
            {error && <p className="mq-form-err">{error}</p>}
          </div>

          <div className="mq-form-group">
            <label htmlFor="walkin-phone">رقم الهاتف (اختياري)</label>
            <input
              id="walkin-phone"
              type="tel"
              dir="ltr"
              placeholder="01012345678"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          <div className="mq-modal__actions">
            <button type="button" className="btn btn-outline" onClick={onClose}>
              إلغاء
            </button>
            <button type="submit" className="btn">
              إضافة للطابور
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
