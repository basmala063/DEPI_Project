import {
  INITIAL_SPECIALTIES,
  INITIAL_DOCTORS,
  INITIAL_QUEUES,
  INITIAL_APPOINTMENTS,
  INITIAL_ADMIN_USERS,
  BASE_TODAY_BOOKINGS_OFFSET,
} from "../data/mockClinicData";

// مخزن موحد لبيانات السكرتارية وشاشة الدور ولوحة الإدارة
// يدعم الحفظ في localStorage والمزامنة اللحظية بين التبويبات (BroadcastChannel + storage event)

const STORAGE_KEY = "mediqueue_clinic_store_v1";
const CHANNEL_NAME = "mediqueue_queue_sync";

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function buildInitialState() {
  return {
    activeDoctorId: 1,
    doctors: clone(INITIAL_DOCTORS),
    specialties: clone(INITIAL_SPECIALTIES),
    queues: clone(INITIAL_QUEUES),
    appointments: clone(INITIAL_APPOINTMENTS),
    users: clone(INITIAL_ADMIN_USERS),
    updatedAt: Date.now(),
  };
}

export function readClinicStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = buildInitialState();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.doctors) || !parsed.queues) {
      return buildInitialState();
    }
    return parsed;
  } catch {
    return buildInitialState();
  }
}

let channel = null;
function getChannel() {
  if (typeof BroadcastChannel === "undefined") return null;
  if (!channel) {
    channel = new BroadcastChannel(CHANNEL_NAME);
  }
  return channel;
}

const listeners = new Set();

function notifySubscribers(nextState) {
  listeners.forEach((cb) => {
    try {
      cb(nextState);
    } catch {
      // ignore listener errors
    }
  });
}

export function writeClinicStore(updater) {
  const current = readClinicStore();
  const next = typeof updater === "function" ? updater(clone(current)) : updater;
  next.updatedAt = Date.now();
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
  notifySubscribers(next);
  try {
    getChannel()?.postMessage({ type: "STORE_UPDATED", updatedAt: next.updatedAt });
  } catch {
    // ignore channel errors
  }
  return next;
}

export function subscribeClinicStore(callback) {
  listeners.add(callback);

  const onStorage = (e) => {
    if (e.key === STORAGE_KEY) {
      callback(readClinicStore());
    }
  };
  const ch = getChannel();
  const onChannel = () => callback(readClinicStore());

  window.addEventListener("storage", onStorage);
  ch?.addEventListener("message", onChannel);

  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", onStorage);
    ch?.removeEventListener("message", onChannel);
  };
}

// دوال مساعدة للطابور
export function formatQueueNum(num) {
  if (num === null || num === undefined) return "--";
  return String(num).padStart(2, "0");
}

function ensureDoctorQueue(store, doctorId) {
  const doc = store.doctors.find((d) => d.id === Number(doctorId)) || store.doctors[0];
  if (!doc) return null;
  if (!store.queues[doc.id]) {
    store.queues[doc.id] = {
      doctorId: doc.id,
      clinicName: doc.clinicName || "عيادة النور التخصصية",
      currentNumber: null,
      estimatedWaitMinutes: doc.consultationDuration || 20,
      waitingPatients: [],
    };
  }
  return store.queues[doc.id];
}

function recalcQueue(queue, consultationDuration = 20) {
  const activeWaiting = queue.waitingPatients.filter(
    (p) => p.status === "waiting" || p.status === "notified"
  );
  const current = queue.waitingPatients.find((p) => p.status === "in-progress");
  queue.currentNumber = current ? current.queueNumber : null;
  queue.estimatedWaitMinutes = activeWaiting.length * consultationDuration;
  return queue;
}

// GET /api/reception/queue
export function getReceptionQueue(doctorId) {
  const store = readClinicStore();
  const id = Number(doctorId || store.activeDoctorId || store.doctors[0]?.id || 1);
  const doctor = store.doctors.find((d) => d.id === id) || store.doctors[0];
  const queue = store.queues[doctor?.id] || {
    doctorId: doctor?.id,
    clinicName: doctor?.clinicName || "عيادة النور التخصصية",
    currentNumber: null,
    estimatedWaitMinutes: 0,
    waitingPatients: [],
  };
  return { doctor, queue, doctors: store.doctors };
}

export function setActiveClinicDoctor(doctorId) {
  return writeClinicStore((store) => {
    store.activeDoctorId = Number(doctorId);
    ensureDoctorQueue(store, doctorId);
    return store;
  });
}

