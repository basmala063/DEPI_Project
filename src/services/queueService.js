import { getReceptionQueue, readClinicStore, writeClinicStore } from "./clinicStore";
import { ACTIVE, today, myBookings } from "./bookingRules";
import { api, pull } from "./sync";

// مع السيرفر: الطلب يروح للداتا بيز. من غيره: يتحفظ في المتصفح
async function change(method, path, body) {
  await api(method, path, body);
  await pull();
}

export const bookAppointment = (_user, doctorId, time) =>
  change("POST", "/api/bookings", { doctorId, time });
export const cancelAppointment = (id) =>
  change("DELETE", `/api/bookings/${id}`, undefined);
export const submitReview = (review) =>
  change("POST", "/api/reviews", review);

export async function getCurrentAppointment(patientId) {
  await pull();
  return myBookings(readClinicStore(), patientId).find((b) => b.date === today() && ACTIVE.includes(b.status)) || null;
}

export async function getAppointmentHistory(patientId) {
  await pull();
  return myBookings(readClinicStore(), patientId).filter((b) => b.date !== today() || !ACTIVE.includes(b.status));
}

export async function getQueueStatus(doctorId) {
  const { doctor, queue } = getReceptionQueue(doctorId);
  const waitingPatients = queue.waitingPatients.filter((p) => ACTIVE.includes(p.status));
  return {
    ...queue,
    waitingPatients,
    currentNumber: queue.currentNumber ?? 0,
    estimatedWaitMinutes: Math.max(waitingPatients.length - 1, 0) * (doctor?.consultationDuration || 20),
  };
}

export async function getDoctorById(doctorId) {
  return getReceptionQueue(doctorId).doctors.find((d) => d.id === doctorId) || null;
}
