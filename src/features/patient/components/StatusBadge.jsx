const STATUS_MAP = {
  'in-progress': { text: 'جاري الكشف', tone: 'info' },
  waiting: { text: 'في الانتظار', tone: 'neutral' },
  notified: { text: 'تم التنبيه', tone: 'warn' },
  confirmed: { text: 'مؤكد', tone: 'primary' },
  done: { text: 'تم الكشف', tone: 'success' },
  cancelled: { text: 'ملغي', tone: 'danger' },
  skipped: { text: 'تم التخطي', tone: 'neutral' },
}

function StatusBadge({ status, label, tone }) {
  const info = STATUS_MAP[status] || { text: status, tone: 'neutral' }

  return (
    <span className={`mq-badge mq-badge--${tone || info.tone}`}>
      {label || info.text}
    </span>
  )
}

export default StatusBadge