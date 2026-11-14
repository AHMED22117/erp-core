import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api",
});

export function clearSession() {
  localStorage.removeItem("access");
  localStorage.removeItem("refresh");
  localStorage.removeItem("role");
  localStorage.removeItem("username");
}

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("access");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const request = error.config;
    const excluded = ["/auth/login/", "/auth/refresh/"];
    if (
      error.response?.status !== 401 ||
      !request ||
      request._retry ||
      excluded.some((path) => request.url?.includes(path))
    ) {
      return Promise.reject(error);
    }

    const refresh = localStorage.getItem("refresh");
    if (!refresh) {
      clearSession();
      return Promise.reject(error);
    }

    request._retry = true;
    try {
      const { data } = await api.post("/auth/refresh/", { refresh });
      localStorage.setItem("access", data.access);
      request.headers.Authorization = `Bearer ${data.access}`;
      return api(request);
    } catch (refreshError) {
      clearSession();
      if (window.location.pathname !== "/login") {
        window.location.assign("/login");
      }
      return Promise.reject(refreshError);
    }
  },
);

export default api;
