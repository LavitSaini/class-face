const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

// ============================================================
// CREATE ATTENDANCE SESSION
// ============================================================

export async function createAttendanceSession() {
  const token = localStorage.getItem("teacher_token");
  const response = await fetch(`${API_BASE_URL}/api/attendance/sessions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  let data;

  try {
    data = await response.json();
  } catch {
    throw new Error("Invalid response received from server.");
  }

  if (!response.ok) {
    throw new Error(
      data.detail || data.message || "Failed to create attendance session.",
    );
  }

  return data;
}

// ============================================================
// GET ACTIVE ATTENDANCE SESSION
// ============================================================
export async function getActiveAttendanceSession() {
  const token = localStorage.getItem("teacher_token");

  const response = await fetch(
    `${API_BASE_URL}/api/attendance/sessions/active`,
    {
      method: "GET",

      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    const error = new Error(
      data?.detail ||
        "Failed to get active attendance session"
    );

    error.status = response.status;

    throw error;
  }

  return data;
}

// ============================================================
// END ATTENDANCE SESSION
// ============================================================

export async function endAttendanceSession(sessionId) {
  const token = localStorage.getItem("teacher_token");
  const response = await fetch(
    `${API_BASE_URL}/api/attendance/sessions/${sessionId}/end`,
    {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  let data;

  try {
    data = await response.json();
  } catch {
    throw new Error("Invalid response received from server.");
  }

  if (!response.ok) {
    throw new Error(
      data.detail || data.message || "Failed to end attendance session.",
    );
  }

  return data;
}
