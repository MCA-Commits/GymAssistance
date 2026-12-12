/**
 * Axios API client configured for Django REST Framework + SimpleJWT.
 * Automatically attaches Bearer access tokens and refreshes expired tokens.
 */
import axios from "axios";

const API_BASE_URL = "http://127.0.0.1:8000/api";

const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach access token to every outgoing request if present
axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("fitzone_access");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Attempt silent JWT refresh on 401 Unauthorized
axiosClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !originalRequest.url?.includes("/auth/login/") &&
      !originalRequest.url?.includes("/auth/refresh/")
    ) {
      originalRequest._retry = true;
      const refresh = localStorage.getItem("fitzone_refresh");
      if (refresh) {
        try {
          const { data } = await axios.post(`${API_BASE_URL}/auth/refresh/`, {
            refresh,
          });
          localStorage.setItem("fitzone_access", data.access);
          originalRequest.headers.Authorization = `Bearer ${data.access}`;
          return axiosClient(originalRequest);
        } catch {
          localStorage.removeItem("fitzone_access");
          localStorage.removeItem("fitzone_refresh");
        }
      }
    }
    return Promise.reject(error);
  }
);

export default axiosClient;
