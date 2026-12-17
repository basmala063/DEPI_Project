import { useState } from "react";
import { X, Stethoscope, Trash2 } from "lucide-react";

export default function DoctorFormModal({
  onClose,
  onSave,
  onDelete,
  initialDoctor,
  specialties,
}) {
  const [form, setForm] = useState(() => ({
    name: initialDoctor?.name || "",
    specialty: initialDoctor?.specialty || specialties[0]?.name || "باطنة",
    workDays: initialDoctor?.workDays || "سبت - خميس",
    consultationDuration: initialDoctor?.consultationDuration || 20,
    clinicName: initialDoctor?.clinicName || "عيادة النور التخصصية",
    availableToday: initialDoctor?.availableToday ?? true,
  }));
  const [errors, setErrors] = useState({});

  const isEdit = !!initialDoctor;

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = {};
    if (form.name.trim().length < 3) errs.name = "يرجى إدخال اسم الدكتور (3 أحرف على الأقل)";
    if (!form.specialty) errs.specialty = "اختر التخصص";
    if (!form.workDays.trim()) errs.workDays = "اكتب أيام العمل";
    const dur = Number(form.consultationDuration);
    if (!dur || dur < 5 || dur > 120) errs.consultationDuration = "مدة الكشف بين 5 و 120 دقيقة";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    onSave({
      ...(initialDoctor ? { id: initialDoctor.id } : {}),
      name: form.name.trim().replace(/^د\.\s*/, ""),
      specialty: form.specialty,
      workDays: form.workDays.trim(),
      consultationDuration: dur,
      clinicName: form.clinicName.trim() || "عيادة النور التخصصية",
      availableToday: form.availableToday,
    });
    onClose();
  };

  return (
    <div className="mq-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="doc-modal-title">
      <div className="mq-modal">
        <div className="mq-modal__header">
          <h2 id="doc-modal-title">
            <Stethoscope size={20} />
            {isEdit ? "تعديل بيانات الدكتور" : "إضافة دكتور جديد"}
          </h2>
          <button type="button" className="mq-icon-btn" onClick={onClose} aria-label="إغلاق">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="mq-form-group">
            <label htmlFor="doc-name">اسم الدكتور *</label>
            <input
              id="doc-name"
              type="text"
              placeholder="مثال: أحمد علي"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            />
            {errors.name && <p className="mq-form-err">{errors.name}</p>}
          </div>

          <div className="adm-form-row">
            <div className="mq-form-group">
              <label htmlFor="doc-spec">التخصص *</label>
              <select
                id="doc-spec"
                value={form.specialty}
                onChange={(e) => setForm((f) => ({ ...f, specialty: e.target.value }))}
              >
                {specialties.map((s) => (
                  <option key={s.id} value={s.name}>
                    {s.name}
                  </option>
                ))}
              </select>
              {errors.specialty && <p className="mq-form-err">{errors.specialty}</p>}
            </div>

            <div className="mq-form-group">
              <label htmlFor="doc-dur">مدة الكشف (دقيقة) *</label>
              <input
                id="doc-dur"
                type="number"
                min={5}
                max={120}
                value={form.consultationDuration}
                onChange={(e) => setForm((f) => ({ ...f, consultationDuration: e.target.value }))}
              />
              {errors.consultationDuration && (
                <p className="mq-form-err">{errors.consultationDuration}</p>
              )}
            </div>
          </div>

          <div className="mq-form-group">
            <label htmlFor="doc-days">أيام العمل *</label>
            <input
              id="doc-days"
              type="text"
              placeholder="مثال: سبت - خميس"
              value={form.workDays}
              onChange={(e) => setForm((f) => ({ ...f, workDays: e.target.value }))}
            />
            {errors.workDays && <p className="mq-form-err">{errors.workDays}</p>}
          </div>

          <div className="mq-form-group">
            <label htmlFor="doc-clinic">اسم العيادة</label>
            <input
              id="doc-clinic"
              type="text"
              placeholder="عيادة النور التخصصية"
              value={form.clinicName}
              onChange={(e) => setForm((f) => ({ ...f, clinicName: e.target.value }))}
            />
          </div>

          <label className="adm-check-row">
            <input
              type="checkbox"
              checked={form.availableToday}
              onChange={(e) => setForm((f) => ({ ...f, availableToday: e.target.checked }))}
            />
            <span>متاح للحجز اليوم</span>
          </label>

          <div className="mq-modal__actions" style={{ justifyContent: isEdit ? "space-between" : "flex-end" }}>
            {isEdit && (
              <button
                type="button"
                className="adm-danger-btn"
                onClick={() => {
                  onDelete(initialDoctor.id);
                  onClose();
                }}
              >
                <Trash2 size={15} />
                حذف
              </button>
            )}
            <div style={{ display: "flex", gap: 10 }}>
              <button type="button" className="btn btn-outline" onClick={onClose}>
                إلغاء
              </button>
              <button type="submit" className="btn">
                {isEdit ? "حفظ التعديلات" : "إضافة"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
