import {
  currentAppointment,
  queue,
  appointmentHistory,
  doctors,
} from '../data/mockQueue'

const delay = (ms = 300) => new Promise((resolve) => setTimeout(resolve, ms))

export async function getCurrentAppointment(patientId) {
  await delay()
  if (currentAppointment.patientId !== patientId) return null
  return { ...currentAppointment }
}

export async function getQueueStatus(doctorId) {
  await delay()
  if (queue.doctorId !== doctorId) return null
  return { ...queue }
}

export async function getAppointmentHistory(patientId) {
  await delay()
  return appointmentHistory.filter((a) => a.patientId === patientId)
}

export async function getDoctorById(doctorId) {
  await delay()
  return doctors.find((d) => d.id === doctorId) || null
}

export async function cancelAppointment(appointmentId) {
  await delay()
  return { id: appointmentId, status: 'cancelled' }
}

export async function submitReview(review) {
  await delay()
  return { id: `rev-${Date.now()}`, ...review }
}