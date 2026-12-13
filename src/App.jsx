import { Routes, Route } from "react-router-dom";
import Navbar from "./Navbar.jsx";
import Footer from "./Footer.jsx";
import Home from "./Home.jsx";
import Doctors from "./Doctors.jsx";
import CurrentBooking from "./features/patient/pages/CurrentBooking.jsx";
import AppointmentHistory from "./features/patient/pages/AppointmentHistory.jsx";

function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/doctors" element={<Doctors />} />
        <Route path="/my-booking" element={<CurrentBooking />} />
<Route path="/history" element={<AppointmentHistory />} />
      </Routes>
      <Footer />
    </>
  );
}

export default App;