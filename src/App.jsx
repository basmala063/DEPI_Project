import { Link, Route, Routes, useLocation } from "react-router-dom";
import Navbar from "./Navbar.jsx";
import Footer from "./Footer.jsx";
import Home from "./Home.jsx";
import Doctors from "./Doctors.jsx";
import AuthPage from "./features/auth/AuthPage.jsx";
import ForgotPasswordPage from "./features/auth/ForgotPasswordPage.jsx";
import ProtectedRoute from "./features/auth/ProtectedRoute.jsx";
import ReceptionDashboard from "./features/queue/pages/ReceptionDashboard.jsx";
import QueueDisplayPage from "./features/queue/pages/QueueDisplayPage.jsx";
import AdminDashboard from "./features/admin/pages/AdminDashboard.jsx";
import CurrentBooking from "./features/patient/pages/CurrentBooking.jsx";
import AppointmentHistory from "./features/patient/pages/AppointmentHistory.jsx";
import BookingPage from "./features/booking/BookingPage.jsx";

const STANDALONE_PATHS = [
  "/login",
  "/register",
  "/forgot-password",
  "/reception",
  "/queue-display",
  "/admin",
];

function FallbackPage() {
  return (
    <main className="container" style={{ padding: "70px 0", textAlign: "center" }}>
      <h1 style={{ marginBottom: 12 }}>الصفحة غير متوفرة حالياً</h1>
      <p style={{ color: "var(--gray)", marginBottom: 24 }}>
        تأكد من الرابط أو ارجع للصفحة الرئيسية للمتابعة.
      </p>
      <Link to="/" className="btn">
        العودة للرئيسية
      </Link>
    </main>
  );
}

function App() {
  const { pathname } = useLocation();
  const hideChrome = STANDALONE_PATHS.some((p) => pathname.startsWith(p));

  return (
    <>
      {!hideChrome && <Navbar />}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/doctors" element={<Doctors />} />

        {/* مسارات تسجيل الدخول والحساب (Member 2) */}
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/register" element={<AuthPage mode="register" />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />

        {/* مسارات السكرتارية وشاشة الدور والإدارة (Member 5) */}
        <Route
          path="/reception"
          element={
            <ProtectedRoute roles={["receptionist", "doctor", "admin"]}>
              <ReceptionDashboard />
            </ProtectedRoute>
          }
        />
        <Route path="/queue-display" element={<QueueDisplayPage />} />
        <Route
          path="/admin"
          element={
            <ProtectedRoute roles={["admin"]}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route path="/my-booking" element={<ProtectedRoute roles={["patient"]}><CurrentBooking /></ProtectedRoute>} />
        <Route path="/history" element={<ProtectedRoute roles={["patient"]}><AppointmentHistory /></ProtectedRoute>} />

        <Route path="/booking/:doctorId" element={<ProtectedRoute roles={["patient"]}><BookingPage /></ProtectedRoute>} />
        <Route path="*" element={<FallbackPage />} />
      </Routes>
      {!hideChrome && <Footer />}
    </>
  );
}

export default App;
