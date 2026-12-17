// نفس القواعد بيستخدمها الموقع والسيرفر
export const ACTIVE = ["in-progress", "waiting", "notified"];
export const today = () => new Date().toLocaleDateString("en-CA");

export function myBookings(store, patientId) {
  return (store.bookings || []).filter((b) => b.patientId === patientId).map((b) => {
    const entry = store.queues[b.doctorId]?.waitingPatients.find((p) => p.id === b.id);
    return { ...b, status: b.status || entry?.status || "done" };
  });
}

export function addBooking(store, user, doctorId, time) {
  if (myBookings(store, user.id).some((b) => b.date === today() && ACTIVE.includes(b.status)))
    throw new Error("عندك حجز حالي بالفعل، الغيه الأول");
  if (!store.doctors.some((d) => d.id === doctorId) || !/^\d\d:\d\d$/.test(time))
    throw new Error("بيانات الحجز غلط");
  const queue = (store.queues[doctorId] ||= { doctorId, currentNumber: null, waitingPatients: [] });
  if (queue.waitingPatients.some((p) => p.time === time && ACTIVE.includes(p.status)))
    throw new Error("الميعاد ده اتحجز، اختار غيره");
  const queueNumber = Math.max(0, queue.lastNumber || 0, ...queue.waitingPatients.map((p) => p.queueNumber)) + 1;
  queue.lastNumber = queueNumber;
  const id = `q-${Date.now()}`;
  queue.waitingPatients.push({ id, queueNumber, patientName: user.fullName, phone: "", time, status: "waiting" });
  (store.bookings ||= []).push({ id, patientId: user.id, doctorId, date: today(), time, queueNumber });
  return store;
}

export function removeBooking(store, patientId, id) {
  const booking = (store.bookings || []).find((b) => b.id === id && b.patientId === patientId);
  if (!booking) throw new Error("الحجز مش موجود");
  booking.status = "cancelled";
  const queue = store.queues[booking.doctorId];
  queue.waitingPatients = queue.waitingPatients.filter((p) => p.id !== id); // يتشال من الطابور
  return store;
}

export function addReview(store, patientId, { appointmentId, rating, comment }) {
  const booking = (store.bookings || []).find((b) => b.id === appointmentId && b.patientId === patientId);
  const done = booking && myBookings(store, patientId).find((b) => b.id === appointmentId).status === "done";
  if (!done || booking.reviewed || !(rating >= 1 && rating <= 5)) throw new Error("مينفعش تقيّم الزيارة دي");
  booking.reviewed = true;
  (store.reviews ||= []).push({ appointmentId, patientId, doctorId: booking.doctorId, rating, comment: String(comment || "").slice(0, 500) });
  return store;
}
