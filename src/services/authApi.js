const DEFAULT_API_BASE_URL = "http://localhost:5000/api/v1";

export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || DEFAULT_API_BASE_URL
).replace(/\/+$/, "");

/**
 * Represents an error returned by the backend API or a network failure.
 */
export class ApiError extends Error {
  constructor(message, { status = 0, code = "NETWORK_ERROR", details = [] } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

async function request(path, { method = "GET", body, accessToken } = {}) {
  const headers = {};
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError("Unable to reach the server. Please check your connection.");
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok || !payload?.success) {
    const errorInfo = payload?.error || {};
    throw new ApiError(
      errorInfo.message || `Request failed with status ${response.status}`,
      {
        status: response.status,
        code: errorInfo.code || "REQUEST_FAILED",
        details: Array.isArray(errorInfo.details) ? errorInfo.details : [],
      },
    );
  }

  return payload.data;
}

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

export function fetchDashboardSummary(accessToken) {
  return request("/dashboard/summary", { accessToken });
}

export function fetchDashboardTransactions(
  accessToken,
  { page = 1, limit = 10, accountId } = {},
) {
  const query = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  if (accountId !== undefined) {
    query.set("accountId", String(accountId));
  }

  return request(`/dashboard/transactions?${query}`, { accessToken });
}

export function fetchPersonalizedContent(accessToken) {
  return request("/customers/me/personalized-content?type=offer", {
    accessToken,
  });
}
