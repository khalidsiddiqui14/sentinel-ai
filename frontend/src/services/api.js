import axios from "axios";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_BASE_URL ||
    "https://sentinel-ai-backend-a510.onrender.com",

  headers: {
    "Content-Type": "application/json",
  },

  // Render Free ko jagane me 50 sec lagta hai, isliye 120 sec rakha hai
  timeout: 120000,
});

// Attach JWT token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("access_token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Handle API responses and authentication errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Sirf tab logout karo jab sach me token galat ho, har 401 pe nahi
    // Agar login page pe hi hai to redirect mat karo - loop ho jayega
    if (error.response?.status === 401 && window.location.pathname !== "/login") {
      // Check karo ki ye login request to nahi hai - login me 401 aana normal hai (wrong password)
      const isAuthRequest = error.config?.url?.includes("/auth/login") || error.config?.url?.includes("/auth/register");
      if (!isAuthRequest) {
        localStorage.removeItem("access_token");
        localStorage.removeItem("user_role");
        window.location.href = "/login";
      }
    }

    return Promise.reject(error);
  }
);

export default api;