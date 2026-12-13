import { useEffect } from 'react'
import { Bell, X } from 'lucide-react'

function QueueToast({ message, onClose, duration = 6000 }) {
  useEffect(() => {
    if (!message) return
    const timer = setTimeout(onClose, duration)
    return () => clearTimeout(timer)
  }, [message, onClose, duration])

  if (!message) return null

  return (
    <div className="mq-toast" role="status" aria-live="polite">
      <Bell size={20} />
      <span>{message}</span>
      <button type="button" className="mq-toast-close" onClick={onClose} aria-label="إغلاق">
        <X size={18} />
      </button>
    </div>
  )
}

export default QueueToast