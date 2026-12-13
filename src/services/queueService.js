import {
  currentAppointment,
  queue,
  appointmentHistory,
  doctors,
} from '../data/mockQueue'

const delay = (ms = 300) => new Promise((resolve) => setTimeout(resolve, ms))


const MOCK_START = Date.now()
const MOCK_STEP_MS = 15000

function getSimulatedCurrent() {
  const last = Math.max(...queue.waitingPatients.map((p) => p.queueNumber))
  const steps = Math.floor((Date.now() - MOCK_START) / MOCK_STEP_MS)
  return Math.min(queue.currentNumber + steps, last)
}

export async function getCurrentAppointment(patientId) {
  await delay()
  if (currentAppointment.patientId !== patientId) return null
  return { ...currentAppointment }
}

export async function getQueueStatus(doctorId) {
  await delay()
  if (queue.doctorId !== doctorId) return null

  const last = Math.max(...queue.waitingPatients.map((p) => p.queueNumber))
  const current = getSimulatedCurrent()

  const waitingPatients = queue.waitingPatients
    .filter((p) => p.queueNumber >= current)
    .map((p) => ({
      ...p,
      status: p.queueNumber === current ? 'in-progress' : 'waiting',
    }))

  return {
    ...queue,
    currentNumber: current,
    waitingPatients,
    estimatedWaitMinutes: Math.round(((last - current) * 25) / 3),
  }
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
