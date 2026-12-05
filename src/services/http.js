import axios from "axios";

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1"
).replace(/\/+$/, "");

const SESSION_KEY = "hcl_auth_session";

export class ApiError extends Error {
  constructor(message, { status = 0, code = "NETWORK_ERROR", details = [] } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

function readAccessToken() {
  try {
    const session = JSON.parse(window.localStorage.getItem(SESSION_KEY) || "null");
    return session?.tokens?.accessToken || "";
  } catch {
    return "";
  }
}

const api = axios.create({ baseURL: API_BASE_URL });

api.interceptors.request.use((config) => {
  const token = readAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => {
    const payload = response.data;
    if (!payload?.success) {
      const info = payload?.error || {};
      throw new ApiError(info.message || "Request failed", {
        status: response.status,
        code: info.code || "REQUEST_FAILED",
        details: Array.isArray(info.details) ? info.details : [],
      });
    }
    return payload.data;
  },
  (error) => {
    if (error instanceof ApiError) {
      return Promise.reject(error);
    }
    const info = error.response?.data?.error || {};
    const offline = !error.response;
    return Promise.reject(
      new ApiError(
        info.message ||
          (offline
            ? "Unable to reach the server. Please check your connection."
            : `Request failed with status ${error.response.status}`),
        {
          status: error.response?.status || 0,
          code: info.code || (offline ? "NETWORK_ERROR" : "REQUEST_FAILED"),
          details: Array.isArray(info.details) ? info.details : [],
        },
      ),
    );
  },
);

export default api;