// PATCH /api/reception/queue/:id/next — استدعاء التالي
export function callNextPatient(doctorId) {
  return writeClinicStore((store) => {
    const id = Number(doctorId);
    const doc = store.doctors.find((d) => d.id === id);
    const q = ensureDoctorQueue(store, id);
    if (!q) return store;

    const currentIdx = q.waitingPatients.findIndex((p) => p.status === "in-progress");
    if (currentIdx !== -1) {
      q.waitingPatients[currentIdx].status = "done";
      // تحديث حالة الحجز المقابل إن وجد
      const apt = store.appointments.find(
        (a) => a.doctorId === id && a.queueNumber === q.waitingPatients[currentIdx].queueNumber
      );
      if (apt) apt.status = "done";
    }

    const nextIdx = q.waitingPatients.findIndex(
      (p) => p.status === "waiting" || p.status === "notified"
    );
    if (nextIdx !== -1) {
      q.waitingPatients[nextIdx].status = "in-progress";
      const apt = store.appointments.find(
        (a) => a.doctorId === id && a.queueNumber === q.waitingPatients[nextIdx].queueNumber
      );
      if (apt) apt.status = "in-progress";

      // تنبيه تلقائي للمريض رقم 3 بعد الحالي إن لم يكن منبهاً
      const remaining = q.waitingPatients.filter(
        (p) => p.status === "waiting" || p.status === "notified"
      );
      if (remaining[2] && remaining[2].status === "waiting") {
        remaining[2].status = "notified";
      }
    }

    recalcQueue(q, doc?.consultationDuration || 20);
    return store;
  });
}

// PATCH /api/reception/queue/:id/skip — تخطي الدور الحالي
export function skipCurrentPatient(doctorId) {
  return writeClinicStore((store) => {
    const id = Number(doctorId);
    const doc = store.doctors.find((d) => d.id === id);
    const q = ensureDoctorQueue(store, id);
    if (!q) return store;

    const currentIdx = q.waitingPatients.findIndex((p) => p.status === "in-progress");
    if (currentIdx !== -1) {
      q.waitingPatients[currentIdx].status = "skipped";
      const apt = store.appointments.find(
        (a) => a.doctorId === id && a.queueNumber === q.waitingPatients[currentIdx].queueNumber
      );
      if (apt) apt.status = "skipped";
    }

    const nextIdx = q.waitingPatients.findIndex(
      (p) => p.status === "waiting" || p.status === "notified"
    );
    if (nextIdx !== -1) {
      q.waitingPatients[nextIdx].status = "in-progress";
    }

    recalcQueue(q, doc?.consultationDuration || 20);
    return store;
  });
}

// إلغاء الدور الحالي
export function cancelCurrentPatient(doctorId) {
  return writeClinicStore((store) => {
    const id = Number(doctorId);
    const doc = store.doctors.find((d) => d.id === id);
    const q = ensureDoctorQueue(store, id);
    if (!q) return store;

    const currentIdx = q.waitingPatients.findIndex((p) => p.status === "in-progress");
    if (currentIdx !== -1) {
      q.waitingPatients[currentIdx].status = "cancelled";
      const apt = store.appointments.find(
        (a) => a.doctorId === id && a.queueNumber === q.waitingPatients[currentIdx].queueNumber
      );
      if (apt) apt.status = "cancelled";
    }

    const nextIdx = q.waitingPatients.findIndex(
      (p) => p.status === "waiting" || p.status === "notified"
    );
    if (nextIdx !== -1) {
      q.waitingPatients[nextIdx].status = "in-progress";
    }

    recalcQueue(q, doc?.consultationDuration || 20);
    return store;
  });
}

// إرسال تنبيه لمريض في القائمة أو استدعاء رقم متخطى
export function toggleNotifyPatient(doctorId, queueNumber) {
  return writeClinicStore((store) => {
    const id = Number(doctorId);
    const q = ensureDoctorQueue(store, id);
    if (!q) return store;
    const item = q.waitingPatients.find((p) => p.queueNumber === queueNumber);
    if (!item) return store;
    if (item.status === "waiting") item.status = "notified";
    else if (item.status === "notified") item.status = "waiting";
    return store;
  });
}

export function recallPatient(doctorId, queueNumber) {
  return writeClinicStore((store) => {
    const id = Number(doctorId);
    const doc = store.doctors.find((d) => d.id === id);
    const q = ensureDoctorQueue(store, id);
    if (!q) return store;

    const currentIdx = q.waitingPatients.findIndex((p) => p.status === "in-progress");
    if (currentIdx !== -1) {
      q.waitingPatients[currentIdx].status = "waiting";
    }
    const target = q.waitingPatients.find((p) => p.queueNumber === queueNumber);
    if (target) {
      target.status = "in-progress";
    }
    recalcQueue(q, doc?.consultationDuration || 20);
    return store;
  });
}

