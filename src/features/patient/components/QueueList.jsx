import StatusBadge from './StatusBadge'
import { formatNumber } from '../utils/queueHelpers'

function QueueList({ patients = [], myNumber }) {
  return (
    <div className="mq-card">
      <h2 className="mq-card-title">قائمة الانتظار</h2>

      {patients.length === 0 ? (
        <div className="mq-center mq-muted mq-empty">قائمة الانتظار فاضية حالياً</div>
      ) : (
        patients.map((p) => {
          const isMe = p.queueNumber === myNumber
          const current = p.status === 'in-progress'

          const label = isMe ? 'أنت' : current ? 'جاري' : 'منتظر'
          const tone = isMe ? 'primary' : current ? 'info' : 'neutral'

          return (
            <div className="mq-queue-row" key={p.queueNumber}>
              <div className="mq-queue-who">
                <span className="mq-queue-num">{formatNumber(p.queueNumber)}</span>
                <span>مريض</span>
              </div>
              <StatusBadge status={p.status} label={label} tone={tone} />
            </div>
          )
        })
      )}
    </div>
  )
}

export default QueueList