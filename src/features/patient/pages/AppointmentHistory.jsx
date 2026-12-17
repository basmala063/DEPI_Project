import { useEffect, useState } from 'react'
import HistoryTable from '../components/HistoryTable'
import ReviewForm from '../components/ReviewForm'
import {
  getAppointmentHistory,
  getDoctorById,
  submitReview,
} from '../../../services/queueService'
import '../patient.css'
import { useAuth } from '../../../context/AuthContext'


function AppointmentHistory() {
  const { user } = useAuth()
  const [appointments, setAppointments] = useState([])
  const [doctors, setDoctors] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    async function load() {
      const history = await getAppointmentHistory(user.id)

      const ids = [...new Set(history.map((a) => a.doctorId))]
      const docs = await Promise.all(ids.map((id) => getDoctorById(id)))

      setAppointments(history)
      setDoctors(docs.filter(Boolean))
      setLoading(false)
    }
    load()
  }, [user.id])

  const lastDone = appointments
    .filter((a) => a.status === 'done' && !a.reviewed)
    .sort((a, b) => new Date(b.date) - new Date(a.date))[0]

  const handleReview = async ({ rating, comment }) => {
    setSubmitting(true)
    await submitReview({
      appointmentId: lastDone.id,
      patientId: lastDone.patientId,
      doctorId: lastDone.doctorId,
      rating,
      comment,
    })
    setSubmitting(false)
    setMessage('شكراً لتقييمك!')
  }

  if (loading) {
    return (
      <div className="container mq-page mq-center">
        <div className="mq-spinner" role="status" />
        <div className="mq-muted">جاري التحميل...</div>
      </div>
    )
  }

  return (
    <div className="container mq-page">
      <h1 className="mq-page-title">سجل المواعيد</h1>
      <p className="mq-page-sub">كل زياراتك السابقة</p>

      <div className="mq-grid">
        <HistoryTable appointments={appointments} doctors={doctors} />

        <div>
          {message && (
            <div className="mq-card mq-center mq-bold" style={{ color: 'var(--main)' }}>
              {message}
            </div>
          )}
          {lastDone && !message && (
            <ReviewForm onSubmit={handleReview} submitting={submitting} />
          )}
        </div>
      </div>
    </div>
  )
}

export default AppointmentHistory