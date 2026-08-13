const API_BASE_URL = "http://127.0.0.1:8000/api";


// ========================================================
// GET SESSION REPORT
// ========================================================

export async function getSessionReport(sessionId) {
  if (!sessionId) {
    throw new Error("Session ID is required.");
  }

  const token = localStorage.getItem("teacher_token");

  const response = await fetch(
    `${API_BASE_URL}/attendance/sessions/${sessionId}/report`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
    },
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data?.detail || "Failed to fetch attendance report.",
    );
  }

  return data;
}


// ========================================================
// DOWNLOAD CSV
// ========================================================

export async function downloadSessionReportCSV(sessionId) {
  if (!sessionId) {
    throw new Error("Session ID is required.");
  }

  const token = localStorage.getItem("teacher_token");

  const response = await fetch(
    `${API_BASE_URL}/attendance/sessions/${sessionId}/report/csv`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  if (!response.ok) {
    let message = "Failed to download CSV report.";

    try {
      const data = await response.json();

      message = data?.detail || message;
    } catch {
      // Ignore JSON parsing error
    }

    throw new Error(message);
  }

  const blob = await response.blob();

  const url = window.URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = url;

  link.download = `attendance-session-${sessionId}.csv`;

  document.body.appendChild(link);

  link.click();

  link.remove();

  window.URL.revokeObjectURL(url);
}


// ========================================================
// DOWNLOAD EXCEL
// ========================================================

export async function downloadSessionReportExcel(sessionId) {
  if (!sessionId) {
    throw new Error("Session ID is required.");
  }

  const token = localStorage.getItem("teacher_token");

  const response = await fetch(
    `${API_BASE_URL}/attendance/sessions/${sessionId}/report/excel`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  if (!response.ok) {
    let message = "Failed to download Excel report.";

    try {
      const data = await response.json();

      message = data?.detail || message;
    } catch {
      // Ignore JSON parsing error
    }

    throw new Error(message);
  }

  const blob = await response.blob();

  const url = window.URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = url;

  link.download = `attendance-session-${sessionId}.xlsx`;

  document.body.appendChild(link);

  link.click();

  link.remove();

  window.URL.revokeObjectURL(url);
}