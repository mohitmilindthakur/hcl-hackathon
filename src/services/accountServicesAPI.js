import { request } from "./apiClient.js";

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
