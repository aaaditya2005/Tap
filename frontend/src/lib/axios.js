import axios from "axios";

const rawBackendUrl = import.meta.env.VITE_BACKEND_URL;
const cleanedBackendUrl = rawBackendUrl ? rawBackendUrl.replace(/\/$/, "") : "";

export const axiosInstance = axios.create({
  baseURL: cleanedBackendUrl
    ? `${cleanedBackendUrl}/api`
    : (import.meta.env.MODE === "development" ? "http://localhost:5001/api" : "/api"),
  withCredentials: true,
});
