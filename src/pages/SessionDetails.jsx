import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  ArrowLeft,
  CalendarDays,
  Users,
  UserCheck,
  UserX,
  Clock,
} from "lucide-react";

import Sidebar from "../components/dashboard/Sidebar";
import Header from "../components/dashboard/Header";

import { getSessionDetails } from "../services/sessionsApi";

function SessionDetails() {
  const navigate = useNavigate();

  const { sessionId } = useParams();

  const [session, setSession] = useState(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  // ========================================================
  // LOAD SESSION DETAILS
  // ========================================================

  async function loadSessionDetails() {
    try {
      setLoading(true);

      setError("");

      const response = await getSessionDetails(sessionId);

      console.log("Session details:", response);

      setSession(response);
    } catch (error) {
      console.error("Failed to load session details:", error);

      setError(error?.message || "Failed to load session details.");
    } finally {
      setLoading(false);
    }
  }

  // ========================================================
  // INITIAL LOAD
  // ========================================================

  useEffect(() => {
    if (sessionId) {
      loadSessionDetails();
    }
  }, [sessionId]);

  // ========================================================
  // LOADING
  // ========================================================

  if (loading) {
    return (
      <div className="dashboard-layout">
        <Sidebar />

        <main className="dashboard-main">
          <Header />

          <div className="sessions-loading">
            <div className="dashboard-spinner" />

            <p>Loading session details...</p>
          </div>
        </main>
      </div>
    );
  }

  // ========================================================
  // ERROR
  // ========================================================

  if (error || !session) {
    return (
      <div className="dashboard-layout">
        <Sidebar />

        <main className="dashboard-main">
          <Header />

          <div className="session-details-content">
            <button
              className="back-button"
              onClick={() => navigate("/sessions")}
            >
              <ArrowLeft size={17} />
              Back to Sessions
            </button>

            <div className="session-details-error">
              <h2>Unable to load session</h2>

              <p>{error || "Session not found."}</p>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // ========================================================
  // NORMALIZE RESPONSE
  // ========================================================

  /*
   * Supports:
   *
   * {
   *   session: {...},
   *   statistics: {...},
   *   students: [...]
   * }
   *
   * OR
   *
   * {
   *   id: ...,
   *   statistics: {...},
   *   students: [...]
   * }
   */

  const sessionData = session?.session || session;

  const statistics = session?.statistics || {};

  const students = Array.isArray(session?.students) ? session.students : [];

  const totalStudents =
    statistics?.total_students ??
    sessionData?.total_students ??
    students.length;

  const presentStudents =
    statistics?.present ??
    sessionData?.present ??
    students.filter((student) => student?.status === "PRESENT").length;

  const absentStudents =
    statistics?.absent ??
    sessionData?.absent ??
    students.filter((student) => student?.status === "ABSENT").length;

  const startedAt = sessionData?.started_at;

  const endedAt = sessionData?.ended_at;

  const attendancePercentage =
    totalStudents > 0 ? Math.round((presentStudents / totalStudents) * 100) : 0;

  // ========================================================
  // RENDER
  // ========================================================

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="dashboard-main">
        <Header />

        <div className="session-details-content">
          {/* ==================================================
              HEADER
          ================================================== */}

          <section className="session-details-header">
            <div>
              <button
                className="back-button"
                onClick={() => navigate("/sessions")}
              >
                <ArrowLeft size={17} />
                Back to Sessions
              </button>

              <div className="session-details-title">
                <div>
                  <span className="session-details-status">
                    {sessionData?.status || "COMPLETED"}
                  </span>

                  <h2>Session #{sessionData?.id || sessionId}</h2>

                  <p>Complete attendance information for this session.</p>
                </div>
              </div>
            </div>
          </section>

          {/* ==================================================
              SESSION INFORMATION
          ================================================== */}

          <section className="session-details-info-card">
            <div className="session-details-info-item">
              <CalendarDays size={19} />

              <div>
                <span>Started At</span>

                <strong>
                  {startedAt ? new Date(startedAt).toLocaleString() : "N/A"}
                </strong>
              </div>
            </div>

            <div className="session-details-info-item">
              <Clock size={19} />

              <div>
                <span>Ended At</span>

                <strong>
                  {endedAt ? new Date(endedAt).toLocaleString() : "N/A"}
                </strong>
              </div>
            </div>
          </section>

          {/* ==================================================
              STATISTICS
          ================================================== */}

          <section className="session-details-stat-grid">
            <div className="session-details-stat-card">
              <div>
                <Users size={20} />
              </div>

              <span>Total Students</span>

              <strong>{totalStudents}</strong>
            </div>

            <div className="session-details-stat-card present">
              <div>
                <UserCheck size={20} />
              </div>

              <span>Present</span>

              <strong>{presentStudents}</strong>
            </div>

            <div className="session-details-stat-card absent">
              <div>
                <UserX size={20} />
              </div>

              <span>Absent</span>

              <strong>{absentStudents}</strong>
            </div>

            <div className="session-details-stat-card">
              <div>
                <CalendarDays size={20} />
              </div>

              <span>Attendance</span>

              <strong>{attendancePercentage}%</strong>
            </div>
          </section>

          {/* ==================================================
              PROGRESS
          ================================================== */}

          <section className="session-details-card">
            <div className="session-details-card-header">
              <div>
                <h3>Attendance Progress</h3>

                <p>Overall attendance for this session.</p>
              </div>

              <strong>{attendancePercentage}%</strong>
            </div>

            <div className="attendance-progress-bar">
              <div
                className="attendance-progress-fill"
                style={{
                  width: `${attendancePercentage}%`,
                }}
              />
            </div>
          </section>

          {/* ==================================================
              STUDENTS
          ================================================== */}

          <section className="session-details-card">
            <div className="session-details-card-header">
              <div>
                <h3>Student Attendance</h3>

                <p>Attendance records for this session.</p>
              </div>

              <span>{students.length} Students</span>
            </div>

            {students.length === 0 ? (
              <div className="session-details-empty">
                <Users size={42} />

                <h4>No student records</h4>

                <p>No attendance records were found for this session.</p>
              </div>
            ) : (
              <div className="session-students-table-wrapper">
                <table className="session-students-table">
                  <thead>
                    <tr>
                      <th>Student</th>

                      <th>Roll Number</th>

                      <th>Department</th>

                      <th>Status</th>

                      <th>Marked At</th>
                    </tr>
                  </thead>

                  <tbody>
                    {students.map((student) => (
                      <tr key={student.student_id || student.id}>
                        <td>
                          <div className="session-student-name">
                            <div className="session-student-avatar">
                              {student?.name?.charAt(0)?.toUpperCase() || "?"}
                            </div>

                            <strong>{student?.name || "Unknown"}</strong>
                          </div>
                        </td>

                        <td>{student?.roll_number || "—"}</td>

                        <td>{student?.department || "—"}</td>

                        <td>
                          <span
                            className={`session-attendance-status ${
                              student?.status === "PRESENT"
                                ? "present"
                                : "absent"
                            }`}
                          >
                            {student?.status || "ABSENT"}
                          </span>
                        </td>

                        <td>
                          {student?.marked_at
                            ? new Date(student.marked_at).toLocaleTimeString()
                            : "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

export default SessionDetails;
