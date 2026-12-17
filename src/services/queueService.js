import { getReceptionQueue, readClinicStore, writeClinicStore } from "./clinicStore";
import { ACTIVE, today, myBookings, addBooking, removeBooking, addReview } from "./bookingRules";
import { API, api, pull } from "./sync";

// مع السيرفر: الطلب يروح للداتا بيز. من غيره: يتحفظ في المتصفح
async function change(method, path, body, local) {
  if (!API) return writeClinicStore(local);
  await api(method, path, body);
  await pull();
}
const me = () => JSON.parse(localStorage.getItem("mediqueue_auth")).user;

export const bookAppointment = (user, doctorId, time) =>
  change("POST", "/api/bookings", { doctorId, time }, (s) => addBooking(s, user, doctorId, time));
export const cancelAppointment = (id) =>
  change("DELETE", `/api/bookings/${id}`, undefined, (s) => removeBooking(s, me().id, id));
export const submitReview = (review) =>
  change("POST", "/api/reviews", review, (s) => addReview(s, me().id, review));

export async function getCurrentAppointment(patientId) {
  if (API) await pull();
  return myBookings(readClinicStore(), patientId).find((b) => b.date === today() && ACTIVE.includes(b.status)) || null;
}

export async function getAppointmentHistory(patientId) {
  if (API) await pull();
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
