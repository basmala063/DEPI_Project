import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bell } from 'lucide-react'
import QueueStatCard from '../components/QueueStatCard'
import QueueProgress from '../components/QueueProgress'
import QueueList from '../components/QueueList'
import NotificationToggle from '../components/NotificationToggle'
import {
  getCurrentAppointment,
  getQueueStatus,
  getDoctorById,
  cancelAppointment,
} from '../../../services/queueService'
import {
  getPatientsAhead,
  formatNumber,
  isTurnNear,
  formatTime,
  getDayLabel,
} from '../utils/queueHelpers'
import '../patient.css'

// مؤقتاً، لحد ما Member 2 يجهز AuthContext
const TEMP_PATIENT_ID = 'user-001'
const NOTIFY_THRESHOLD = 3

function CurrentBooking() {
  const [appointment, setAppointment] = useState(null)
  const [queue, setQueue] = useState(null)
  const [doctor, setDoctor] = useState(null)
  const [loading, setLoading] = useState(true)
  const [notify, setNotify] = useState(true)
  const [cancelling, setCancelling] = useState(false)

  useEffect(() => {
    async function load() {
      const apt = await getCurrentAppointment(TEMP_PATIENT_ID)
      if (apt) {
        const [q, doc] = await Promise.all([
          getQueueStatus(apt.doctorId),
          getDoctorById(apt.doctorId),
        ])
        setAppointment(apt)
        setQueue(q)
        setDoctor(doc)
      }
      setLoading(false)
    }
    load()
  }, [])

  const handleCancel = async () => {
    if (!window.confirm('متأكدة إنك عايزة تلغي الحجز؟')) return
    setCancelling(true)
    await cancelAppointment(appointment.id)
    setAppointment(null)
    setQueue(null)
    setCancelling(false)
  }

  if (loading) {
    return (
      <div className="container mq-page mq-center">
        <div className="mq-spinner" role="status" />
        <div className="mq-muted">جاري التحميل...</div>
      </div>
    )
  }

  if (!appointment || !queue) {
    return (
      <div className="container mq-page mq-center">
        <h2 className="mq-mb">مفيش حجز حالي</h2>
        <p className="mq-muted mq-mb">احجز كشفك وتابع دورك لحظة بلحظة.</p>
        <Link to="/doctors" className="mq-btn">احجز الآن</Link>
      </div>
    )
  }

  const myNumber = appointment.queueNumber
  const currentNumber = queue.currentNumber
  const ahead = getPatientsAhead(myNumber, currentNumber)
  const near = isTurnNear(myNumber, currentNumber, NOTIFY_THRESHOLD)

  return (
    <div className="container mq-page">
      <h1 className="mq-page-title">حجزي الحالي</h1>
      <p className="mq-page-sub">
        {doctor?.specialty} · {doctor?.name} · {getDayLabel(appointment.date)} {formatTime(appointment.time)}
      </p>

      <div className="mq-grid">
        {/* العمود الرئيسي */}
        <div className="mq-stack">
          {near && (
            <div className="mq-alert">
              <Bell size={18} />
              <span>دورك قرّب: فاضل {ahead} مرضى قدامك</span>
            </div>
          )}

          <QueueStatCard label="رقمك" value={myNumber} hero />

          <div className="mq-stats">
            <QueueStatCard label="الجاري الآن" value={formatNumber(currentNumber)} />
            <QueueStatCard label="قدامك" value={ahead} />
            <QueueStatCard label="الوقت التقريبي" value={queue.estimatedWaitMinutes} unit="د" />
          </div>

          <QueueProgress myNumber={myNumber} currentNumber={currentNumber} />
        </div>

        {/* العمود الجانبي */}
        <div className="mq-stack">
          <QueueList patients={queue.waitingPatients} myNumber={myNumber} />
          <NotificationToggle
            enabled={notify}
            onChange={setNotify}
            threshold={NOTIFY_THRESHOLD}
          />
          <button
            type="button"
            className="mq-btn mq-btn--danger"
            onClick={handleCancel}
            disabled={cancelling}
          >
            {cancelling ? 'جاري الإلغاء...' : 'إلغاء الحجز'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default CurrentBooking