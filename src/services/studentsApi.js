const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

async function handleResponse(response) {
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Something went wrong");
  }

  return data;
}

// ============================================================
// GET STUDENTS
// ============================================================

export async function getStudents() {
  const response = await fetch(`${API_BASE_URL}/api/students/`);

  return handleResponse(response);
}

// ============================================================
// CREATE STUDENT
// ============================================================

export async function createStudent(studentData) {
  const response = await fetch(`${API_BASE_URL}/api/students/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(studentData),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Failed to create student");
  }

  return data;
}

// ============================================================
// FACE ENROLLMENT
// ============================================================

export async function enrollStudentFace(studentId, images) {
  const formData = new FormData();

  images.forEach((image) => {
    formData.append("files", image);
  });

  const response = await fetch(
    `${API_BASE_URL}/api/students/${studentId}/face-embeddings`,
    {
      method: "POST",
      body: formData,
    },
  );

  let data;

  try {
    data = await response.json();
  } catch {
    throw new Error("Invalid response received from server.");
  }

  // ========================================================
  // HTTP ERROR
  // ========================================================

  if (!response.ok) {
    throw new Error(
      data.message || data.detail || "Face enrollment request failed.",
    );
  }

  // ========================================================
  // BUSINESS LOGIC ERROR
  // ========================================================

  if (data.success !== true || data.enrollment_completed !== true) {
    const message = data.message || "Face enrollment was rejected.";

    const error = new Error(message);

    // Keep complete backend response
    // so the UI can use failed_images etc.
    error.data = data;

    throw error;
  }

  // ========================================================
  // SUCCESS
  // ========================================================

  return data;
}
