import { NavLink } from "react-router-dom";

import {
  LayoutDashboard,
  Users,
  ScanFace,
  History,
  FileText,
  LogOut,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";

const Sidebar = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = () => {
    const res = logout();
    if (res) {
      navigate("/login");
    }
  };

  return (
    <aside className="sidebar">
      {/* ------------------------------------------------ */}
      {/* Logo */}
      {/* ------------------------------------------------ */}

      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">FA</div>

        <div>
          <h2>FaceAttend</h2>

          <span>Teacher Portal</span>
        </div>
      </div>

      {/* ------------------------------------------------ */}
      {/* Navigation */}
      {/* ------------------------------------------------ */}

      <nav className="sidebar-navigation">
        <NavLink
          to="/dashboard"
          className={({ isActive }) =>
            `sidebar-link ${isActive ? "sidebar-link-active" : ""}`
          }
        >
          <LayoutDashboard size={19} />

          <span>Dashboard</span>
        </NavLink>

        <NavLink
          to="/students"
          className={({ isActive }) =>
            `sidebar-link ${isActive ? "sidebar-link-active" : ""}`
          }
        >
          <Users size={19} />

          <span>Students</span>
        </NavLink>

        <NavLink
          to="/attendance"
          className={({ isActive }) =>
            `sidebar-link ${isActive ? "sidebar-link-active" : ""}`
          }
        >
          <ScanFace size={19} />

          <span>Attendance</span>
        </NavLink>

        <NavLink
          to="/sessions"
          className={({ isActive }) =>
            `sidebar-link ${isActive ? "sidebar-link-active" : ""}`
          }
        >
          <History size={19} />

          <span>Session History</span>
        </NavLink>

        <NavLink
          to="/reports"
          className={({ isActive }) =>
            `sidebar-link ${isActive ? "sidebar-link-active" : ""}`
          }
        >
          <FileText size={19} />

          <span>Reports</span>
        </NavLink>
      </nav>

      {/* ------------------------------------------------ */}
      {/* Logout */}
      {/* ------------------------------------------------ */}

      <div className="sidebar-bottom">
        <button className="sidebar-logout" onClick={handleLogout}>
          <LogOut size={19} />

          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
