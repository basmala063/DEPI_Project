import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  CalendarCheck,
  Home,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  Monitor,
  Plus,
  Search,
  Stethoscope,
  Users,
  X,
} from "lucide-react";
import { useAuth } from "../../../context/AuthContext";
import {
  deleteAdminUser,
  deleteDoctor,
  deleteSpecialty,
  formatQueueNum,
  getAdminOverview,
  saveAdminUser,
  saveDoctor,
  saveSpecialty,
  subscribeClinicStore,
  updateAppointmentStatus,
} from "../../../services/clinicStore";
import QueueStatusBadge from "../../queue/components/QueueStatusBadge";
import DoctorFormModal from "../components/DoctorFormModal";
import SpecialtyFormModal from "../components/SpecialtyFormModal";
import UserFormModal from "../components/UserFormModal";
import "../admin.css";

const SIDEBAR_ITEMS = [
  { id: "overview", label: "نظرة عامة", icon: LayoutDashboard },
  { id: "doctors", label: "الأطباء", icon: Stethoscope },
  { id: "specialties", label: "التخصصات", icon: Layers },
  { id: "appointments", label: "الحجوزات", icon: CalendarCheck },
  { id: "users", label: "المستخدمين", icon: Users },
];

const ROLE_LABELS = {
  patient: "مريض",
  receptionist: "سكرتارية",
  doctor: "دكتور",
  admin: "مدير النظام",
};

