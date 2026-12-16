function NotificationToggle({ enabled, onChange, threshold = 3 }) {
  return (
    <div className="mq-card mq-row-between">
      <div>
        <div className="mq-bold">تنبيهي</div>
        <div className="mq-muted mq-small">لما يفضل {threshold} مرضى</div>
      </div>

      <button
        type="button"
        className={`mq-btn mq-btn--sm ${enabled ? '' : 'mq-btn--outline'}`}
        aria-pressed={enabled}
        onClick={() => onChange(!enabled)}
      >
        {enabled ? 'مفعّل' : 'متوقف'}
      </button>
    </div>
  )
}

export default NotificationToggle