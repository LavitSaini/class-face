const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

export const registerTeacher = async (teacherData) => {
  const response = await fetch(`${API_BASE_URL}/api/auth/teachers/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(teacherData),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Teacher registration failed");
  }

  return data;
};

export const loginTeacher = async (loginData) => {
  const response = await fetch(`${API_BASE_URL}/api/auth/teachers/login`, {
    method: "POST",

    headers: {
      "Content-Type": "application/json",
    },

    body: JSON.stringify({
      email: loginData.email,
      password: loginData.password,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Teacher login failed");
  }

  return data;
};

export const getCurrentTeacher = async (token) => {
  const response = await fetch(`${API_BASE_URL}/api/auth/teachers/me`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Unable to fetch teacher profile");
  }

  return data;
};
