const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, "") ||
  "http://localhost:8080/api";

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  const contentType = response.headers.get("content-type") || "";
  const payload = contentType.includes("application/json")
    ? await response.json()
    : null;

  if (!response.ok) {
    const error = new Error(payload?.message || "Nao foi possivel concluir a requisicao.");
    error.status = response.status;
    error.payload = payload;
    throw error;
  }

  return payload;
}

function withAuth(token) {
  return {
    Authorization: `Bearer ${token}`,
  };
}

export const api = {
  register: (body) =>
    request("/auth/register", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  login: (body) =>
    request("/auth/login", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  getCurrentUser: (token) =>
    request("/users/me", {
      headers: withAuth(token),
    }),
  getTodayWorkout: (token) =>
    request("/workouts/today", {
      headers: withAuth(token),
    }),
  completeTodayWorkout: (token) =>
    request("/workouts/today/complete", {
      method: "POST",
      headers: withAuth(token),
    }),
  getCycleStatus: (token) =>
    request("/workouts/cycle", {
      headers: withAuth(token),
    }),
  getWorkoutByDay: (token, dayNumber) =>
    request(`/workouts/days/${dayNumber}`, {
      headers: withAuth(token),
    }),
};

export { API_BASE_URL };
