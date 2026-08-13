import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  CalendarDays,
  Eye,
  RefreshCw,
  Users,
  UserCheck,
  UserX,
  ChevronRight,
} from "lucide-react";

import Sidebar from "../components/dashboard/Sidebar";
import Header from "../components/dashboard/Header";

import { getSessionHistory } from "../services/sessionsApi";

function Sessions() {
  const navigate = useNavigate();

  const [sessions, setSessions] = useState([]);

  const [loading, setLoading] = useState(true);

  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState("");

  // ========================================================
  // LOAD SESSION HISTORY
  // ========================================================

  async function loadSessions(isRefresh = false) {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await getSessionHistory();

      console.log("Session history:", response);

      let sessionList = [];

      if (Array.isArray(response)) {
        sessionList = response;
      } else if (Array.isArray(response?.sessions)) {
        sessionList = response.sessions;
      } else if (Array.isArray(response?.data)) {
        sessionList = response.data;
      }

      setSessions(sessionList);
    } catch (error) {
      console.error("Failed to load sessions:", error);

      setError(error?.message || "Failed to load session history.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  // ========================================================
  // INITIAL LOAD
  // ========================================================

  useEffect(() => {
    loadSessions();
  }, []);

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

            <p>Loading session history...</p>
          </div>
        </main>
      </div>
    );
  }

  // ========================================================
  // RENDER
  // ========================================================

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="dashboard-main">
        <Header />

        <div className="sessions-content">
          {/* ==================================================
              HEADER
          ================================================== */}

          <section className="sessions-page-header">
            <div>
              <h2>Session History</h2>

              <p>View and manage all your previous attendance sessions.</p>
            </div>

            <button
              className="sessions-refresh-button"
              onClick={() => loadSessions(true)}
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
              SUMMARY
          ================================================== */}

          <section className="sessions-summary">
            <div className="sessions-summary-card">
              <div className="sessions-summary-icon">
                <CalendarDays size={20} />
              </div>

              <div>
                <span>Total Sessions</span>

                <strong>{sessions.length}</strong>
              </div>
            </div>

            <div className="sessions-summary-card">
              <div className="sessions-summary-icon">
                <Users size={20} />
              </div>

              <div>
                <span>Completed Sessions</span>

                <strong>
                  {
                    sessions.filter(
                      (session) => session?.status === "COMPLETED",
                    ).length
                  }
                </strong>
              </div>
            </div>
          </section>

          {/* ==================================================
              SESSION LIST
          ================================================== */}

          <section className="sessions-card">
            <div className="sessions-card-header">
              <div>
                <h3>Previous Sessions</h3>

                <p>Complete attendance session history.</p>
              </div>

              <span className="sessions-count">{sessions.length} Sessions</span>
            </div>

            {sessions.length === 0 ? (
              <div className="sessions-empty">
                <CalendarDays size={46} />

                <h3>No Sessions Found</h3>

                <p>You have not completed any attendance sessions yet.</p>
              </div>
            ) : (
              <div className="sessions-list">
                {sessions.map((session, index) => {
                  const sessionId =
                    session?.id || session?.session?.id || index;

                  const statistics = session?.statistics || {};

                  const totalStudents =
                    statistics?.total_students ?? session?.total_students ?? 0;

                  const presentStudents =
                    statistics?.present ?? session?.present ?? 0;

                  const absentStudents =
                    statistics?.absent ?? session?.absent ?? 0;

                  const startedAt =
                    session?.started_at || session?.session?.started_at;

                  const endedAt =
                    session?.ended_at || session?.session?.ended_at;

                  return (
                    <div className="session-history-card" key={sessionId}>
                      {/* ======================================
                          LEFT
                      ====================================== */}

                      <div className="session-history-main">
                        <div className="session-history-icon">
                          <CalendarDays size={21} />
                        </div>

                        <div className="session-history-info">
                          <div className="session-title-row">
                            <h4>Session #{sessionId}</h4>

                            <span
                              className={`session-history-status ${
                                session?.status === "COMPLETED"
                                  ? "completed"
                                  : "other"
                              }`}
                            >
                              {session?.status || "COMPLETED"}
                            </span>
                          </div>

                          <span>
                            Started:{" "}
                            {startedAt
                              ? new Date(startedAt).toLocaleString()
                              : "N/A"}
                          </span>

                          {endedAt && (
                            <span>
                              Ended: {new Date(endedAt).toLocaleString()}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* ======================================
                          STATISTICS
                      ====================================== */}

                      <div className="session-history-stat">
                        <Users size={17} />

                        <div>
                          <span>Total</span>

                          <strong>{totalStudents}</strong>
                        </div>
                      </div>

                      <div className="session-history-stat present">
                        <UserCheck size={17} />

                        <div>
                          <span>Present</span>

                          <strong>{presentStudents}</strong>
                        </div>
                      </div>

                      <div className="session-history-stat absent">
                        <UserX size={17} />

                        <div>
                          <span>Absent</span>

                          <strong>{absentStudents}</strong>
                        </div>
                      </div>

                      {/* ======================================
                          ACTION
                      ====================================== */}

                      <button
                        className="session-view-button"
                        onClick={() => navigate(`/sessions/${sessionId}`)}
                      >
                        <Eye size={17} />

                        <span>View</span>

                        <ChevronRight size={16} />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

export default Sessions;
