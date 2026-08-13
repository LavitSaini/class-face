import { useEffect, useState } from "react";

import {
  BarChart3,
  CalendarDays,
  Download,
  FileSpreadsheet,
  FileText,
  RefreshCw,
  UserCheck,
  UserX,
  Users,
} from "lucide-react";

import Sidebar from "../components/dashboard/Sidebar";
import Header from "../components/dashboard/Header";

import { getSessionHistory } from "../services/sessionsApi";

import {
  getSessionReport,
  downloadSessionReportCSV,
  downloadSessionReportExcel,
} from "../services/reportsApi";

function Reports() {
  const [sessions, setSessions] = useState([]);

  const [selectedSessionId, setSelectedSessionId] = useState("");

  const [report, setReport] = useState(null);

  const [loadingSessions, setLoadingSessions] = useState(true);

  const [loadingReport, setLoadingReport] = useState(false);

  const [refreshing, setRefreshing] = useState(false);

  const [downloadingCSV, setDownloadingCSV] = useState(false);

  const [downloadingExcel, setDownloadingExcel] = useState(false);

  const [error, setError] = useState("");

  const [message, setMessage] = useState("");

  // ========================================================
  // LOAD SESSIONS
  // ========================================================

  async function loadSessions() {
    try {
      setLoadingSessions(true);

      setError("");

      const response = await getSessionHistory();

      let sessionList = [];

      if (Array.isArray(response)) {
        sessionList = response;
      } else if (Array.isArray(response?.sessions)) {
        sessionList = response.sessions;
      } else if (Array.isArray(response?.data)) {
        sessionList = response.data;
      }

      setSessions(sessionList);

      // Select latest session automatically
      if (sessionList.length > 0) {
        const latestSession = sessionList[0];

        const latestId = latestSession?.id || latestSession?.session?.id;

        if (latestId) {
          setSelectedSessionId(String(latestId));
        }
      }
    } catch (error) {
      console.error("Failed to load sessions:", error);

      setError(error?.message || "Failed to load session history.");
    } finally {
      setLoadingSessions(false);
    }
  }

  // ========================================================
  // INITIAL LOAD
  // ========================================================

  useEffect(() => {
    loadSessions();
  }, []);

  // ========================================================
  // LOAD REPORT
  // ========================================================

  async function loadReport(sessionId) {
    if (!sessionId) {
      setReport(null);

      return;
    }

    try {
      setLoadingReport(true);

      setError("");

      setMessage("");

      const data = await getSessionReport(sessionId);

      console.log("Attendance report:", data);

      setReport(data);
    } catch (error) {
      console.error("Failed to load report:", error);

      setReport(null);

      setError(error?.message || "Failed to load attendance report.");
    } finally {
      setLoadingReport(false);
    }
  }

  // ========================================================
  // SESSION CHANGE
  // ========================================================

  useEffect(() => {
    if (selectedSessionId) {
      loadReport(selectedSessionId);
    }
  }, [selectedSessionId]);

  // ========================================================
  // REFRESH
  // ========================================================

  async function handleRefresh() {
    try {
      setRefreshing(true);

      setError("");

      await loadSessions();

      if (selectedSessionId) {
        await loadReport(selectedSessionId);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setRefreshing(false);
    }
  }

  // ========================================================
  // CSV
  // ========================================================

  async function handleDownloadCSV() {
    if (!selectedSessionId) {
      return;
    }

    try {
      setDownloadingCSV(true);

      setError("");

      setMessage("");

      await downloadSessionReportCSV(selectedSessionId);

      setMessage("CSV report downloaded successfully.");
    } catch (error) {
      console.error(error);

      setError(error?.message || "Failed to download CSV report.");
    } finally {
      setDownloadingCSV(false);
    }
  }

  // ========================================================
  // EXCEL
  // ========================================================

  async function handleDownloadExcel() {
    if (!selectedSessionId) {
      return;
    }

    try {
      setDownloadingExcel(true);

      setError("");

      setMessage("");

      await downloadSessionReportExcel(selectedSessionId);

      setMessage("Excel report downloaded successfully.");
    } catch (error) {
      console.error(error);

      setError(error?.message || "Failed to download Excel report.");
    } finally {
      setDownloadingExcel(false);
    }
  }

  // ========================================================
  // LOADING
  // ========================================================

  if (loadingSessions) {
    return (
      <div className="dashboard-layout">
        <Sidebar />

        <main className="dashboard-main">
          <Header />

          <div className="reports-loading">
            <div className="dashboard-spinner" />

            <p>Loading reports...</p>
          </div>
        </main>
      </div>
    );
  }

  // ========================================================
  // NORMALIZE REPORT
  // ========================================================

  const reportInfo = report?.report || {};

  const teacher = report?.teacher || {};

  const statistics = report?.statistics || {};

  const attendance = Array.isArray(report?.attendance) ? report.attendance : [];

  const totalStudents = statistics?.total_students || 0;

  const presentStudents = statistics?.present || 0;

  const absentStudents = statistics?.absent || 0;

  const attendancePercentage = statistics?.attendance_percentage || 0;

  // ========================================================
  // RENDER
  // ========================================================

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="dashboard-main">
        <Header />

        <div className="reports-content">
          {/* ==================================================
              HEADER
          ================================================== */}

          <section className="reports-page-header">
            <div>
              <h2>Attendance Reports</h2>

              <p>
                Generate and download attendance reports for your previous
                sessions.
              </p>
            </div>

            <button
              className="reports-refresh-button"
              onClick={handleRefresh}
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
              ERROR
          ================================================== */}

          {error && <div className="dashboard-error">{error}</div>}

          {/* ==================================================
              SUCCESS
          ================================================== */}

          {message && <div className="form-message success">{message}</div>}

          {/* ==================================================
              SESSION SELECTOR
          ================================================== */}

          <section className="reports-selector-card">
            <div className="reports-selector-icon">
              <CalendarDays size={21} />
            </div>

            <div className="reports-selector-content">
              <label htmlFor="report-session">Select Attendance Session</label>

              <select
                id="report-session"
                value={selectedSessionId}
                onChange={(event) => setSelectedSessionId(event.target.value)}
              >
                <option value="">Select a session</option>

                {sessions.map((session, index) => {
                  const sessionId =
                    session?.id || session?.session?.id || index;

                  const startedAt =
                    session?.started_at || session?.session?.started_at;

                  return (
                    <option key={sessionId} value={sessionId}>
                      Session #{sessionId}
                      {startedAt
                        ? ` — ${new Date(startedAt).toLocaleString()}`
                        : ""}
                    </option>
                  );
                })}
              </select>
            </div>
          </section>

          {/* ==================================================
              NO SESSIONS
          ================================================== */}

          {sessions.length === 0 && (
            <div className="reports-empty">
              <CalendarDays size={45} />

              <h3>No Sessions Available</h3>

              <p>Complete an attendance session first to generate a report.</p>
            </div>
          )}

          {/* ==================================================
              REPORT LOADING
          ================================================== */}

          {loadingReport && (
            <div className="reports-loading-card">
              <div className="dashboard-spinner" />

              <p>Generating attendance report...</p>
            </div>
          )}

          {/* ==================================================
              REPORT
          ================================================== */}

          {report && !loadingReport && (
            <>
              {/* ==================================================
                  REPORT HEADER
              ================================================== */}

              <section className="report-overview-card">
                <div className="report-overview-header">
                  <div>
                    <span className="report-status">
                      {reportInfo.session_status || "COMPLETED"}
                    </span>

                    <h3>
                      Attendance Report — Session #{reportInfo.session_id}
                    </h3>

                    <p>
                      Teacher: <strong>{teacher.name || "N/A"}</strong>
                    </p>
                  </div>

                  <div className="report-overview-icon">
                    <BarChart3 size={27} />
                  </div>
                </div>

                <div className="report-session-info">
                  <div>
                    <span>Started At</span>

                    <strong>
                      {reportInfo.started_at
                        ? new Date(reportInfo.started_at).toLocaleString()
                        : "N/A"}
                    </strong>
                  </div>

                  <div>
                    <span>Ended At</span>

                    <strong>
                      {reportInfo.ended_at
                        ? new Date(reportInfo.ended_at).toLocaleString()
                        : "N/A"}
                    </strong>
                  </div>
                </div>
              </section>

              {/* ==================================================
                  STATISTICS
              ================================================== */}

              <section className="reports-stat-grid">
                <div className="report-stat-card">
                  <div className="report-stat-icon">
                    <Users size={21} />
                  </div>

                  <span>Total Students</span>

                  <strong>{totalStudents}</strong>
                </div>

                <div className="report-stat-card present">
                  <div className="report-stat-icon">
                    <UserCheck size={21} />
                  </div>

                  <span>Present</span>

                  <strong>{presentStudents}</strong>
                </div>

                <div className="report-stat-card absent">
                  <div className="report-stat-icon">
                    <UserX size={21} />
                  </div>

                  <span>Absent</span>

                  <strong>{absentStudents}</strong>
                </div>

                <div className="report-stat-card">
                  <div className="report-stat-icon">
                    <BarChart3 size={21} />
                  </div>

                  <span>Attendance</span>

                  <strong>{Number(attendancePercentage).toFixed(2)}%</strong>
                </div>
              </section>

              {/* ==================================================
                  PROGRESS
              ================================================== */}

              <section className="reports-card">
                <div className="reports-card-header">
                  <div>
                    <h3>Attendance Progress</h3>

                    <p>Overall attendance percentage for this session.</p>
                  </div>

                  <strong>{Number(attendancePercentage).toFixed(2)}%</strong>
                </div>

                <div className="attendance-progress-bar">
                  <div
                    className="attendance-progress-fill"
                    style={{
                      width: `${Math.min(Number(attendancePercentage), 100)}%`,
                    }}
                  />
                </div>
              </section>

              {/* ==================================================
                  EXPORT
              ================================================== */}

              <section className="reports-export-card">
                <div>
                  <h3>Export Report</h3>

                  <p>Download the complete attendance report.</p>
                </div>

                <div className="reports-export-actions">
                  <button
                    className="report-export-button csv"
                    onClick={handleDownloadCSV}
                    disabled={downloadingCSV}
                  >
                    <FileText size={17} />

                    {downloadingCSV ? "Downloading..." : "Download CSV"}
                  </button>

                  <button
                    className="report-export-button excel"
                    onClick={handleDownloadExcel}
                    disabled={downloadingExcel}
                  >
                    <FileSpreadsheet size={17} />

                    {downloadingExcel ? "Downloading..." : "Download Excel"}
                  </button>
                </div>
              </section>

              {/* ==================================================
                  STUDENT REPORT
              ================================================== */}

              <section className="reports-card">
                <div className="reports-card-header">
                  <div>
                    <h3>Student Attendance</h3>

                    <p>Attendance records for this session.</p>
                  </div>

                  <span>{attendance.length} Students</span>
                </div>

                {attendance.length === 0 ? (
                  <div className="reports-empty-table">
                    <Users size={40} />

                    <h4>No attendance records</h4>

                    <p>No student attendance records were found.</p>
                  </div>
                ) : (
                  <div className="reports-table-wrapper">
                    <table className="reports-table">
                      <thead>
                        <tr>
                          <th>S.No</th>
                          <th>Student</th>
                          <th>Roll Number</th>
                          <th>Email</th>
                          <th>Department</th>
                          <th>Semester</th>
                          <th>Status</th>
                          <th>Marked At</th>
                        </tr>
                      </thead>

                      <tbody>
                        {attendance.map((student) => (
                          <tr key={student.student_id}>
                            <td>{student.s_no}</td>

                            <td>
                              <strong>{student.name}</strong>
                            </td>

                            <td>{student.roll_number || "—"}</td>

                            <td>{student.email || "—"}</td>

                            <td>{student.department || "—"}</td>

                            <td>{student.semester ?? "—"}</td>

                            <td>
                              <span
                                className={`report-attendance-status ${
                                  student.status === "PRESENT"
                                    ? "present"
                                    : "absent"
                                }`}
                              >
                                {student.status}
                              </span>
                            </td>

                            <td>
                              {student.marked_at
                                ? new Date(student.marked_at).toLocaleString()
                                : "—"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

export default Reports;
