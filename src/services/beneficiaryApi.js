import api from "./http.js";

export const fetchBanks = () => api.get("/beneficiaries/banks");

export const fetchBeneficiaries = () => api.get("/beneficiaries");

export const startBeneficiaryCreate = (body) => api.post("/beneficiaries", body);

export const startBeneficiaryUpdate = (id, body) => api.patch(`/beneficiaries/${id}`, body);

export const setBeneficiaryStatus = (id, status) =>
  api.patch(`/beneficiaries/${id}/status`, { status });

export const deleteBeneficiary = (id) => api.delete(`/beneficiaries/${id}`);

export const verifyBeneficiaryOtp = (body) => api.post("/beneficiaries/otp/verify", body);

export const resendBeneficiaryOtp = (challengeId) =>
  api.post("/beneficiaries/otp/resend", { challengeId });

export function toCreatePayload(values) {
  return {
    accountNumber: values.accountNumber.trim(),
    bankName: values.bankName.trim(),
    ifsc: values.ifsc.trim().toUpperCase(),
    nickname: values.nickname.trim(),
    transferLimit: Number(values.transferLimit),
  };
}

export function toUpdatePayload(values) {
  return {
    nickname: values.nickname.trim(),
    transferLimit: Number(values.transferLimit),
  };
}
