import StatusBadge from './StatusBadge'

function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString('ar-EG', {
    day: 'numeric',
    month: 'long',
  })
}

function HistoryTable({ appointments = [], doctors = [] }) {
  if (appointments.length === 0) {
    return (
      <div className="mq-card mq-center mq-muted mq-empty">
        مفيش زيارات سابقة لحد دلوقتي
      </div>
    )
  }

  const findDoctor = (id) => doctors.find((d) => d.id === id)

  return (
    <div className="mq-card mq-table-card">
      <div className="mq-table-scroll">
        <table className="mq-table">
          <thead>
            <tr>
              <th>الدكتور</th>
              <th>التخصص</th>
              <th>التاريخ</th>
              <th>الحالة</th>
            </tr>
          </thead>
          <tbody>
            {appointments.map((apt) => {
              const doctor = findDoctor(apt.doctorId)
              return (
                <tr key={apt.id}>
                  <td>{doctor ? doctor.name : 'غير معروف'}</td>
                  <td>{doctor ? doctor.specialty : '-'}</td>
                  <td>{formatDate(apt.date)}</td>
                  <td><StatusBadge status={apt.status} /></td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default HistoryTable