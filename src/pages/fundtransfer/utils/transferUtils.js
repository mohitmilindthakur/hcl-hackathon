export const TRANSFER_CONFIG = {
  MAX_REMARKS_LENGTH: 100,
  OTP_LENGTH: 6,
  OTP_EXPIRY_SECONDS: 90,
  OTP_RESEND_COOLDOWN_SECONDS: 30,
  MAX_OTP_RESENDS: 3,
  MAX_OTP_ATTEMPTS: 3,
};

// Currency & formatting helpers

export function toPaise(amount) {
  return Math.round(Number(amount) * 100);
}

export function fromPaise(paise) {
  return Number((paise / 100).toFixed(2));
}

export function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(Number(value || 0));
}

export function formatDateTime(iso) {
  if (!iso) return "-";
  return new Date(iso).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export function formatCountdown(totalSeconds) {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function maskAccountNumber(accountNumber) {
  const str = String(accountNumber || "");
  if (str.length <= 4) return str;
  return `****${str.slice(-4)}`;
}

export function maskMobile(mobile) {
  const str = String(mobile || "");
  if (str.length <= 4) return str;
  return `${str.slice(0, 3)}******${str.slice(-4)}`;
}

export function maskEmail(email) {
  const [user, domain] = String(email || "").split("@");
  if (!user || !domain) return email || "";
  return `${user.slice(0, 2)}${"*".repeat(Math.max(2, user.length - 2))}@${domain}`;
}

// Validation helpers (reused by UI and API)

export function isValidAccountNumber(accountNumber) {
  return /^\d{9,18}$/.test(String(accountNumber || "").trim());
}

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || "").trim());
}

export function isValidMobile(mobile) {
  return /^\+?[1-9]\d{9,14}$/.test(String(mobile || "").replace(/[\s-]/g, ""));
}

function hasControlCharacters(text) {
  for (let i = 0; i < text.length; i += 1) {
    const code = text.charCodeAt(i);
    if ((code < 32 && code !== 9 && code !== 10 && code !== 13) || code === 127) {
      return true;
    }
  }
  return false;
}

export function sanitizeDigits(value, maxLength) {
  const digits = String(value ?? "").replace(/\D/g, "");
  return typeof maxLength === "number" ? digits.slice(0, maxLength) : digits;
}

export function sanitizeAmountInput(value) {
  const cleaned = String(value ?? "").replace(/[^\d.]/g, "");
  if (!cleaned) return "";
  const dotIndex = cleaned.indexOf(".");
  if (dotIndex === -1) return cleaned;
  const intPart = cleaned.slice(0, dotIndex);
  const decPart = cleaned.slice(dotIndex + 1).replace(/\./g, "").slice(0, 2);
  if (!intPart) return decPart ? `0.${decPart}` : "0.";
  return `${intPart}.${decPart}`;
}

export function validateAmount(amount, availableBalance) {
  const amountStr = String(amount ?? "").trim();
  if (!amountStr) {
    return { valid: false, error: "Transfer amount is required." };
  }
  if (!/^\d+(\.\d{1,2})?$/.test(amountStr)) {
    return {
      valid: false,
      error: "Enter a valid positive amount with up to two decimal places.",
    };
  }
  const numericAmount = Number(amountStr);
  if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
    return { valid: false, error: "Transfer amount must be greater than zero." };
  }
  if (toPaise(numericAmount) > toPaise(availableBalance)) {
    return {
      valid: false,
      error: `Insufficient account balance. Available balance is ${formatCurrency(availableBalance)}.`,
    };
  }
  return { valid: true, numericAmount: fromPaise(toPaise(numericAmount)) };
}

export function validateRemarks(remarks) {
  const safeRemarks = String(remarks ?? "");
  if (safeRemarks.length > TRANSFER_CONFIG.MAX_REMARKS_LENGTH) {
    return {
      valid: false,
      error: `Remarks cannot exceed ${TRANSFER_CONFIG.MAX_REMARKS_LENGTH} characters.`,
    };
  }
  if (hasControlCharacters(safeRemarks)) {
    return { valid: false, error: "Remarks contain invalid control characters." };
  }
  return { valid: true, value: safeRemarks.trim() };
}

export function validateOtpFormat(otp) {
  const cleanOtp = String(otp ?? "").trim();
  if (!cleanOtp) {
    return { valid: false, error: "Please enter the OTP." };
  }
  if (!new RegExp(`^\\d{${TRANSFER_CONFIG.OTP_LENGTH}}$`).test(cleanOtp)) {
    return {
      valid: false,
      error: `OTP must be a ${TRANSFER_CONFIG.OTP_LENGTH}-digit number.`,
    };
  }
  return { valid: true, value: cleanOtp };
}
