import { Bell, UserCircle } from "lucide-react";

import { useAuth } from "../../context/AuthContext";

const Header = () => {
  const { teacher } = useAuth();

  return (
    <header className="dashboard-header">
      <div className="header-title">
        <h1>Dashboard</h1>

        <p>Manage your attendance system</p>
      </div>

      <div className="header-actions">

        <div className="teacher-profile">
          <div className="teacher-avatar">
            {teacher?.name?.charAt(0)?.toUpperCase() || "T"}
          </div>

          <div className="teacher-info">
            <strong>{teacher?.name || "Teacher"}</strong>

            <span>Teacher</span>
          </div>

          <UserCircle size={18} className="teacher-profile-icon" />
        </div>
      </div>
    </header>
  );
};

export default Header;
