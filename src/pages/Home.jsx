import { useNavigate } from "react-router-dom";
import { ArrowRight, LogIn, LogOut, UserPlus } from "lucide-react";

import { useAuth } from "../context/AuthContext";

function Home() {
  const navigate = useNavigate();

  const {
    teacher,
    loading,
    isAuthenticated,
    logout,
  } = useAuth();

  // --------------------------------------------------------
  // Logout
  // --------------------------------------------------------

  const handleLogout = () => {
    logout();

    navigate("/");
  };

  // --------------------------------------------------------
  // Authentication Loading
  // --------------------------------------------------------

  if (loading) {
    return (
      <div className="home-page">
        <header className="home-header">
          <div className="home-logo">
            <span>ClassFace</span>
          </div>
        </header>

        <main className="home-loading">
          <div className="dashboard-spinner" />

          <p>Checking authentication...</p>
        </main>
      </div>
    );
  }

  return (
    <div className="home-page">

      {/* ====================================================
          HEADER
      ==================================================== */}

      <header className="home-header">

        {/* Logo */}
        <div
          className="home-logo"
          onClick={() => navigate("/")}
        >
          <span className="home-logo-icon">FA</span>

          <div>
            <strong>ClassFace</strong>

            <small>Smart Attendance System</small>
          </div>
        </div>

        {/* ==================================================
            RIGHT / AUTH ACTIONS
        ================================================== */}

        <div className="home-header-actions">

          {!isAuthenticated ? (
            <>
              <button
                className="home-login-button"
                onClick={() => navigate("/login")}
              >
                <LogIn size={17} />

                Login
              </button>

              <button
                className="home-register-button"
                onClick={() => navigate("/register")}
              >
                <UserPlus size={17} />

                Register
              </button>
            </>
          ) : (
            <>
              {/* Logged-in teacher */}
              <div className="home-teacher-info">

                <div className="home-teacher-avatar">
                  {teacher?.name
                    ?.charAt(0)
                    ?.toUpperCase() || "T"}
                </div>

                <div>
                  <span>Welcome</span>

                  <strong>
                    {teacher?.name || "Teacher"}
                  </strong>
                </div>

              </div>

              <button
                className="home-logout-button"
                onClick={handleLogout}
              >
                <LogOut size={17} />

                Logout
              </button>
            </>
          )}

        </div>

      </header>


      {/* ====================================================
          HERO
      ==================================================== */}

      <main>

        <section className="home-hero">

          <div className="home-hero-content">

            <span className="home-hero-badge">
              AI-Powered Attendance
            </span>

            <h1>
              Smart Attendance
              <br />

              <span>Made Simple.</span>
            </h1>

            <p>
              ClassFace is a smart facial-recognition attendance
              system that helps teachers automatically record,
              manage and analyze student attendance.
            </p>

            <div className="home-hero-actions">

              {isAuthenticated ? (
                <button
                  className="home-primary-button"
                  onClick={() => navigate("/dashboard")}
                >
                  Open Dashboard

                  <ArrowRight size={18} />
                </button>
              ) : (
                <>
                  <button
                    className="home-primary-button"
                    onClick={() => navigate("/login")}
                  >
                    Get Started

                    <ArrowRight size={18} />
                  </button>

                  <button
                    className="home-secondary-button"
                    onClick={() => navigate("/register")}
                  >
                    Create Teacher Account
                  </button>
                </>
              )}

            </div>

          </div>


          {/* ==================================================
              HERO VISUAL
          ================================================== */}

          <div className="home-hero-visual">

            <div className="face-scan-card">

              <div className="face-scan-header">
                <span>Face Recognition</span>

                <span className="scan-live">
                  LIVE
                </span>
              </div>

              <div className="face-scan-area">

                <div className="scan-corner top-left" />
                <div className="scan-corner top-right" />
                <div className="scan-corner bottom-left" />
                <div className="scan-corner bottom-right" />

                <div className="face-placeholder">
                  <div className="face-circle">
                    <div className="face-eyes">
                      <span />
                      <span />
                    </div>

                    <div className="face-mouth" />
                  </div>
                </div>

                <div className="scan-line" />

              </div>

              <div className="face-scan-result">
                <span className="result-dot" />

                <div>
                  <strong>Attendance Ready</strong>

                  <small>
                    Waiting for student...
                  </small>
                </div>
              </div>

            </div>

          </div>

        </section>


        {/* ==================================================
            FEATURES
        ================================================== */}

        <section className="home-features">

          <div className="home-section-heading">

            <span>POWERFUL FEATURES</span>

            <h2>
              Everything you need to manage attendance
            </h2>

            <p>
              From facial recognition to attendance reports,
              ClassFace provides everything teachers need in
              one simple system.
            </p>

          </div>


          <div className="home-feature-grid">

            <div className="home-feature-card">

              <div className="home-feature-icon">
                <span>01</span>
              </div>

              <h3>Face Recognition</h3>

              <p>
                Automatically identify registered students
                using facial recognition technology.
              </p>

            </div>


            <div className="home-feature-card">

              <div className="home-feature-icon">
                <span>02</span>
              </div>

              <h3>Automatic Attendance</h3>

              <p>
                Mark students present automatically when
                their faces are recognized.
              </p>

            </div>


            <div className="home-feature-card">

              <div className="home-feature-icon">
                <span>03</span>
              </div>

              <h3>Session Management</h3>

              <p>
                Create attendance sessions and easily review
                previous classroom sessions.
              </p>

            </div>


            <div className="home-feature-card">

              <div className="home-feature-icon">
                <span>04</span>
              </div>

              <h3>Attendance Reports</h3>

              <p>
                Generate detailed attendance reports and
                export them for further analysis.
              </p>

            </div>

          </div>

        </section>


        {/* ==================================================
            HOW IT WORKS
        ================================================== */}

        <section className="home-how-it-works">

          <div className="home-section-heading">

            <span>HOW IT WORKS</span>

            <h2>
              Attendance in three simple steps
            </h2>

          </div>


          <div className="home-steps">

            <div className="home-step">

              <div className="home-step-number">
                01
              </div>

              <h3>Create Session</h3>

              <p>
                Teacher starts a new attendance session
                from the dashboard.
              </p>

            </div>


            <div className="home-step">

              <div className="home-step-number">
                02
              </div>

              <h3>Scan Students</h3>

              <p>
                The camera recognizes registered students
                automatically.
              </p>

            </div>


            <div className="home-step">

              <div className="home-step-number">
                03
              </div>

              <h3>View Results</h3>

              <p>
                Attendance is recorded and can be reviewed
                through sessions and reports.
              </p>

            </div>

          </div>

        </section>


        {/* ==================================================
            CTA
        ================================================== */}

        {!isAuthenticated && (
          <section className="home-cta">

            <div>

              <span>
                READY TO GET STARTED?
              </span>

              <h2>
                Make classroom attendance smarter.
              </h2>

              <p>
                Create your teacher account and start
                managing attendance with ClassFace.
              </p>

            </div>

            <button
              onClick={() => navigate("/register")}
              className="home-primary-button"
            >
              Create Account

              <ArrowRight size={18} />
            </button>

          </section>
        )}

      </main>


      {/* ====================================================
          FOOTER
      ==================================================== */}

      <footer className="home-footer">

        <div>
          <strong>ClassFace</strong>

          <span>
            Smart facial-recognition attendance system.
          </span>
        </div>

        <p>
          © {new Date().getFullYear()} ClassFace. All rights
          reserved.
        </p>

      </footer>

    </div>
  );
}

export default Home;