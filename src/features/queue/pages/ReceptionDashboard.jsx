import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Bell,
  Home,
  LogOut,
  Monitor,
  RotateCcw,
  UserPlus,
  Volume2,
} from "lucide-react";
import { useAuth } from "../../../context/AuthContext";
import {
  addWalkInPatient,
  callNextPatient,
  cancelCurrentPatient,
  formatQueueNum,
  getReceptionQueue,
  recallPatient,
  resetClinicQueue,
  setActiveClinicDoctor,
  skipCurrentPatient,
  subscribeClinicStore,
  toggleNotifyPatient,
} from "../../../services/clinicStore";
import QueueStatusBadge from "../components/QueueStatusBadge";
import WalkInModal from "../components/WalkInModal";
import "../reception.css";

export default function ReceptionDashboard() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const [snapshot, setSnapshot] = useState(() => getReceptionQueue());
  const [filterMode, setFilterMode] = useState("active");
  const [modalOpen, setModalOpen] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    const refresh = () => setSnapshot(getReceptionQueue());
    return subscribeClinicStore(refresh);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(""), 3200);
    return () => clearTimeout(id);
  }, [toast]);

  const { doctor, queue, doctors } = snapshot;

  const currentPatient = queue.waitingPatients.find(
    (p) => p.status === "in-progress"
  );
  const waitingList = queue.waitingPatients.filter(
    (p) => p.status === "waiting" || p.status === "notified"
  );
  const nextPatient = waitingList[0] || null;

  const visiblePatients =
    filterMode === "active"
      ? queue.waitingPatients.filter(
          (p) =>
            p.status === "in-progress" ||
            p.status === "waiting" ||
            p.status === "notified"
        )
      : queue.waitingPatients;

  const handleDoctorChange = (e) => {
    setActiveClinicDoctor(Number(e.target.value));
    setSnapshot(getReceptionQueue(Number(e.target.value)));
  };

  const handleCallNext = () => {
    if (!doctor) return;
    const nextNum = nextPatient?.queueNumber;
    callNextPatient(doctor.id);
    setSnapshot(getReceptionQueue(doctor.id));
    setToast(
      nextNum
        ? `تم استدعاء المريض رقم ${formatQueueNum(nextNum)}`
        : "تم إنهاء الكشف الحالي"
    );
  };

  const handleSkip = () => {
    if (!doctor || !currentPatient) return;
    const skippedNum = currentPatient.queueNumber;
    skipCurrentPatient(doctor.id);
    setSnapshot(getReceptionQueue(doctor.id));
    setToast(`تم تخطي الدور رقم ${formatQueueNum(skippedNum)}`);
  };

  const handleCancel = () => {
    if (!doctor || !currentPatient) return;
    const cancelledNum = currentPatient.queueNumber;
    cancelCurrentPatient(doctor.id);
    setSnapshot(getReceptionQueue(doctor.id));
    setToast(`تم إلغاء الدور رقم ${formatQueueNum(cancelledNum)}`);
  };

  const handleAddWalkIn = (payload) => {
    if (!doctor) return;
    addWalkInPatient(doctor.id, payload);
    setSnapshot(getReceptionQueue(doctor.id));
    setToast(`تمت إضافة ${payload.patientName} إلى قائمة الانتظار`);
  };

  const handleResetDemo = () => {
    if (!doctor) return;
    resetClinicQueue(doctor.id);
    setSnapshot(getReceptionQueue(doctor.id));
    setToast("تمت إعادة ضبط طابور العيادة للوضع الافتراضي");
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <main className="rec-page" dir="rtl">
      <div className="rec-container">
        <header className="rec-header">
          <div>
            <h1 className="rec-title">لوحة السكرتارية</h1>
            <p className="rec-subtitle">
              {doctor
                ? `${doctor.specialty} · د. ${doctor.name}`
                : "إدارة طابور العيادة"}
            </p>
          </div>

          <div className="rec-toolbar">
            <select
              className="rec-doctor-select"
              aria-label="اختيار العيادة والطبيب"
              value={doctor?.id || ""}
              onChange={handleDoctorChange}
            >
              {doctors.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.specialty} · د. {d.name}
                </option>
              ))}
            </select>

            <button
              type="button"
              className="rec-tool-btn rec-tool-btn--teal"
              onClick={() => setModalOpen(true)}
            >
              <UserPlus size={16} />
              إضافة مريض
            </button>

            <Link
              to={`/queue-display?doctorId=${doctor?.id || 1}`}
              target="_blank"
              rel="noopener noreferrer"
              className="rec-tool-btn"
            >
              <Monitor size={16} />
              شاشة الدور
            </Link>

            <Link to="/" className="rec-tool-btn" title="الرئيسية">
              <Home size={16} />
              الرئيسية
            </Link>

            <button
              type="button"
              className="rec-tool-btn"
              onClick={handleLogout}
              title="تسجيل الخروج"
            >
              <LogOut size={16} />
              خروج
            </button>
          </div>
        </header>

        {toast && (
          <div className="rec-toast" role="status">
            <span>{toast}</span>
          </div>
        )}

        <div className="rec-layout">
          {/* عمود التحكم بالدور الحالي */}
          <section className="rec-control-col" aria-label="التحكم بالدور الحالي">
            <div className="rec-current-card">
              <p className="rec-current-label">الجاري الآن</p>
              <div className="rec-current-number">
                {currentPatient
                  ? formatQueueNum(currentPatient.queueNumber)
                  : "--"}
              </div>
              <p className="rec-current-name">
                {currentPatient
                  ? currentPatient.patientName
                  : "لا يوجد مريض داخل العيادة"}
              </p>
            </div>

            <button
              type="button"
              className="rec-next-btn"
              onClick={handleCallNext}
              disabled={!currentPatient && !nextPatient}
            >
              <Volume2 size={19} />
              {nextPatient
                ? `استدعاء التالي (${formatQueueNum(nextPatient.queueNumber)})`
                : currentPatient
                ? "إنهاء الكشف الحالي"
                : "لا يوجد مرضى في الانتظار"}
            </button>

            <div className="rec-secondary-actions">
              <button
                type="button"
                className="rec-action-outline rec-action-outline--skip"
                onClick={handleSkip}
                disabled={!currentPatient}
              >
                تخطي
              </button>
              <button
                type="button"
                className="rec-action-outline rec-action-outline--cancel"
                onClick={handleCancel}
                disabled={!currentPatient}
              >
                إلغاء
              </button>
            </div>

            <div className="rec-meta-row">
              <span>في الانتظار: {waitingList.length} مرضى</span>
              <button
                type="button"
                className="rec-reset-link"
                onClick={handleResetDemo}
              >
                <RotateCcw size={12} style={{ marginLeft: 4 }} />
                إعادة ضبط تجريبية
              </button>
            </div>
          </section>

          {/* عمود قائمة الانتظار */}
          <section className="rec-list-card" aria-label="قائمة الانتظار">
            <div className="rec-list-header">
              <h2>قائمة الانتظار · {visiblePatients.length} مرضى</h2>
              <div className="rec-filter-tabs" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={filterMode === "active"}
                  className={`rec-filter-tab ${
                    filterMode === "active" ? "active" : ""
                  }`}
                  onClick={() => setFilterMode("active")}
                >
                  الطابور الحالي
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={filterMode === "all"}
                  className={`rec-filter-tab ${
                    filterMode === "all" ? "active" : ""
                  }`}
                  onClick={() => setFilterMode("all")}
                >
                  الكل ({queue.waitingPatients.length})
                </button>
              </div>
            </div>

            {visiblePatients.length === 0 ? (
              <div className="rec-empty">
                <p>لا يوجد مرضى في قائمة الانتظار حالياً.</p>
              </div>
            ) : (
              <div className="rec-list-body">
                {visiblePatients.map((patient) => (
                  <div
                    key={patient.id || patient.queueNumber}
                    className={`rec-row ${
                      patient.status === "in-progress" ? "rec-row--current" : ""
                    }`}
                  >
                    <div className="rec-row__info">
                      <span className="rec-row__num">
                        {formatQueueNum(patient.queueNumber)}
                      </span>
                      <div>
                        <span className="rec-row__name">
                          {patient.patientName}
                        </span>
                        {patient.time && (
                          <span className="rec-row__time">
                            الموعد: {patient.time}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="rec-row__actions">
                      {(patient.status === "waiting" ||
                        patient.status === "notified") && (
                        <button
                          type="button"
                          className="rec-mini-btn"
                          onClick={() => {
                            toggleNotifyPatient(doctor.id, patient.queueNumber);
                            setSnapshot(getReceptionQueue(doctor.id));
                          }}
                          title={
                            patient.status === "notified"
                              ? "إلغاء التنبيه"
                              : "إرسال تنبيه للمريض"
                          }
                        >
                          <Bell size={13} />
                          {patient.status === "notified" ? "تم التنبيه" : "تنبيه"}
                        </button>
                      )}

                      {patient.status === "skipped" && (
                        <button
                          type="button"
                          className="rec-mini-btn"
                          onClick={() => {
                            recallPatient(doctor.id, patient.queueNumber);
                            setSnapshot(getReceptionQueue(doctor.id));
                            setToast(
                              `تم استدعاء الدور ${formatQueueNum(
                                patient.queueNumber
                              )} مرة أخرى`
                            );
                          }}
                        >
                          استدعاء الآن
                        </button>
                      )}

                      <QueueStatusBadge status={patient.status} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      <WalkInModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onAdd={handleAddWalkIn}
        doctorName={doctor?.name || ""}
      />
    </main>
  );
}
