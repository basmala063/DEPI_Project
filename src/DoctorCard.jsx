import { Link } from "react-router-dom";

function DoctorCard({ doctor }) {
  return (
    <div className="doctor-card">
      <div className="doctor-info">
        <div className="avatar">د.{doctor.name.charAt(0)}</div>
        <div>
          <h3>د. {doctor.name}</h3>
          <p>{doctor.specialty} · ★ {doctor.rating}</p>
        </div>
      </div>
      <p className="next-time">أقرب موعد: {doctor.nextAppointment}</p>
      <Link to={`/booking/${doctor.id}`} className="btn">احجز موعد</Link>
    </div>
  );
}

export default DoctorCard;