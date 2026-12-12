
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Heart,
  Eye,
  Bone,
  User,
  Plus,
  Calendar,
  Stethoscope,
  Activity,
  Brain,
  Smile,
  Ear,
  Salad,
  Wind,
  Search,
  Clock,
  ShieldCheck,
  CalendarCheck,
} from "lucide-react";

import { specialties } from "./doctors.js";
import "./home.css";

// أيقونة مناسبة لكل تخصص
const icons = {
  قلب: Heart,
  عيون: Eye,
  عظام: Bone,
  باطنة: User,
  أطفال: Plus,
  نساء: Calendar,
  جلدية: ShieldCheck,
  "أنف وأذن وحنجرة": Ear,
  أسنان: Smile,
  "مخ وأعصاب": Brain,
  نفسية: Activity,
  "مسالك بولية": Stethoscope,
  تغذية: Salad,
  "صدر وحساسية": Wind,
};

// خطوات استخدام الموقع
const steps = [
  {
    icon: Search,
    title: "اكتشف",
    text: "اختار التخصص والطبيب المناسب لاحتياجاتك.",
  },
  {
    icon: CalendarCheck,
    title: "احجز",
    text: "حدد الموعد المناسب ليك وأكد الحجز بسهولة.",
  },
  {
    icon: Clock,
    title: "تابع",
    text: "راقب رقم دورك وعدد المرضى قبلك لحظة بلحظة.",
  },
];

function Home() {
  const [specialty, setSpecialty] = useState("");
  const [name, setName] = useState("");
  const navigate = useNavigate();

  function handleSearch(e) {
    e.preventDefault();

    const params = new URLSearchParams();

    if (specialty) params.set("specialty", specialty);
    if (name.trim()) params.set("name", name.trim());

    navigate(`/doctors?${params.toString()}`);
  }

  return (
    <main>
      {/* Hero Section */}
      <section className="hero">
        <div className="container hero-content">
          <div className="hero-text">
            <span className="hero-label">
              <Heart size={16} />
              صحتك تهمنا
            </span>

            <h1>
              رعايتك الصحية
              <br />
              <span>تبدأ من هنا</span>
            </h1>

            <p>
              احجز مع أفضل الأطباء وتابع دورك لحظة بلحظة.
              وفر وقتك واستمتع بتجربة حجز سهلة وسريعة.
            </p>

            <form className="search-box" onSubmit={handleSearch}>
              <select
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
              >
                <option value="">اختار التخصص...</option>

                {specialties.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>

              <input
                type="text"
                placeholder="اسم الدكتور (اختياري)"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />

              <button type="submit" className="btn">
                <Search size={18} />
                ابحث
              </button>
            </form>

            <div className="hero-note">
              <ShieldCheck size={17} />
              احجز موعدك بسهولة ومن غير انتظار طويل
            </div>
          </div>

          <div className="queue-card">
            <div className="queue-icon">
              <CalendarCheck size={25} />
            </div>

            <span>مثال توضيحي للدور</span>
            <strong>12</strong>
            <p>قدامك 3 مرضى</p>

            <div className="queue-time">
              <Clock size={16} />
              حوالي 25 دقيقة
            </div>
          </div>
        </div>
      </section>

      {/* Specialties Section */}
      <section className="container section">
        <div className="section-heading">
          <div>
            <span className="section-label">الخدمات الطبية</span>
            <h2>اختار التخصص المناسب ليك</h2>
            <p>مجموعة متنوعة من التخصصات الطبية لتلبية احتياجاتك.</p>
          </div>

          <Link to="/doctors" className="view-all">
            كل الأطباء ←
          </Link>
        </div>

        <div className="specialties">
          {specialties.map((item) => {
            const Icon = icons[item] || Stethoscope;

            return (
              <Link
                key={item}
                to={`/doctors?specialty=${encodeURIComponent(item)}`}
                className="specialty-card"
              >
                <span>
                  <Icon size={23} />
                </span>

                <strong>{item}</strong>
              </Link>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section className="container section">
        <div className="section-heading centered">
          <div>
            <span className="section-label">HOW IT WORKS</span>
            <h2>رحلتك العلاجية في 3 خطوات</h2>
            <p>
              من اختيار الطبيب لحد متابعة دورك، كل حاجة أسهل مع MediQueue.
            </p>
          </div>
        </div>

        <div className="steps">
          {steps.map((step, index) => {
            const Icon = step.icon;

            return (
              <div className="step-card" key={step.title}>
                <span className="step-number">
                  {String(index + 1).padStart(2, "0")}
                </span>

                <div className="step-icon">
                  <Icon size={26} />
                </div>

                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Call To Action */}
      <section className="container section">
        <div className="cta-section">
          <div>
            <h2>جاهز تحجز موعدك؟</h2>
            <p>اختار طبيبك وابدأ رحلتك مع MediQueue.</p>
          </div>

          <Link to="/doctors" className="btn cta-btn">
            احجز موعدك الآن
          </Link>
        </div>
      </section>
    </main>
  );
}

export default Home;