// إضافة مريض جديد (حجز مباشر من السكرتارية)
export function addWalkInPatient(doctorId, { patientName, phone = "" }) {
  return writeClinicStore((store) => {
    const id = Number(doctorId);
    const doc = store.doctors.find((d) => d.id === id);
    const q = ensureDoctorQueue(store, id);
    if (!q) return store;

    const maxNum = q.waitingPatients.reduce(
      (max, p) => Math.max(max, p.queueNumber),
      q.currentNumber || 0
    );
    const nextNum = maxNum + 1;
    const hasCurrent = q.waitingPatients.some((p) => p.status === "in-progress");
    const newStatus = hasCurrent ? "waiting" : "in-progress";
    const nowTime = new Date().toLocaleTimeString("ar-EG", {
      hour: "2-digit",
      minute: "2-digit",
    });

    q.waitingPatients.push({
      id: `q-${Date.now()}`,
      queueNumber: nextNum,
      patientName: patientName.trim(),
      phone: phone.trim(),
      time: nowTime,
      status: newStatus,
    });

    store.appointments.unshift({
      id: `apt-${Date.now()}`,
      patientId: Date.now(),
      patientName: patientName.trim(),
      doctorId: id,
      date: new Date().toLocaleDateString("en-CA"),
      time: nowTime,
      status: newStatus === "in-progress" ? "in-progress" : "confirmed",
      queueNumber: nextNum,
    });

    recalcQueue(q, doc?.consultationDuration || 20);
    return store;
  });
}

export function resetClinicQueue(doctorId) {
  return writeClinicStore((store) => {
    const id = Number(doctorId);
    if (INITIAL_QUEUES[id]) {
      store.queues[id] = clone(INITIAL_QUEUES[id]);
    }
    return store;
  });
}

// GET /api/admin/overview
export function getAdminOverview() {
  const store = readClinicStore();
  const todayBookingsCount = BASE_TODAY_BOOKINGS_OFFSET + store.appointments.length;
  const activeWaitingCount = Object.values(store.queues).reduce(
    (sum, q) =>
      sum +
      q.waitingPatients.filter((p) => p.status === "waiting" || p.status === "notified").length,
    0
  );
  return {
    todayBookings: todayBookingsCount,
    doctorsCount: store.doctors.length,
    specialtiesCount: store.specialties.length,
    usersCount: store.users.length,
    activeWaitingCount,
    doctors: store.doctors,
    specialties: store.specialties,
    appointments: store.appointments,
    users: store.users,
    queues: store.queues,
  };
}

// إدارة الأطباء (إضافة / تعديل / حذف)
export function saveDoctor(doctorPayload) {
  return writeClinicStore((store) => {
    if (doctorPayload.id) {
      const idx = store.doctors.findIndex((d) => d.id === doctorPayload.id);
      if (idx !== -1) {
        store.doctors[idx] = { ...store.doctors[idx], ...doctorPayload };
        if (store.queues[doctorPayload.id] && doctorPayload.clinicName) {
          store.queues[doctorPayload.id].clinicName = doctorPayload.clinicName;
        }
      }
    } else {
      const maxId = store.doctors.reduce((m, d) => Math.max(m, Number(d.id) || 0), 0);
      const newDoc = {
        id: maxId + 1,
        rating: 4.8,
        clinicName: "عيادة النور التخصصية",
        availableToday: true,
        ...doctorPayload,
      };
      store.doctors.unshift(newDoc);
      ensureDoctorQueue(store, newDoc.id);
    }
    return store;
  });
}

export function deleteDoctor(doctorId) {
  return writeClinicStore((store) => {
    store.doctors = store.doctors.filter((d) => d.id !== doctorId);
    delete store.queues[doctorId];
    return store;
  });
}

// إدارة التخصصات
export function saveSpecialty(payload) {
  return writeClinicStore((store) => {
    if (payload.id) {
      const prev = store.specialties.find((s) => s.id === payload.id);
      const oldName = prev?.name;
      store.specialties = store.specialties.map((s) =>
        s.id === payload.id ? { ...s, ...payload } : s
      );
      if (oldName && payload.name && oldName !== payload.name) {
        store.doctors = store.doctors.map((d) =>
          d.specialty === oldName ? { ...d, specialty: payload.name } : d
        );
      }
    } else {
      store.specialties.push({
        id: `spec-${Date.now()}`,
        name: payload.name.trim(),
        description: payload.description?.trim() || "",
      });
    }
    return store;
  });
}

export function deleteSpecialty(specId) {
  return writeClinicStore((store) => {
    store.specialties = store.specialties.filter((s) => s.id !== specId);
    return store;
  });
}

// إدارة الحجوزات
export function updateAppointmentStatus(appointmentId, status) {
  return writeClinicStore((store) => {
    const apt = store.appointments.find((a) => a.id === appointmentId);
    if (apt) apt.status = status;
    return store;
  });
}

// إدارة المستخدمين
export function saveAdminUser(payload) {
  return writeClinicStore((store) => {
    if (payload.id) {
      store.users = store.users.map((u) =>
        u.id === payload.id ? { ...u, ...payload } : u
      );
    } else {
      const maxId = store.users.reduce((m, u) => Math.max(m, Number(u.id) || 0), 0);
      store.users.unshift({
        id: maxId + 1,
        status: "active",
        ...payload,
      });
    }
    return store;
  });
}

export function deleteAdminUser(userId) {
  return writeClinicStore((store) => {
    store.users = store.users.filter((u) => u.id !== userId);
    return store;
  });
}
