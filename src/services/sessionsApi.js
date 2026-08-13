const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

// ==========================================================
// GET ALL SESSION HISTORY
// ==========================================================

export async function getSessionHistory() {
  const token = localStorage.getItem("teacher_token");

  const response = await fetch(
    `${API_BASE_URL}/api/attendance/sessions/history`,
    {
      method: "GET",

      headers: {
        "Content-Type": "application/json",

        Authorization: `Bearer ${token}`,
      },
    },
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data?.detail || "Failed to load session history.",
    );
  }

  return data;
}

// ==========================================================
// GET SINGLE SESSION DETAILS
// ==========================================================

export async function getSessionDetails(sessionId) {
  const token = localStorage.getItem("teacher_token");

  const response = await fetch(
    `${API_BASE_URL}/api/attendance/sessions/${sessionId}`,
    {
      method: "GET",

      headers: {
        "Content-Type": "application/json",

        Authorization: `Bearer ${token}`,
      },
    },
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data?.detail || "Failed to load session details.",
    );
  }

  return data;
}