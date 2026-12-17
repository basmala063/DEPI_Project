import { Link, NavLink, useNavigate } from "react-router-dom";
import { ROLE_HOME, useAuth } from "./context/AuthContext.jsx";

function Navbar() {
  const { isAuthenticated, user, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <nav className="navbar">
      <div className="container nav-content">
        <Link to="/" className="logo"><span>+</span> MediQueue</Link>
        <div className="nav-links">
          <NavLink to="/">الرئيسية</NavLink>
          <NavLink to="/doctors">الأطباء</NavLink>
          <NavLink to="/my-booking">حجزي الحالي</NavLink>
          <NavLink to="/history">سجل المواعيد</NavLink>
          {(role === "receptionist" || role === "doctor" || role === "admin") && (
            <NavLink to="/reception">السكرتارية</NavLink>
          )}
          {role === "admin" && <NavLink to="/admin">الإدارة</NavLink>}
          <NavLink to="/queue-display">شاشة الدور</NavLink>
        </div>
        <div className="nav-buttons">
          {isAuthenticated ? (
            <>
              <Link to={ROLE_HOME[role] || "/"} className="btn btn-outline">
                {user?.fullName || "حسابي"}
              </Link>
              <button type="button" onClick={handleLogout} className="btn">
                خروج
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-outline">دخول</Link>
              <Link to="/register" className="btn">حساب جديد</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
