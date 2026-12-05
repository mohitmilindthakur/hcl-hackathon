import api from "./http.js";

export const fetchDashboardSummary = () => api.get("/dashboard/summary");

export const fetchDashboardTransactions = (params) =>
  api.get("/dashboard/transactions", { params });

export const fetchOffers = () =>
  api.get("/customers/me/personalized-content", { params: { type: "offer" } });
