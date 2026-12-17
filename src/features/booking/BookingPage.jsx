import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { getReceptionQueue } from "../../services/clinicStore";
import { bookAppointment } from "../../services/queueService";

const SLOTS = ["16:00", "16:20", "16:40", "17:00", "17:20", "17:40", "18:00", "18:20"];

export default function BookingPage() {
  const { doctorId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { doctor, queue } = getReceptionQueue(Number(doctorId));
  const [time, setTime] = useState("");
  const [error, setError] = useState("");
  const taken = queue.waitingPatients.map((p) => p.time);

  async function confirm() {
    try {
      await bookAppointment(user, doctor.id, time);
      navigate("/my-booking");
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <main className="container" style={{ padding: "40px 0", maxWidth: 560 }}>
      <h1>حجز موعد</h1>
      <p>{doctor.name} · {doctor.specialty} · النهارده</p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, margin: "20px 0" }}>
        {SLOTS.map((s) => (
          <button key={s} type="button" className={time === s ? "btn" : "btn btn-outline"}
            disabled={taken.includes(s)} style={taken.includes(s) ? { opacity: 0.4 } : undefined}
            onClick={() => setTime(s)}>{s}</button>
        ))}
      </div>
      {error && <p role="alert" style={{ color: "#b91c1c" }}>{error}</p>}
      <button type="button" className="btn" disabled={!time} onClick={confirm}>تأكيد الحجز</button>
    </main>
  );
}
