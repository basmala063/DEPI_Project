import { getProgressPercent } from '../utils/queueHelpers'

function QueueProgress({ myNumber, currentNumber }) {
  const percent = getProgressPercent(myNumber, currentNumber)

  return (
    <div className="mq-card">
      <div className="mq-row-between mq-mb">
        <span>التقدم</span>
        <span className="mq-muted">{currentNumber} من {myNumber}</span>
      </div>
      <div
        className="mq-progress"
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div style={{ width: `${percent}%` }} />
      </div>
    </div>
  )
}

export default QueueProgress