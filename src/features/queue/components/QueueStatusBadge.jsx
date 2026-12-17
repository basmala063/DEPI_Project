const STATUS_MAP = {
  "in-progress": { label: "جاري الكشف", className: "mq-badge--progress" },
  waiting: { label: "في الانتظار", className: "mq-badge--waiting" },
  notified: { label: "تم التنبيه", className: "mq-badge--notified" },
  done: { label: "تم الكشف", className: "mq-badge--done" },
  skipped: { label: "تم التخطي", className: "mq-badge--skipped" },
  cancelled: { label: "ملغي", className: "mq-badge--cancelled" },
  confirmed: { label: "مؤكد", className: "mq-badge--waiting" },
};

export default function QueueStatusBadge({ status }) {
  const info = STATUS_MAP[status] || { label: status, className: "mq-badge--waiting" };
  return <span className={`mq-badge ${info.className}`}>{info.label}</span>;
}
