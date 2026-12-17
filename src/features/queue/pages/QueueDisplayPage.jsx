import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight, Maximize2, Minimize2, Volume2, VolumeX } from "lucide-react";
import {
  formatQueueNum,
  getReceptionQueue,
  subscribeClinicStore,
} from "../../../services/clinicStore";
import "../display.css";

function playChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    [523.25, 659.25].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + i * 0.14);
      gain.gain.setValueAtTime(0.08, now + i * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.14 + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.14);
      osc.stop(now + i * 0.14 + 0.36);
    });
  } catch {
    // ignore audio errors
  }
}

export default function QueueDisplayPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const docParam = searchParams.get("doctorId");
  const targetId = docParam ? Number(docParam) : undefined;

  const [, setStoreTick] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    return subscribeClinicStore(() => setStoreTick((t) => t + 1));
  }, []);

  const { doctor, queue, doctors } = getReceptionQueue(targetId);
  const prevNumberRef = useRef(queue.currentNumber);

  useEffect(() => {
    const current = queue.currentNumber;
    if (current !== prevNumberRef.current) {
      prevNumberRef.current = current;
      if (soundEnabled && current !== null && current !== undefined) {
        playChime();
      }
    }
  }, [queue.currentNumber, soundEnabled]);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  const nextThree = queue.waitingPatients
    .filter((p) => p.status === "waiting" || p.status === "notified")
    .slice(0, 3);

  const slots = [0, 1, 2].map((idx) => nextThree[idx]?.queueNumber ?? null);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // ignore fullscreen denial
    }
  };

  return (
    <main className="qdisp-page" dir="rtl">
      <div className="qdisp-inner">
        <header className="qdisp-header">
          <div className="qdisp-clinic">
            {queue.clinicName || doctor?.clinicName || "عيادة النور التخصصية"}
          </div>
          <div className="qdisp-doctor">
            {doctor ? `${doctor.specialty} · د. ${doctor.name}` : "العيادة"}
          </div>
        </header>

        <section
          key={queue.currentNumber ?? "empty"}
          className="qdisp-hero qdisp-hero--flash"
          aria-live="polite"
        >
          <p className="qdisp-hero__label">الدور الآن</p>
          <div className="qdisp-hero__number">
            {formatQueueNum(queue.currentNumber)}
          </div>
        </section>

        <section className="qdisp-next-grid" aria-label="الأرقام التالية">
          {slots.map((num, idx) => (
            <div className="qdisp-next-card" key={idx}>
              <p className="qdisp-next-card__label">التالي</p>
              <div
                className={`qdisp-next-card__number ${
                  num === null ? "qdisp-next-card__number--empty" : ""
                }`}
              >
                {num === null ? "--" : formatQueueNum(num)}
              </div>
            </div>
          ))}
        </section>
      </div>

      <div className="qdisp-controls">
        <div className="qdisp-controls__group">
          <span className="qdisp-live-dot" aria-hidden="true" />
          <span style={{ fontSize: 12, color: "#94a3b8" }}>
            تحديث لحظي تلقائي
          </span>
          <select
            className="qdisp-ctrl-select"
            aria-label="تغيير العيادة المعروضة"
            value={doctor?.id || ""}
            onChange={(e) => setSearchParams({ doctorId: e.target.value })}
          >
            {doctors.map((d) => (
              <option key={d.id} value={d.id}>
                {d.specialty} · د. {d.name}
              </option>
            ))}
          </select>
        </div>

        <div className="qdisp-controls__group">
          <button
            type="button"
            className="qdisp-ctrl-btn"
            onClick={() => setSoundEnabled((s) => !s)}
          >
            {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
            {soundEnabled ? "الصوت مفعّل" : "تفعيل الصوت"}
          </button>

          <button
            type="button"
            className="qdisp-ctrl-btn"
            onClick={toggleFullscreen}
          >
            {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
            {isFullscreen ? "إنهاء ملء الشاشة" : "ملء الشاشة"}
          </button>

          <Link to="/reception" className="qdisp-ctrl-btn">
            <ArrowRight size={15} />
            لوحة السكرتارية
          </Link>
        </div>
      </div>
    </main>
  );
}
