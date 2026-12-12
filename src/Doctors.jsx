import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import doctors, { specialties } from "./doctors.js";
import DoctorCard from "./DoctorCard.jsx";
import "./doctors.css";

function Doctors() {
  const [searchParams] = useSearchParams();
  const searchedSpecialty = searchParams.get("specialty");
  const name = searchParams.get("name") || "";

  const [selected, setSelected] = useState(searchedSpecialty ? [searchedSpecialty] : []);
  const [todayOnly, setTodayOnly] = useState(false);
  const [topRated, setTopRated] = useState(false);

  function toggleSpecialty(item) {
    if (selected.includes(item)) {
      setSelected(selected.filter((s) => s !== item));
    } else {
      setSelected([...selected, item]);
    }
  }

  const filtered = doctors.filter((doctor) => {
    if (selected.length > 0 && !selected.includes(doctor.specialty)) return false;
    if (todayOnly && !doctor.availableToday) return false;
    if (topRated && doctor.rating < 4.5) return false;
    return doctor.name.includes(name.trim());
  });

  return (
    <main className="container doctors-page">
      <h1>الأطباء</h1>
      <p className="count">{filtered.length} أطباء متاحين</p>

      <div className="doctors-layout">
        <aside className="filters">
          <h3>التخصص</h3>
          {specialties.map((item) => (
            <label key={item}>
              <input type="checkbox" checked={selected.includes(item)} onChange={() => toggleSpecialty(item)} />
              {item}
            </label>
          ))}

          <h3>التوفر</h3>
          <label>
            <input type="checkbox" checked={todayOnly} onChange={() => setTodayOnly(!todayOnly)} />
            متاح اليوم
          </label>
          <label>
            <input type="checkbox" checked={topRated} onChange={() => setTopRated(!topRated)} />
            تقييم 4.5 فأعلى
          </label>
        </aside>

        {filtered.length === 0 ? (
          <p>مفيش دكاترة بالاختيارات دي، جرب تغير الفلتر.</p>
        ) : (
          <div className="doctors-list">
            {filtered.map((doctor) => (
              <DoctorCard key={doctor.id} doctor={doctor} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

export default Doctors;