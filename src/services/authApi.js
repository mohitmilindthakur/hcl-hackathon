import api, { ApiError } from "./http.js";

export { ApiError };

export function registerUser({ name, email, password }) {
  return api.post("/auth/register", { name, email, password });
}

export function loginUser({ customerId, password }) {
  return api.post("/auth/login", { customerId, password });
}

export function refreshSession(refreshToken) {
  return api.post("/auth/refresh", { refreshToken });
}

export function logoutSession(refreshToken) {
  return api.post("/auth/logout", { refreshToken });
}

export function fetchCurrentUser() {
  return api.get("/auth/me");
}
