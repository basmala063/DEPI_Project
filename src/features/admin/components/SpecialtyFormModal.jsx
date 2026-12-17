import { useState } from "react";
import { X, Layers } from "lucide-react";

export default function SpecialtyFormModal({ onClose, onSave, initialSpecialty }) {
  const [name, setName] = useState(initialSpecialty?.name || "");
  const [description, setDescription] = useState(initialSpecialty?.description || "");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setError("يرجى إدخال اسم التخصص");
      return;
    }
    onSave({
      ...(initialSpecialty ? { id: initialSpecialty.id } : {}),
      name: name.trim(),
      description: description.trim(),
    });
    onClose();
  };

  return (
    <div className="mq-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="spec-modal-title">
      <div className="mq-modal">
        <div className="mq-modal__header">
          <h2 id="spec-modal-title">
            <Layers size={20} />
            {initialSpecialty ? "تعديل التخصص" : "إضافة تخصص جديد"}
          </h2>
          <button type="button" className="mq-icon-btn" onClick={onClose} aria-label="إغلاق">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="mq-form-group">
            <label htmlFor="spec-name">اسم التخصص *</label>
            <input
              id="spec-name"
              type="text"
              placeholder="مثال: مخ وأعصاب"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError("");
              }}
            />
            {error && <p className="mq-form-err">{error}</p>}
          </div>

          <div className="mq-form-group">
            <label htmlFor="spec-desc">وصف مختصر</label>
            <textarea
              id="spec-desc"
              rows={3}
              placeholder="وصف الخدمات الطبية المقدمة في هذا التخصص"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="mq-modal__actions">
            <button type="button" className="btn btn-outline" onClick={onClose}>
              إلغاء
            </button>
            <button type="submit" className="btn">
              {initialSpecialty ? "حفظ" : "إضافة"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
