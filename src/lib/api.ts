import axios from "axios";
import { useAuthStore } from "@/store/auth";

const backendBaseURL = (
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5201"
).replace(/\/$/, "");

export const api = axios.create({
  baseURL: `${backendBaseURL}/api/watchlab`,
});

// 每個請求自動帶上 JWT
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// token 失效（401/403）時自動登出
api.interceptors.response.use(
  (res) => res,
  (error) => {
    const status = error?.response?.status;
    if (status === 401 || status === 403) {
      useAuthStore.getState().clearToken();
    }
    return Promise.reject(error);
  }
);
