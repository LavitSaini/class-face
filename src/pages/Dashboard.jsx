import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Users,
  UserCheck,
  UserX,
  CalendarDays,
  Play,
  RefreshCw,
  ScanFace,
} from "lucide-react";

import Sidebar from "../components/dashboard/Sidebar";
import Header from "../components/dashboard/Header";

import {
  getDashboardStudents,
  getDashboardActiveSession,
  getDashboardSessionHistory,
} from "../services/dashboardApi";

const Dashboard = () => {
  const navigate = useNavigate();

  // ========================================================
  // State
  // ========================================================

  const [loading, setLoading] = useState(true);

  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState("");

  const [students, setStudents] = useState([]);

  const [activeSession, setActiveSession] = useState(null);

  const [sessionHistory, setSessionHistory] = useState([]);

  // ========================================================
  // Load Dashboard
  // ========================================================

  const loadDashboard = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      // ----------------------------------------------------
      // Call all three APIs
      // ----------------------------------------------------

      const [studentsResponse, activeSessionResponse, sessionHistoryResponse] =
        await Promise.all([
          getDashboardStudents(),
          getDashboardActiveSession(),
          getDashboardSessionHistory(),
        ]);

      // ====================================================
      // 1. STUDENTS RESPONSE
      // ====================================================

      let studentList = [];

      if (Array.isArray(studentsResponse)) {
        studentList = studentsResponse;
      } else if (Array.isArray(studentsResponse?.students)) {
        studentList = studentsResponse.students;
      } else if (Array.isArray(studentsResponse?.data)) {
        studentList = studentsResponse.data;
      }

      setStudents(studentList);

      // ====================================================
      // 2. ACTIVE SESSION RESPONSE
      // ====================================================

      /*
       * Backend returns:
       *
       * {
       *   session: {...},
       *   statistics: {...},
       *   students: [...]
       * }
       *
       * If there is no active session,
       * API returns 404 and our service returns null.
       */

      if (activeSessionResponse) {
        setActiveSession({
          session: activeSessionResponse.session || null,

          statistics: activeSessionResponse.statistics || {
            total_students: 0,
            present: 0,
            absent: 0,
          },

          students: Array.isArray(activeSessionResponse.students)
            ? activeSessionResponse.students
            : [],
        });
      } else {
        setActiveSession(null);
      }

      // ====================================================
      // 3. SESSION HISTORY RESPONSE
      // ====================================================

      let historyList = [];

      if (Array.isArray(sessionHistoryResponse)) {
        historyList = sessionHistoryResponse;
      } else if (Array.isArray(sessionHistoryResponse?.sessions)) {
        historyList = sessionHistoryResponse.sessions;
      } else if (Array.isArray(sessionHistoryResponse?.data)) {
        historyList = sessionHistoryResponse.data;
      }

      setSessionHistory(historyList);
    } catch (error) {
      console.error("Dashboard loading error:", error);

      setError(error?.message || "Failed to load dashboard");
    } finally {
      setLoading(false);

      setRefreshing(false);
    }
  };

  // ========================================================
  // Initial Load
  // ========================================================

  useEffect(() => {
    loadDashboard();
  }, []);

  // ========================================================
  // Dashboard Statistics
  // ========================================================

  const totalStudents = students.filter(
    (student) => student?.is_active !== false,
  ).length;

  /*
   * Present/Absent should come from the ACTIVE SESSION.
   *
   * Do not calculate these from students because
   * student.is_active and attendance status are different
   * concepts.
   */

  const presentStudents = activeSession?.statistics?.present || 0;

  const absentStudents = activeSession?.statistics?.absent || 0;

  /*
   * Session history API contains previous sessions.
   */

  const totalSessions = sessionHistory.length;

  // ========================================================
  // Current Session Information
  // ========================================================

  const currentSession = activeSession?.session || null;

  const currentSessionId = currentSession?.id || null;

  const currentSessionStudents = activeSession?.students || [];

  // ========================================================
  // Loading
  // ========================================================

  if (loading) {
    return (
      <div className="dashboard-layout">
        <Sidebar />

        <main className="dashboard-main">
          <Header />

          <div className="dashboard-loading">
            <div className="dashboard-spinner" />

            <p>Loading dashboard...</p>
          </div>
        </main>
      </div>
    );
  }

  // ========================================================
  // Render Dashboard
  // ========================================================

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="dashboard-main">
        <Header />

        <div className="dashboard-content">
          {/* ==================================================
              Welcome
          ================================================== */}

          <section className="dashboard-welcome">
            <div>
              <h2>Attendance Dashboard</h2>

              <p>Monitor students and attendance sessions.</p>
            </div>

            <button
              className="dashboard-refresh-button"
              onClick={() => loadDashboard(true)}
              disabled={refreshing}
            >
              <RefreshCw
                size={16}
                className={refreshing ? "refresh-spin" : ""}
              />

              {refreshing ? "Refreshing..." : "Refresh"}
            </button>
          </section>

          {/* ==================================================
              Error
          ================================================== */}

          {error && <div className="dashboard-error">{error}</div>}

          {/* ==================================================
              Statistics
          ================================================== */}

          <section className="dashboard-stat-grid">
            {/* ----------------------------------------------
                Total Students
            ---------------------------------------------- */}

            <div className="stat-card">
              <div className="stat-icon">
                <Users size={21} />
              </div>

              <div>
                <span>Total Students</span>

                <strong>{totalStudents}</strong>
              </div>
            </div>

            {/* ----------------------------------------------
                Present
            ---------------------------------------------- */}

            <div className="stat-card">
              <div className="stat-icon">
                <UserCheck size={21} />
              </div>

              <div>
                <span>Total Present</span>

                <strong>{presentStudents}</strong>
              </div>
            </div>

            {/* ----------------------------------------------
                Absent
            ---------------------------------------------- */}

            <div className="stat-card">
              <div className="stat-icon">
                <UserX size={21} />
              </div>

              <div>
                <span>Absent</span>

                <strong>{absentStudents}</strong>
              </div>
            </div>

            {/* ----------------------------------------------
                Sessions
            ---------------------------------------------- */}

            <div className="stat-card">
              <div className="stat-icon">
                <CalendarDays size={21} />
              </div>

              <div>
                <span>Sessions</span>

                <strong>{totalSessions}</strong>
              </div>
            </div>
          </section>

          {/* ==================================================
              Current Attendance Session
          ================================================== */}

          <section className="dashboard-section">
            <div className="section-header">
              <div>
                <h3>Current Attendance Session</h3>

                <p>Current session for your teacher account.</p>
              </div>
            </div>

            {/* =================================================
                ACTIVE SESSION
            ================================================= */}

            {currentSession ? (
              <div className="active-session">
                {/* ---------------------------------------------
                    Session Header
                --------------------------------------------- */}

                <div className="active-session-header">
                  <div>
                    <span className="session-status">ACTIVE</span>

                    <h4>Session #{currentSessionId}</h4>

                    <p className="session-start-time">
                      Started{" "}
                      {currentSession.started_at
                        ? new Date(currentSession.started_at).toLocaleString()
                        : "N/A"}
                    </p>
                  </div>

                  <div className="active-session-icon">
                    <ScanFace size={24} />
                  </div>
                </div>

                {/* ---------------------------------------------
                    Session Statistics
                --------------------------------------------- */}

                <div className="session-stats">
                  <div>
                    <span>Total</span>

                    <strong>
                      {activeSession?.statistics?.total_students || 0}
                    </strong>
                  </div>

                  <div>
                    <span>Present</span>

                    <strong>{presentStudents}</strong>
                  </div>

                  <div>
                    <span>Absent</span>

                    <strong>{absentStudents}</strong>
                  </div>
                </div>

                {/* ---------------------------------------------
                    Current Attendance Progress
                --------------------------------------------- */}

                <div className="attendance-progress">
                  <div className="attendance-progress-header">
                    <span>Attendance Progress</span>

                    <strong>
                      {activeSession?.statistics?.total_students
                        ? Math.round(
                            (presentStudents /
                              activeSession.statistics.total_students) *
                              100,
                          )
                        : 0}
                      %
                    </strong>
                  </div>

                  <div className="attendance-progress-bar">
                    <div
                      className="attendance-progress-fill"
                      style={{
                        width: `${
                          activeSession?.statistics?.total_students
                            ? (presentStudents /
                                activeSession.statistics.total_students) *
                              100
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                </div>

                {/* ---------------------------------------------
                    Quick Student Status
                --------------------------------------------- */}

                <div className="current-session-summary">
                  <div>
                    <UserCheck size={16} />

                    <span>{presentStudents} students present</span>
                  </div>

                  <div>
                    <UserX size={16} />

                    <span>{absentStudents} students absent</span>
                  </div>
                </div>

                {/* ---------------------------------------------
                    Open Attendance
                --------------------------------------------- */}

                <div className="session-action">
                  <button
                    className="open-session-button"
                    onClick={() => navigate("/attendance")}
                  >
                    <Play size={16} />
                    Open Attendance
                  </button>
                </div>
              </div>
            ) : (
              /* =================================================
                 NO ACTIVE SESSION
              ================================================= */

              <div className="empty-session">
                <CalendarDays size={42} />

                <h4>No active session</h4>

                <p>There is currently no attendance session running.</p>

                <button
                  className="start-session-button"
                  onClick={() => navigate("/attendance")}
                >
                  Start Attendance Session
                </button>
              </div>
            )}
          </section>

          {/* ==================================================
    Session History
================================================== */}

          <section className="dashboard-section">
            <div className="section-header">
              <div>
                <h3>Session History</h3>

                <p>Your previous attendance sessions.</p>
              </div>

              <button
                className="view-history-button"
                onClick={() => navigate("/sessions")}
              >
                View All
              </button>
            </div>

            {sessionHistory.length === 0 ? (
              <div className="dashboard-empty-history">
                <CalendarDays size={38} />

                <h4>No session history</h4>

                <p>You have not completed any attendance sessions yet.</p>
              </div>
            ) : (
              <div className="session-history-list">
                {sessionHistory.slice(0, 5).map((session) => {
                  const totalStudents =
                    session?.statistics?.total_students ??
                    session?.total_students ??
                    0;

                  const presentStudents =
                    session?.statistics?.present ?? session?.present ?? 0;

                  const absentStudents =
                    session?.statistics?.absent ?? session?.absent ?? 0;

                  const startedAt =
                    session?.started_at || session?.session?.started_at;

                  const endedAt =
                    session?.ended_at || session?.session?.ended_at;

                  const sessionId = session?.id || session?.session?.id;

                  return (
                    <div className="session-history-row" key={sessionId}>
                      {/* ------------------------------------------
                Session information
            ------------------------------------------ */}

                      <div className="history-session-info">
                        <div className="history-session-icon">
                          <CalendarDays size={18} />
                        </div>

                        <div>
                          <strong>Session #{sessionId}</strong>

                          <span>
                            {startedAt
                              ? new Date(startedAt).toLocaleString()
                              : "Date unavailable"}
                          </span>
                        </div>
                      </div>

                      {/* ------------------------------------------
                Attendance statistics
            ------------------------------------------ */}

                      <div className="history-stat">
                        <span>Total</span>

                        <strong>{totalStudents}</strong>
                      </div>

                      <div className="history-stat history-present">
                        <span>Present</span>

                        <strong>{presentStudents}</strong>
                      </div>

                      <div className="history-stat history-absent">
                        <span>Absent</span>

                        <strong>{absentStudents}</strong>
                      </div>

                      {/* ------------------------------------------
                Status
            ------------------------------------------ */}

                      <span
                        className={`history-status ${
                          session?.status === "COMPLETED"
                            ? "history-completed"
                            : "history-other"
                        }`}
                      >
                        {session?.status || "COMPLETED"}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* ==================================================
              Current Session Students
          ================================================== */}

          {currentSession && (
            <section className="dashboard-section">
              <div className="section-header">
                <div>
                  <h3>Current Session Attendance</h3>

                  <p>Attendance status of students in the active session.</p>
                </div>

                <span className="session-student-count" style={{ fontWeight: "bold", fontSize: "14px" }}>
                  {currentSessionStudents.length} Students
                </span>
              </div>

              <div className="dashboard-student-list">
                {currentSessionStudents.length === 0 ? (
                  <div className="dashboard-no-students">
                    No attendance records available.
                  </div>
                ) : (
                  currentSessionStudents.map((student) => (
                    <div
                      className="dashboard-student-row"
                      key={student.student_id}
                    >
                      <div className="dashboard-student-info">
                        <div className="dashboard-student-avatar">
                          {student.name?.charAt(0)?.toUpperCase() || "?"}
                        </div>

                        <div>
                          <strong>{student.name}</strong>

                          <span>{student.roll_number || "No roll number"}</span>
                        </div>
                      </div>

                      <span
                        className={`attendance-status ${
                          student.status === "PRESENT"
                            ? "attendance-present"
                            : "attendance-absent"
                        }`}
                      >
                        {student.status}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </section>
          )}
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
