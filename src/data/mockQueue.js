export const currentAppointment = {
  id: 'apt-001',
  patientId: 'user-001',
  doctorId: 'doc-001',
  date: new Date().toLocaleDateString('en-CA'),
  time: '17:30',
  status: 'confirmed',
  queueNumber: 12,
}

export const doctors = [
  { id: 'doc-001', name: 'د. أحمد سمير', specialty: 'باطنة', rating: 4.8, consultationDuration: 20 },
  { id: 'doc-002', name: 'د. منى عادل', specialty: 'عيون', rating: 4.6, consultationDuration: 15 },
]

export const queue = {
  doctorId: 'doc-001',
  currentNumber: 9,
  estimatedWaitMinutes: 25,
  waitingPatients: [
    { queueNumber: 9,  patientName: 'مريض 9',  status: 'in-progress' },
    { queueNumber: 10, patientName: 'مريض 10', status: 'waiting' },
    { queueNumber: 11, patientName: 'مريض 11', status: 'waiting' },
    { queueNumber: 12, patientName: 'أنت',     status: 'waiting', isMe: true },
  ],
}

export const appointmentHistory = [
  { id: 'apt-090', patientId: 'user-001', doctorId: 'doc-001', date: '2026-10-10', time: '16:00', status: 'done',      queueNumber: 5 },
  { id: 'apt-085', patientId: 'user-001', doctorId: 'doc-002', date: '2026-09-28', time: '12:00', status: 'cancelled', queueNumber: 3 },
  { id: 'apt-080', patientId: 'user-001', doctorId: 'doc-001', date: '2026-09-03', time: '15:30', status: 'done',      queueNumber: 8 },
]