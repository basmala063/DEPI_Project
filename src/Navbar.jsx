import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Menu, X } from "lucide-react";

function Navbar() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <nav className="navbar">
      <div className="container nav-content">
        <Link to="/" className="logo" onClick={close}><span>+</span> MediQueue</Link>

        <button
          type="button"
          className={`nav-toggle ${open ? "open" : ""}`}
          aria-label="القائمة"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X size={26} /> : <Menu size={26} />}
        </button>

        <div className={`nav-menu ${open ? "open" : ""}`}>
          <div className="nav-links">
            <NavLink to="/" onClick={close}>الرئيسية</NavLink>
            <NavLink to="/doctors" onClick={close}>الأطباء</NavLink>
            <NavLink to="/my-booking" onClick={close}>حجزي الحالي</NavLink>
            <NavLink to="/history" onClick={close}>سجل المواعيد</NavLink>
          </div>
          <div className="nav-buttons">
            <Link to="/login" className="btn btn-outline" onClick={close}>دخول</Link>
            <Link to="/register" className="btn" onClick={close}>حساب جديد</Link>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;