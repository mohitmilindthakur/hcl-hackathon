import { request } from "./apiClient.js";

export function registerUser({ name, email, password }) {
  return request("/auth/register", {
    method: "POST",
    body: { name, email, password },
  });
}

export function loginUser({ customerId, password }) {
  return request("/auth/login", {
    method: "POST",
    body: { customerId, password },
  });
}

export function refreshSession(refreshToken) {
  return request("/auth/refresh", {
    method: "POST",
    body: { refreshToken },
  });
}

export function logoutSession(refreshToken) {
  return request("/auth/logout", {
    method: "POST",
    body: { refreshToken },
  });
}

export function fetchCurrentUser(accessToken) {
  return request("/auth/me", {
    method: "GET",
    accessToken,
  });
}

