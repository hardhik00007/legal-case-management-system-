import axios from "axios";
import { clearSession } from "./auth";

/**
 * In dev, leave VITE_API_URL unset so requests are same-origin and Vite's proxy
 * forwards /api and /uploads to the Express server (fixes CORS & host mismatches).
 * For production, set VITE_API_URL to your API base (e.g. https://api.example.com).
 */
const baseURL =
  import.meta.env.VITE_API_URL !== undefined && import.meta.env.VITE_API_URL !== ""
    ? import.meta.env.VITE_API_URL
    : "";

const api = axios.create({
  baseURL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && localStorage.getItem("token")) {
      clearSession();
      window.location.assign("/login");
    }
    return Promise.reject(error);
  }
);

export default api;
