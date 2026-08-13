const API_BASE_URL = "http://127.0.0.1:8000";


// ============================================================
// RECOGNIZE FACES FOR ATTENDANCE
// ============================================================

export async function recognizeAttendance(
  sessionId,
  imageBlob
) {
  const token = localStorage.getItem("teacher_token");  
  const formData = new FormData();

  formData.append(
    "file",
    imageBlob,
    "attendance-frame.jpg"
  );

  const response = await fetch(
    `${API_BASE_URL}/api/attendance/sessions/${sessionId}/recognize`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    }
  );

  let data;

  try {
    data = await response.json();
  } catch {
    throw new Error(
      "Invalid response received from server."
    );
  }

  if (!response.ok) {
    throw new Error(
      data.detail ||
        data.message ||
        "Face recognition request failed."
    );
  }

  return data;
}