const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

async function request(path, options = {}) {
  const token = localStorage.getItem("token");
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  if (res.status === 204) return null;

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(data?.error || `Erreur ${res.status}`);
  }
  return data;
}

export const api = {
  // Bible
  getVersions: () => request("/bible/versions"),
  getBooks: () => request("/bible/books"),
  getChapter: (versionCode, bookCode, chapterNumber) =>
    request(`/bible/${versionCode}/${bookCode}/${chapterNumber}`),
  getChaptersCount: (bookCode) => request(`/bible/${bookCode}/chapters-count`),

  // Daily
  getToday: () => request("/daily/today"),
  getHistory: (limit = 30) => request(`/daily/history?limit=${limit}`),

  // Auth
  login: (email, password) =>
    request("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }),
  me: () => request("/auth/me"),

  // Admin - daily content
  adminGetAllDaily: () => request("/daily/admin/all"),
  adminCreateDaily: (payload) =>
    request("/daily/admin", { method: "POST", body: JSON.stringify(payload) }),
  adminUpdateDaily: (id, payload) =>
    request(`/daily/admin/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  adminDeleteDaily: (id) => request(`/daily/admin/${id}`, { method: "DELETE" }),

  // Admin - collaborateurs (pasteurs)
  adminGetUsers: () => request("/admin/users"),
  adminCreateUser: (payload) =>
    request("/admin/users", { method: "POST", body: JSON.stringify(payload) }),
  adminDeleteUser: (id) => request(`/admin/users/${id}`, { method: "DELETE" }),

  // Admin - stats & versions
  adminStats: () => request("/admin/stats"),
  adminGetVersions: () => request("/admin/versions"),
  adminCreateVersion: (payload) =>
    request("/admin/versions", { method: "POST", body: JSON.stringify(payload) }),
  adminToggleVersion: (id, active) =>
    request(`/admin/versions/${id}`, { method: "PATCH", body: JSON.stringify({ active }) }),
  adminImportVerses: (payload) =>
    request("/admin/verses/import", { method: "POST", body: JSON.stringify(payload) }),

  // Programmes (vidéo / audio)
  getPrograms: (topic) => request(`/programs${topic ? `?topic=${encodeURIComponent(topic)}` : ""}`),
  getProgramTopics: () => request("/programs/topics"),
  adminGetAllPrograms: () => request("/programs/admin/all"),
  adminCreateProgram: (payload) =>
    request("/programs/admin", { method: "POST", body: JSON.stringify(payload) }),
  adminUpdateProgram: (id, payload) =>
    request(`/programs/admin/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  adminDeleteProgram: (id) => request(`/programs/admin/${id}`, { method: "DELETE" }),
};
