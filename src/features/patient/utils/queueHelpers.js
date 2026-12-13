export function getPatientsAhead(myNumber, currentNumber) {
  const ahead = myNumber - currentNumber
  return ahead > 0 ? ahead : 0
}

export function getProgressPercent(myNumber, currentNumber) {
  if (myNumber <= 0) return 0
  const percent = (currentNumber / myNumber) * 100
  return Math.min(Math.round(percent), 100)
}

export function formatNumber(n) {
  return String(n).padStart(2, '0')
}

export function isTurnNear(myNumber, currentNumber, threshold = 3) {
  const ahead = getPatientsAhead(myNumber, currentNumber)
  return ahead <= threshold
}

export function formatTime(time) {
  const [h, m] = time.split(':').map(Number)
  const period = h >= 12 ? 'م' : 'ص'
  const h12 = h % 12 || 12
  return `${h12}:${String(m).padStart(2, '0')} ${period}`
}

export function getDayLabel(dateString) {
  const today = new Date()
  const tomorrow = new Date()
  tomorrow.setDate(today.getDate() + 1)

  if (dateString === today.toLocaleDateString('en-CA')) return 'اليوم'
  if (dateString === tomorrow.toLocaleDateString('en-CA')) return 'غداً'
  return new Date(dateString).toLocaleDateString('ar-EG', {
    day: 'numeric',
    month: 'long',
  })
}

export function getNearMessage(ahead) {
  if (ahead <= 0) return 'دورك دلوقتي! اتفضل ادخل للدكتور'
  if (ahead === 1) return 'دورك قرّب: فاضل مريض واحد قدامك'
  if (ahead === 2) return 'دورك قرّب: فاضل مريضين قدامك'
  return `دورك قرّب: فاضل ${ahead} مرضى قدامك`
}