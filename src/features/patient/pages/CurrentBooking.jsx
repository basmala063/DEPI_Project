import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bell } from 'lucide-react'
import QueueStatCard from '../components/QueueStatCard'
import QueueProgress from '../components/QueueProgress'
import QueueList from '../components/QueueList'
import NotificationToggle from '../components/NotificationToggle'
import QueueToast from '../components/QueueToast'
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
  getNearMessage,
} from '../utils/queueHelpers'
import '../patient.css'
import { useAuth } from '../../../context/AuthContext'

const NOTIFY_THRESHOLD = 3
const POLL_MS = 10000 // تحديث الطابور كل 10 ثواني

function CurrentBooking() {
  const { user } = useAuth()
  const [appointment, setAppointment] = useState(null)
  const [queue, setQueue] = useState(null)
  const [doctor, setDoctor] = useState(null)
  const [loading, setLoading] = useState(true)
  const [notify, setNotify] = useState(true)
  const [cancelling, setCancelling] = useState(false)
  const [toast, setToast] = useState('')

  // نحتفظ بآخر قيمة "قدامك" وحالة المفتاح من غير ما نعيد تشغيل الـ polling
  const aheadRef = useRef(null)
  const notifyRef = useRef(true)

  const closeToast = useCallback(() => setToast(''), [])

  const handleNotifyChange = (value) => {
    setNotify(value)
    notifyRef.current = value
  }

  // تحميل أول مرة
  useEffect(() => {
    async function load() {
      const apt = await getCurrentAppointment(user.id)
      if (apt) {
        const [q, doc] = await Promise.all([
          getQueueStatus(apt.doctorId),
          getDoctorById(apt.doctorId),
        ])
        if (q) aheadRef.current = getPatientsAhead(apt.queueNumber, q.currentNumber)
        setAppointment(apt)
        setQueue(q)
        setDoctor(doc)
      }
      setLoading(false)
    }
    load()
  }, [user.id])

  // تحديث الطابور كل فترة + التنبيه
  useEffect(() => {
    if (!appointment) return

    const timer = setInterval(async () => {
      const q = await getQueueStatus(appointment.doctorId)
      if (!q) return

      const newAhead = getPatientsAhead(appointment.queueNumber, q.currentNumber)
      const prevAhead = aheadRef.current

      if (
        notifyRef.current &&
        prevAhead !== null &&
        newAhead < prevAhead &&
        newAhead <= NOTIFY_THRESHOLD
      ) {
        setToast(getNearMessage(newAhead))
      }

      aheadRef.current = newAhead
      setQueue(q)
    }, POLL_MS)

    return () => clearInterval(timer)
  }, [appointment])

  const handleCancel = async () => {
    if (!window.confirm('متأكدة إنك عايزة تلغي الحجز؟')) return
    setCancelling(true)
    await cancelAppointment(appointment.id)
    setAppointment(null)
    setQueue(null)
    setToast('')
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
              <span>{getNearMessage(ahead)}</span>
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
            onChange={handleNotifyChange}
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

      <QueueToast message={toast} onClose={closeToast} />
    </div>
  )
}

export default CurrentBooking