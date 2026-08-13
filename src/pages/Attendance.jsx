import { useEffect, useState, useCallback } from "react";

import {
  createAttendanceSession,
  getActiveAttendanceSession,
  endAttendanceSession,
} from "../services/attendanceApi";

import FaceRecognition from "../components/recognition/FaceRecognition";
import AttendanceStats from "../components/attendance/AttendanceStats";
import AttendanceTable from "../components/attendance/AttendanceTable";

function Attendance() {
  const [activeSession, setActiveSession] = useState(null);

  const [loading, setLoading] = useState(true);

  const [refreshing, setRefreshing] = useState(false);

  const [creating, setCreating] = useState(false);

  const [ending, setEnding] = useState(false);

  const [error, setError] = useState("");

  const [message, setMessage] = useState("");

  // ==========================================================
  // FETCH ACTIVE SESSION
  // ==========================================================

  const loadActiveSession = useCallback(async (showLoading = true) => {
    try {
      if (showLoading) {
        setLoading(true);
      } else {
        setRefreshing(true);
      }

      setError("");

      const data = await getActiveAttendanceSession();

      console.log("Active attendance session:", data);

      /*
       * Backend response:
       *
       * {
       *   session: {...},
       *   statistics: {...},
       *   students: [...]
       * }
       */

      setActiveSession({
        session: data?.session || null,

        statistics: data?.statistics || {
          total_students: 0,
          present: 0,
          absent: 0,
        },

        students: Array.isArray(data?.students) ? data.students : [],
      });
    } catch (error) {
      console.error("Failed to load active session:", error);

      /*
       * IMPORTANT
       *
       * 404 means there is simply no active
       * attendance session.
       *
       * It should NOT be displayed as an
       * application error.
       */

      if (error?.status === 404 || error?.response?.status === 404) {
        setActiveSession(null);

        setError("");

        return;
      }

      setError(error?.message || "Failed to load attendance session.");
    } finally {
      setLoading(false);

      setRefreshing(false);
    }
  }, []);

  // ==========================================================
  // INITIAL LOAD
  // ==========================================================

  useEffect(() => {
    loadActiveSession();
  }, [loadActiveSession]);

  // ==========================================================
  // CREATE SESSION
  // ==========================================================

  async function handleCreateSession() {
    try {
      setCreating(true);

      setError("");

      setMessage("");

      const data = await createAttendanceSession();

      console.log("Created attendance session:", data);

      setMessage(data?.message || "Attendance session created successfully.");

      /*
       * Fetch complete session data.
       *
       * This is important because the create
       * endpoint may only return basic session
       * information.
       */

      await loadActiveSession(false);
    } catch (error) {
      console.error("Failed to create session:", error);

      setError(error?.message || "Failed to create attendance session.");
    } finally {
      setCreating(false);
    }
  }

  // ==========================================================
  // END SESSION
  // ==========================================================

  async function handleEndSession() {
    const sessionId = activeSession?.session?.id;

    if (!sessionId) {
      setError("No active attendance session found.");

      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to end this attendance session?",
    );

    if (!confirmed) {
      return;
    }

    try {
      setEnding(true);

      setError("");

      setMessage("");

      const data = await endAttendanceSession(sessionId);

      console.log("Attendance session ended:", data);

      setMessage(data?.message || "Attendance session ended successfully.");

      /*
       * There is no longer an active session.
       */

      setActiveSession(null);
    } catch (error) {
      console.error("Failed to end session:", error);

      setError(error?.message || "Failed to end attendance session.");
    } finally {
      setEnding(false);
    }
  }

  // ==========================================================
  // RECOGNITION RESULT
  // ==========================================================

  /*
   * IMPORTANT:
   *
   * We don't manually modify the attendance
   * list here anymore.
   *
   * Recognition backend is the source of truth.
   *
   * After recognition succeeds, fetch the active
   * session again from the backend.
   */

  const handleRecognitionResult = useCallback(
    async (result) => {
      console.log("Attendance recognition result:", result);

      if (!result) {
        return;
      }

      /*
       * Recognition request succeeded.
       *
       * Re-fetch the session so that:
       *
       * PRESENT
       * ABSENT
       * marked_at
       *
       * all come directly from database.
       */

      if (result.recognized || result.attendance_marked || result.students) {
        await loadActiveSession(false);
      }
    },
    [loadActiveSession],
  );

  // ==========================================================
  // LOADING
  // ==========================================================

  if (loading) {
    return (
      <div className="attendance-page">
        <div className="attendance-header">
          <div>
            <h1>Attendance</h1>

            <p>Manage classroom attendance sessions.</p>
          </div>
        </div>

        <div className="attendance-card attendance-loading">
          <div className="attendance-spinner" />

          <p>Loading attendance session...</p>
        </div>
      </div>
    );
  }

  // ==========================================================
  // UI
  // ==========================================================

  return (
    <div className="attendance-page">
      {/* ==================================================
          HEADER
      ================================================== */}

      <div className="attendance-header">
        <div>
          <h1>Attendance</h1>

          <p>Manage classroom attendance sessions.</p>
        </div>

        {!activeSession && (
          <button
            className="primary-button"
            onClick={handleCreateSession}
            disabled={creating}
          >
            {creating ? "Creating..." : "+ Create Session"}
          </button>
        )}
      </div>

      {/* ==================================================
          REFRESH
      ================================================== */}

      {activeSession && (
        <div className="attendance-toolbar">
          <span>Session #{activeSession.session.id}</span>

          <button
            className="secondary-button"
            onClick={() => loadActiveSession(false)}
            disabled={refreshing}
          >
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>
      )}

      {/* ==================================================
          ERROR
      ================================================== */}

      {error && <div className="form-message error">{error}</div>}

      {/* ==================================================
          SUCCESS
      ================================================== */}

      {message && <div className="form-message success">{message}</div>}

      {/* ==================================================
          ACTIVE SESSION
      ================================================== */}

      {activeSession ? (
        <div className="attendance-card">
          {/* =================================================
              SESSION HEADER
          ================================================= */}

          <div className="session-header">
            <div>
              <span className="session-status active">● ACTIVE</span>

              <h2>Attendance Session #{activeSession.session.id}</h2>
            </div>

            <button
              className="danger-button"
              onClick={handleEndSession}
              disabled={ending}
            >
              {ending ? "Ending..." : "End Session"}
            </button>
          </div>

          {/* =================================================
              SESSION INFORMATION
          ================================================= */}

          <div className="session-information">
            <div className="session-info-item">
              <span>Session ID</span>

              <strong>#{activeSession.session.id}</strong>
            </div>

            <div className="session-info-item">
              <span>Status</span>

              <strong>{activeSession.session.status}</strong>
            </div>

            <div className="session-info-item">
              <span>Started At</span>

              <strong>
                {activeSession.session.started_at
                  ? new Date(activeSession.session.started_at).toLocaleString()
                  : "-"}
              </strong>
            </div>
          </div>

          {/* =================================================
              STATISTICS
          ================================================= */}

          <AttendanceStats
            totalStudents={activeSession.statistics.total_students}
            presentStudents={activeSession.statistics.present}
            absentStudents={activeSession.statistics.absent}
          />

          {/* =================================================
              FACE RECOGNITION
          ================================================= */}

          <FaceRecognition
            sessionId={activeSession.session.id}
            sessionStatus={activeSession.session.status}
            totalStudents={activeSession.statistics.total_students}
            presentStudents={activeSession.statistics.present}
            onRecognitionResult={handleRecognitionResult}
          />

          {/* =================================================
              ATTENDANCE TABLE
          ================================================= */}

          <AttendanceTable students={activeSession.students} />
        </div>
      ) : (
        /* ==================================================
           NO ACTIVE SESSION
        ================================================== */

        <div className="attendance-empty">
          <div className="empty-icon">📋</div>

          <h2>No Active Session</h2>

          <p>Create an attendance session to start taking attendance.</p>

          <button
            className="primary-button"
            onClick={handleCreateSession}
            disabled={creating}
          >
            {creating ? "Creating..." : "Create Attendance Session"}
          </button>
        </div>
      )}
    </div>
  );
}

export default Attendance;
