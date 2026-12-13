import axios from "axios";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_BASE_URL ||
    "https://sentinel-ai-backend-a510.onrender.com",
  headers: { "Content-Type": "application/json" },
  // Render Free ko jagane me 50 sec lagta hai
  timeout: 120000,
});

export function clearSession() {
  localStorage.removeItem("access_token");
  localStorage.removeItem("user_role");
}

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("access_token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || "";
    const isAuthRequest =
      url.includes("/auth/login") || url.includes("/auth/register");

    // Galat/expire token: logout. Login ka 401 (wrong password) ignore.
    if (
      error.response?.status === 401 &&
      !isAuthRequest &&
      window.location.pathname !== "/login"
    ) {
      clearSession();
      window.location.href = "/login";
    }

    return Promise.reject(error);
  }
);

export default api;