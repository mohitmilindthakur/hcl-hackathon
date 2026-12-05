import api from "./http.js";

export const fetchTransfers = () => api.get("/transfers");

export const startTransfer = (body) => api.post("/transfers", body);

export const verifyTransferOtp = (body) => api.post("/transfers/otp/verify", body);

export const resendTransferOtp = (challengeId) =>
  api.post("/transfers/otp/resend", { challengeId });