export default function AdminDashboard() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  // البداية على تبويب الأطباء لمطابقة تصميم صفحة الإدارة مع إتاحة كل الأقسام الخمسة
  const [activeTab, setActiveTab] = useState("doctors");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [overview, setOverview] = useState(() => getAdminOverview());
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [roleFilter, setRoleFilter] = useState("all");

  // Modals
  const [doctorModal, setDoctorModal] = useState({ open: false, item: null });
  const [specModal, setSpecModal] = useState({ open: false, item: null });
  const [userModal, setUserModal] = useState({ open: false, item: null });

  useEffect(() => {
    return subscribeClinicStore(() => setOverview(getAdminOverview()));
  }, []);

  const refresh = () => setOverview(getAdminOverview());

  const switchTab = (tabId) => {
    setActiveTab(tabId);
    setSearch("");
    setStatusFilter("all");
    setRoleFilter("all");
    setSidebarOpen(false);
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const doctorsMap = Object.fromEntries(overview.doctors.map((d) => [d.id, d]));

  const filteredDoctors = overview.doctors.filter((d) => {
    const q = search.trim();
    if (!q) return true;
    return d.name.includes(q) || d.specialty.includes(q);
  });

  const filteredAppointments = overview.appointments.filter((a) => {
    if (statusFilter !== "all" && a.status !== statusFilter) return false;
    const docName = doctorsMap[a.doctorId]?.name || "";
    const q = search.trim();
    if (!q) return true;
    return a.patientName.includes(q) || docName.includes(q);
  });

  const filteredUsers = overview.users.filter((u) => {
    if (roleFilter !== "all" && u.role !== roleFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      u.fullName.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
    );
  });

  const tabHeading = {
    overview: "نظرة عامة",
    doctors: "إدارة الأطباء",
    specialties: "إدارة التخصصات",
    appointments: "إدارة الحجوزات",
    users: "إدارة المستخدمين",
  }[activeTab];

  return (
    <div className="adm-shell" dir="rtl">
      <div
        className={`adm-backdrop ${sidebarOpen ? "open" : ""}`}
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={`adm-sidebar ${sidebarOpen ? "open" : ""}`}>
        <div>
          <div className="adm-brand">
            <span>MediQueue</span>
            <button
              type="button"
              className="adm-close-mobile"
              onClick={() => setSidebarOpen(false)}
              aria-label="إغلاق القائمة"
            >
              <X size={20} />
            </button>
          </div>

          <nav className="adm-nav" aria-label="قائمة الإدارة">
            {SIDEBAR_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`adm-nav-btn ${activeTab === item.id ? "active" : ""}`}
                  onClick={() => switchTab(item.id)}
                >
                  <Icon size={18} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="adm-sidebar-footer">
          <Link to="/reception" className="adm-nav-btn">
            <Users size={18} />
            <span>لوحة السكرتارية</span>
          </Link>
          <Link to="/queue-display" className="adm-nav-btn">
            <Monitor size={18} />
            <span>شاشة الدور</span>
          </Link>
          <Link to="/" className="adm-nav-btn">
            <Home size={18} />
            <span>العودة للموقع</span>
          </Link>
          <button type="button" className="adm-nav-btn" onClick={handleLogout}>
            <LogOut size={18} />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </aside>

      <main className="adm-main">
        <header className="adm-topbar">
          <div className="adm-title-wrap">
            <button
              type="button"
              className="adm-mobile-toggle"
              onClick={() => setSidebarOpen(true)}
              aria-label="فتح القائمة"
            >
              <Menu size={20} />
            </button>
            <h1 className="adm-title">{tabHeading}</h1>
          </div>

          {activeTab === "doctors" && (
            <button
              type="button"
              className="adm-add-btn"
              onClick={() => setDoctorModal({ open: true, item: null })}
            >
              <Plus size={18} />
              إضافة دكتور
            </button>
          )}
          {activeTab === "specialties" && (
            <button
              type="button"
              className="adm-add-btn"
              onClick={() => setSpecModal({ open: true, item: null })}
            >
              <Plus size={18} />
              إضافة تخصص
            </button>
          )}
          {activeTab === "users" && (
            <button
              type="button"
              className="adm-add-btn"
              onClick={() => setUserModal({ open: true, item: null })}
            >
              <Plus size={18} />
              إضافة مستخدم
            </button>
          )}
        </header>

        {/* بطاقات المؤشرات الرئيسية */}
        {(activeTab === "doctors" || activeTab === "overview") && (
          <section className="adm-kpis" aria-label="ملخص اليوم">
            <div className="adm-kpi-card">
              <p className="adm-kpi-label">حجوزات اليوم</p>
              <div className="adm-kpi-val">{overview.todayBookings}</div>
            </div>
            <div className="adm-kpi-card">
              <p className="adm-kpi-label">الأطباء</p>
              <div className="adm-kpi-val">{overview.doctorsCount}</div>
            </div>
            <div className="adm-kpi-card">
              <p className="adm-kpi-label">التخصصات</p>
              <div className="adm-kpi-val">{overview.specialtiesCount}</div>
            </div>
          </section>
        )}

        {/* تبويب نظرة عامة */}
        {activeTab === "overview" && (
          <div className="adm-overview-grid">
            <section className="adm-card">
              <div className="adm-section-head">
                <h2>حالة الطوابير النشطة</h2>
                <Link
                  to="/reception"
                  style={{ color: "var(--main)", fontWeight: 700, fontSize: 14 }}
                >
                  فتح السكرتارية ←
                </Link>
              </div>
              {Object.values(overview.queues).map((q) => {
                const doc = doctorsMap[q.doctorId];
                if (!doc) return null;
                const waitingCount = q.waitingPatients.filter(
                  (p) => p.status === "waiting" || p.status === "notified"
                ).length;
                return (
                  <div className="adm-queue-row" key={q.doctorId}>
                    <div>
                      <strong>د. {doc.name}</strong>
                      <div style={{ fontSize: 13, color: "#64748b" }}>
                        {doc.specialty} · {q.clinicName}
                      </div>
                    </div>
                    <div style={{ textAlign: "left" }}>
                      <span
                        style={{
                          fontWeight: 800,
                          color: "var(--main)",
                          fontSize: 18,
                          marginLeft: 12,
                        }}
                      >
                        الدور {formatQueueNum(q.currentNumber)}
                      </span>
                      <span className="mq-badge mq-badge--waiting">
                        {waitingCount} في الانتظار
                      </span>
                    </div>
                  </div>
                );
              })}
            </section>

            <section className="adm-card">
              <div className="adm-section-head">
                <h2>أحدث الحجوزات</h2>
                <button
                  type="button"
                  onClick={() => switchTab("appointments")}
                  style={{
                    background: "none",
                    border: "none",
                    color: "var(--main)",
                    fontWeight: 700,
                    fontSize: 14,
                    cursor: "pointer",
                  }}
                >
                  عرض الكل ←
                </button>
              </div>
              {overview.appointments.slice(0, 5).map((apt) => {
                const doc = doctorsMap[apt.doctorId];
                return (
                  <div className="adm-queue-row" key={apt.id}>
                    <div>
                      <strong>{apt.patientName}</strong>
                      <div style={{ fontSize: 13, color: "#64748b" }}>
                        د. {doc?.name || "—"} · {apt.time}
                      </div>
                    </div>
                    <QueueStatusBadge status={apt.status} />
                  </div>
                );
              })}
            </section>
          </div>
        )}

        {/* تبويب إدارة الأطباء */}
        {activeTab === "doctors" && (
          <section className="adm-card">
            <div className="adm-filters-bar">
              <div className="adm-search-input">
                <Search size={16} color="#64748b" />
                <input
                  type="text"
                  placeholder="ابحث باسم الدكتور أو التخصص..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <span style={{ fontSize: 13, color: "#64748b", fontWeight: 600 }}>
                إجمالي المعروض: {filteredDoctors.length} دكتور
              </span>
            </div>

            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>الدكتور</th>
                    <th>التخصص</th>
                    <th>أيام العمل</th>
                    <th>مدة الكشف</th>
                    <th>الإجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredDoctors.length === 0 ? (
                    <tr>
                      <td colSpan={5} style={{ textAlign: "center", color: "#64748b" }}>
                        لا يوجد أطباء مطابقون لبحثك.
                      </td>
                    </tr>
                  ) : (
                    filteredDoctors.map((doc) => (
                      <tr key={doc.id}>
                        <td>
                          <strong>د. {doc.name}</strong>
                        </td>
                        <td>{doc.specialty}</td>
                        <td>{doc.workDays}</td>
                        <td>{doc.consultationDuration} دقيقة</td>
                        <td>
                          <button
                            type="button"
                            className="adm-edit-btn"
                            onClick={() => setDoctorModal({ open: true, item: doc })}
                          >
                            تعديل
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* تبويب التخصصات */}
        {activeTab === "specialties" && (
          <section className="adm-card">
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>التخصص</th>
                    <th>الوصف</th>
                    <th>عدد الأطباء</th>
                    <th>الإجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {overview.specialties.map((spec) => {
                    const count = overview.doctors.filter(
                      (d) => d.specialty === spec.name
                    ).length;
                    return (
                      <tr key={spec.id}>
                        <td>
                          <strong>{spec.name}</strong>
                        </td>
                        <td style={{ color: "#475569" }}>
                          {spec.description || "—"}
                        </td>
                        <td>{count} أطباء</td>
                        <td>
                          <button
                            type="button"
                            className="adm-edit-btn"
                            onClick={() => setSpecModal({ open: true, item: spec })}
                          >
                            تعديل
                          </button>
                          <button
                            type="button"
                            className="adm-icon-del"
                            onClick={() => {
                              deleteSpecialty(spec.id);
                              refresh();
                            }}
                          >
                            حذف
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* تبويب الحجوزات */}
        {activeTab === "appointments" && (
          <section className="adm-card">
            <div className="adm-filters-bar">
              <div className="adm-search-input">
                <Search size={16} color="#64748b" />
                <input
                  type="text"
                  placeholder="ابحث باسم المريض أو الدكتور..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <select
                className="adm-filter-select"
                aria-label="تصفية حسب الحالة"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">كل الحالات</option>
                <option value="in-progress">جاري الكشف</option>
                <option value="confirmed">مؤكد</option>
                <option value="done">تم الكشف</option>
                <option value="skipped">تم التخطي</option>
                <option value="cancelled">ملغي</option>
              </select>
            </div>

            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>رقم الدور</th>
                    <th>المريض</th>
                    <th>الدكتور</th>
                    <th>التخصص</th>
                    <th>التاريخ والوقت</th>
                    <th>الحالة</th>
                    <th>تحديث الحالة</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAppointments.length === 0 ? (
                    <tr>
                      <td colSpan={7} style={{ textAlign: "center", color: "#64748b" }}>
                        لا توجد حجوزات مطابقة.
                      </td>
                    </tr>
                  ) : (
                    filteredAppointments.map((apt) => {
                      const doc = doctorsMap[apt.doctorId];
                      return (
                        <tr key={apt.id}>
                          <td>
                            <strong>{formatQueueNum(apt.queueNumber)}</strong>
                          </td>
                          <td>{apt.patientName}</td>
                          <td>د. {doc?.name || "—"}</td>
                          <td>{doc?.specialty || "—"}</td>
                          <td>
                            {apt.date} · {apt.time}
                          </td>
                          <td>
                            <QueueStatusBadge status={apt.status} />
                          </td>
                          <td>
                            <select
                              className="adm-filter-select"
                              aria-label={`تغيير حالة حجز ${apt.patientName}`}
                              value={apt.status}
                              onChange={(e) => {
                                updateAppointmentStatus(apt.id, e.target.value);
                                refresh();
                              }}
                            >
                              <option value="confirmed">مؤكد</option>
                              <option value="in-progress">جاري الكشف</option>
                              <option value="done">تم الكشف</option>
                              <option value="skipped">تم التخطي</option>
                              <option value="cancelled">ملغي</option>
                            </select>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* تبويب المستخدمين */}
        {activeTab === "users" && (
          <section className="adm-card">
            <div className="adm-filters-bar">
              <div className="adm-search-input">
                <Search size={16} color="#64748b" />
                <input
                  type="text"
                  placeholder="ابحث بالاسم أو البريد الإلكتروني..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <select
                className="adm-filter-select"
                aria-label="تصفية حسب الدور"
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
              >
                <option value="all">كل الصلاحيات</option>
                <option value="patient">مريض</option>
                <option value="receptionist">سكرتارية</option>
                <option value="doctor">دكتور</option>
                <option value="admin">مدير النظام</option>
              </select>
            </div>

            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>الاسم</th>
                    <th>البريد الإلكتروني</th>
                    <th>الصلاحية</th>
                    <th>الحالة</th>
                    <th>الإجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan={5} style={{ textAlign: "center", color: "#64748b" }}>
                        لا يوجد مستخدمون مطابقون.
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((usr) => (
                      <tr key={usr.id}>
                        <td>
                          <strong>{usr.fullName}</strong>
                        </td>
                        <td dir="ltr" style={{ textAlign: "right" }}>
                          {usr.email}
                        </td>
                        <td>{ROLE_LABELS[usr.role] || usr.role}</td>
                        <td>
                          <span
                            className={`mq-badge ${
                              usr.status === "inactive"
                                ? "mq-badge--cancelled"
                                : "mq-badge--done"
                            }`}
                          >
                            {usr.status === "inactive" ? "موقوف" : "نشط"}
                          </span>
                        </td>
                        <td>
                          <button
                            type="button"
                            className="adm-edit-btn"
                            onClick={() => setUserModal({ open: true, item: usr })}
                          >
                            تعديل
                          </button>
                          <button
                            type="button"
                            className="adm-icon-del"
                            onClick={() => {
                              deleteAdminUser(usr.id);
                              refresh();
                            }}
                          >
                            حذف
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>

      {doctorModal.open && (
        <DoctorFormModal
          key={doctorModal.item?.id || "new-doctor"}
          onClose={() => setDoctorModal({ open: false, item: null })}
          initialDoctor={doctorModal.item}
          specialties={overview.specialties}
          onSave={(payload) => {
            saveDoctor(payload);
            refresh();
          }}
          onDelete={(id) => {
            deleteDoctor(id);
            refresh();
          }}
        />
      )}

      {specModal.open && (
        <SpecialtyFormModal
          key={specModal.item?.id || "new-spec"}
          onClose={() => setSpecModal({ open: false, item: null })}
          initialSpecialty={specModal.item}
          onSave={(payload) => {
            saveSpecialty(payload);
            refresh();
          }}
        />
      )}

      {userModal.open && (
        <UserFormModal
          key={userModal.item?.id || "new-user"}
          onClose={() => setUserModal({ open: false, item: null })}
          initialUser={userModal.item}
          onSave={(payload) => {
            saveAdminUser(payload);
            refresh();
          }}
        />
      )}
    </div>
  );
}
