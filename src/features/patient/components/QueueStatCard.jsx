function QueueStatCard({ label, value, unit, hero = false }) {
  return (
    <div className="mq-card mq-center">
      <div className="mq-muted">{label}</div>
      <div className={`mq-stat-value ${hero ? 'mq-stat-value--hero' : ''}`}>
        {value}
        {unit && <span className="mq-unit">{unit}</span>}
      </div>
    </div>
  )
}

export default QueueStatCard