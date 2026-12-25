import axios from "axios";

// À VÉRIFIER avec les app.use(...) de votre server.js
export const R = {
  auth: "/api/auth", rooms: "/api/rooms", devices: "/api/devices",
  measurements: "/api/measurements", alerts: "/api/alerts",
  users: "/api/users", admin: "/api/admin",
};

const api = axios.create({ timeout: 10000 });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use((r) => r, (error) => {
  if (error.response?.status === 401 && !error.config.url.startsWith(R.auth)) {
    localStorage.clear();
    window.location.assign("/login");
  }
  return Promise.reject(error);
});

export const errorText = (e) => {
  const d = e.response?.data;
  if (d?.message) return [d.message, d.error].filter(Boolean).join(" — ");
  return e.response
    ? `Erreur ${e.response.status} : vérifiez que le backend tourne et les routes de api.js.`
    : "Le serveur ne répond pas.";
};

export default api;
