import { Link, NavLink } from "react-router-dom";

function Navbar() {
  return (
    <nav className="navbar">
      <div className="container nav-content">
        <Link to="/" className="logo"><span>+</span> MediQueue</Link>
        <div className="nav-links">
          <NavLink to="/">الرئيسية</NavLink>
          <NavLink to="/doctors">الأطباء</NavLink>
          <NavLink to="/my-booking">حجزي الحالي</NavLink>
          <NavLink to="/history">سجل المواعيد</NavLink>
        </div>
        <div className="nav-buttons">
          <Link to="/login" className="btn btn-outline">دخول</Link>
          <Link to="/register" className="btn">حساب جديد</Link>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;