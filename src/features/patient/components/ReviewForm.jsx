import { useState } from 'react'
import { Star } from 'lucide-react'

function ReviewForm({ onSubmit, submitting = false }) {
  const [rating, setRating] = useState(0)
  const [hover, setHover] = useState(0)
  const [comment, setComment] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = () => {
    if (rating === 0) {
      setError('من فضلك اختاري عدد النجوم')
      return
    }
    setError('')
    onSubmit({ rating, comment: comment.trim() })
    setRating(0)
    setHover(0)
    setComment('')
  }

  return (
    <div className="mq-card mq-review-card">
      <h2 className="mq-card-title">قيّم زيارتك الأخيرة</h2>

      <div className="mq-stars" role="radiogroup" aria-label="التقييم">
        {[1, 2, 3, 4, 5].map((n) => {
          const active = n <= (hover || rating)
          return (
            <button
              key={n}
              type="button"
              className="mq-star-btn"
              onClick={() => setRating(n)}
              onMouseEnter={() => setHover(n)}
              onMouseLeave={() => setHover(0)}
              aria-label={`${n} من 5`}
            >
              <Star size={34} color="#b45309" fill={active ? '#b45309' : 'none'} />
            </button>
          )
        })}
      </div>

      <textarea
        className="mq-textarea"
        rows={3}
        placeholder="اكتب تعليقك (اختياري)"
        aria-label="تعليقك"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
      />

      {error && <div className="mq-error">{error}</div>}

      <button
        type="button"
        className="mq-btn mq-btn--block"
        onClick={handleSubmit}
        disabled={submitting}
      >
        {submitting ? 'جاري الإرسال...' : 'إرسال التقييم'}
      </button>
    </div>
  )
}

export default ReviewForm