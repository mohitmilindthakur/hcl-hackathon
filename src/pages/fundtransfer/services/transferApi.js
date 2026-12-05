import {
  TRANSFER_CONFIG,
  fromPaise,
  isValidAccountNumber,
  isValidEmail,
  isValidMobile,
  toPaise,
  validateAmount,
  validateOtpFormat,
  validateRemarks,
} from "../utils/transferUtils.js";

export { TRANSFER_CONFIG };

// Replaceable API configuration:
// When backend endpoints are ready, set USE_MOCK_API = false and configure API_BASE_URL.
const API_CONFIG = {
  USE_MOCK_API: true,
  BASE_URL: "/api/v1/fund-transfer",
};

async function apiRequest(endpoint, { method = "GET", body, headers = {} } = {}) {
  const response = await fetch(`${API_CONFIG.BASE_URL}${endpoint}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || `Request failed (${response.status})`);
  }
  return data;
}

function generateSixDigitOtp() {
  const array = new Uint32Array(1);
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    crypto.getRandomValues(array);
    return String(100000 + (array[0] % 900000));
  }
  return String(Math.floor(100000 + Math.random() * 900000));
}

function generateId(prefix) {
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  const ts = Date.now().toString(36).toUpperCase();
  return `${prefix}-${ts}-${rand}`;
}

function delay(ms = 120) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function createInitialMockDb() {
  return {
    isLoggedIn: true,
    customer: {
      customerId: "CUST-1001",
      name: "Naveen Kumar",
      accountNumber: "100100200301",
      availableBalance: 75000.0,
      mobile: "+919876543210",
      email: "naveenkumar@gmail.com",
    },
    beneficiaries: [
      {
        beneficiaryId: "BEN-101",
        customerId: "CUST-1001",
        beneficiaryName: "Chowdeshwar",
        accountNumber: "200450678901",
        bankName: "State Bank of India",
        ifscCode: "SBIN0001234",
        balance: 18500.0,
        status: "ACTIVE",
      },
      {
        beneficiaryId: "BEN-102",
        customerId: "CUST-1001",
        beneficiaryName: "Sneha Iyer",
        accountNumber: "300890123456",
        bankName: "HDFC Bank",
        ifscCode: "HDFC0000456",
        balance: 32000.0,
        status: "ACTIVE",
      },
      {
        beneficiaryId: "BEN-103",
        customerId: "CUST-1001",
        beneficiaryName: "Vikram Patel",
        accountNumber: "400112233445",
        bankName: "ICICI Bank",
        ifscCode: "ICIC0000789",
        balance: 12000.0,
        status: "ACTIVE",
      },
    ],
    transfers: {},
    otpRecords: {},
    processedIdempotencyKeys: {},
    transactions: [],
  };
}

// In-memory mock store (no localStorage)
let mockDb = createInitialMockDb();

function requireLoggedInCustomer(db) {
  if (!db.isLoggedIn || !db.customer) {
    throw new Error("Customer is not logged in. Please sign in to continue.");
  }
  return db.customer;
}

function getAuthorizedTransfer(db, transferId) {
  const customer = requireLoggedInCustomer(db);
  const transfer = db.transfers[transferId];
  if (!transfer || transfer.customerId !== customer.customerId) {
    throw new Error("Transfer request not found.");
  }
  return { customer, transfer };
}

function findValidBeneficiary(db, customer, beneficiaryId) {
  const beneficiary = db.beneficiaries.find(
    (b) =>
      String(b.beneficiaryId) === String(beneficiaryId) &&
      b.customerId === customer.customerId,
  );
  if (!beneficiary) {
    throw new Error("Selected beneficiary does not exist for your account.");
  }
  if (!isValidAccountNumber(beneficiary.accountNumber)) {
    throw new Error("Beneficiary has an invalid destination account number.");
  }
  if (beneficiary.status && beneficiary.status !== "ACTIVE") {
    throw new Error("Selected beneficiary account is inactive.");
  }
  return beneficiary;
}

function validateOtpTarget(customer, otpMode) {
  if (otpMode !== "SMS" && otpMode !== "EMAIL") {
    throw new Error("Please select SMS or Email as the OTP mode.");
  }
  const destination = otpMode === "SMS" ? customer.mobile : customer.email;
  const valid =
    otpMode === "SMS" ? isValidMobile(destination) : isValidEmail(destination);

  if (!valid) {
    throw new Error(
      otpMode === "SMS"
        ? "No valid registered mobile number found for SMS OTP."
        : "No valid registered email address found for Email OTP.",
    );
  }
  return destination;
}

function issueOtpForTransfer({ db, customer, transfer, otpMode, resendCount }) {
  const destination = validateOtpTarget(customer, otpMode);
  const now = Date.now();
  const code = generateSixDigitOtp();
  const otpReference = generateId("OTP");
  const expiresAt = now + TRANSFER_CONFIG.OTP_EXPIRY_SECONDS * 1000;
  const nextResendAt = now + TRANSFER_CONFIG.OTP_RESEND_COOLDOWN_SECONDS * 1000;

  db.otpRecords[otpReference] = {
    otpReference,
    transferId: transfer.transferId,
    customerId: customer.customerId,
    otpMode,
    destination,
    code,
    deliveryStatus: "SENT",
    createdAt: now,
    expiresAt,
    nextResendAt,
    resendCount,
    attempts: 0,
    verified: false,
    expired: false,
  };

  transfer.status = "OTP_SENT";
  transfer.activeOtpReference = otpReference;
  transfer.otpVerified = false;

  return {
    otpReference,
    otpMode,
    deliveryStatus: "SENT",
    destination,
    expiresAt,
    nextResendAt,
    resendsRemaining: Math.max(
      0,
      TRANSFER_CONFIG.MAX_OTP_RESENDS - resendCount,
    ),
    demoOtp: code,
  };
}

export const transferApi = {
  // Helper for tests to reset in-memory state
  resetMockState() {
    mockDb = createInitialMockDb();
  },

  // FT01: Session info
  async getSession() {
    if (!API_CONFIG.USE_MOCK_API) {
      return apiRequest("/session");
    }
    await delay(50);
    return {
      isLoggedIn: Boolean(mockDb.isLoggedIn),
      customer: mockDb.isLoggedIn ? { ...mockDb.customer } : null,
    };
  },

  // FT01: View Beneficiaries
  async getBeneficiaries() {
    if (!API_CONFIG.USE_MOCK_API) {
      return apiRequest("/beneficiaries");
    }
    await delay();
    const customer = requireLoggedInCustomer(mockDb);
    return {
      beneficiaries: mockDb.beneficiaries
        .filter((b) => b.customerId === customer.customerId)
        .map((b) => ({ ...b })),
    };
  },

  // FT06: Check Account Balance
  async getBalance() {
    if (!API_CONFIG.USE_MOCK_API) {
      return apiRequest("/balance");
    }
    await delay();
    const customer = requireLoggedInCustomer(mockDb);
    return {
      accountNumber: customer.accountNumber,
      availableBalance: customer.availableBalance,
    };
  },

  // FT22: View Transaction History
  async getTransactions() {
    if (!API_CONFIG.USE_MOCK_API) {
      return apiRequest("/transactions");
    }
    await delay();
    const customer = requireLoggedInCustomer(mockDb);
    const transactions = mockDb.transactions
      .filter((t) => t.customerId === customer.customerId)
      .map((t) => ({ ...t }))
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    return { transactions };
  },

  // FT02–FT06: Validate and initiate transfer
  async initiateTransfer({ beneficiaryId, amount, remarks }) {
    if (!API_CONFIG.USE_MOCK_API) {
      return apiRequest("/transfers/initiate", {
        method: "POST",
        body: { beneficiaryId, amount, remarks },
      });
    }
    await delay();
    const customer = requireLoggedInCustomer(mockDb);
    const beneficiary = findValidBeneficiary(mockDb, customer, beneficiaryId);

    const amountCheck = validateAmount(amount, customer.availableBalance);
    if (!amountCheck.valid) {
      throw new Error(amountCheck.error);
    }

    const remarksCheck = validateRemarks(remarks);
    if (!remarksCheck.valid) {
      throw new Error(remarksCheck.error);
    }

    const transferId = generateId("TRF");
    mockDb.transfers[transferId] = {
      transferId,
      customerId: customer.customerId,
      beneficiaryId: beneficiary.beneficiaryId,
      beneficiaryName: beneficiary.beneficiaryName,
      beneficiaryAccountNumber: beneficiary.accountNumber,
      amount: amountCheck.numericAmount,
      remarks: remarksCheck.value,
      status: "INITIATED",
      otpVerified: false,
      createdAt: new Date().toISOString(),
    };

    return {
      transferId,
      status: "INITIATED",
      beneficiaryName: beneficiary.beneficiaryName,
      amount: amountCheck.numericAmount,
    };
  },

  // FT07–FT09: Generate and send OTP
  async sendOTP({ transferId, otpMode }) {
    if (!API_CONFIG.USE_MOCK_API) {
      return apiRequest("/otp/send", {
        method: "POST",
        body: { transferId, otpMode },
      });
    }
    await delay();
    const { customer, transfer } = getAuthorizedTransfer(mockDb, transferId);

    if (transfer.status === "CANCELLED") {
      throw new Error("Cannot send OTP for a cancelled transfer.");
    }
    if (transfer.status === "EXECUTED") {
      throw new Error("Transfer has already been executed.");
    }

    return issueOtpForTransfer({
      db: mockDb,
      customer,
      transfer,
      otpMode,
      resendCount: 0,
    });
  },

  // FT10: Resend OTP with cooldown & resend limit
  async resendOTP({ transferId, otpMode }) {
    if (!API_CONFIG.USE_MOCK_API) {
      return apiRequest("/otp/resend", {
        method: "POST",
        body: { transferId, otpMode },
      });
    }
    await delay();
    const { customer, transfer } = getAuthorizedTransfer(mockDb, transferId);

    if (transfer.status === "CANCELLED") {
      throw new Error("Cannot resend OTP for a cancelled transfer.");
    }
    if (transfer.status === "EXECUTED") {
      throw new Error("Transfer has already been executed.");
    }

    const prevOtp = transfer.activeOtpReference
      ? mockDb.otpRecords[transfer.activeOtpReference]
      : null;

    const now = Date.now();
    if (prevOtp) {
      if (prevOtp.resendCount >= TRANSFER_CONFIG.MAX_OTP_RESENDS) {
        throw new Error(
          `Maximum OTP resend limit (${TRANSFER_CONFIG.MAX_OTP_RESENDS}) reached.`,
        );
      }
      if (now < prevOtp.nextResendAt) {
        const waitSeconds = Math.ceil((prevOtp.nextResendAt - now) / 1000);
        throw new Error(`Please wait ${waitSeconds}s before resending OTP.`);
      }
      prevOtp.expired = true;
    }

    return issueOtpForTransfer({
      db: mockDb,
      customer,
      transfer,
      otpMode,
      resendCount: prevOtp ? prevOtp.resendCount + 1 : 1,
    });
  },

  // Helper for expiring OTP in unit tests
  async expireOTP(otpReference) {
    const record = mockDb.otpRecords[otpReference];
    if (record) {
      record.expiresAt = Date.now() - 1000;
      record.expired = true;
    }
    return { expired: true };
  },

  // FT11–FT14: Validate OTP
  async validateOTP({ transferId, otpReference, otp }) {
    if (!API_CONFIG.USE_MOCK_API) {
      return apiRequest("/otp/validate", {
        method: "POST",
        body: { transferId, otpReference, otp },
      });
    }
    await delay();
    const { transfer } = getAuthorizedTransfer(mockDb, transferId);

    if (transfer.status === "CANCELLED") {
      throw new Error("This transfer has been cancelled.");
    }
    if (transfer.status === "EXECUTED") {
      throw new Error("This transfer has already been executed.");
    }

    const otpCheck = validateOtpFormat(otp);
    if (!otpCheck.valid) {
      throw new Error(otpCheck.error);
    }

    const record = mockDb.otpRecords[otpReference];
    if (
      !record ||
      record.transferId !== transferId ||
      transfer.activeOtpReference !== otpReference
    ) {
      throw new Error("Invalid OTP session. Please request a new OTP.");
    }

    if (record.expired || Date.now() > record.expiresAt) {
      record.expired = true;
      throw new Error("OTP has expired. Please request a new OTP.");
    }

    if (record.attempts >= TRANSFER_CONFIG.MAX_OTP_ATTEMPTS) {
      throw new Error("Maximum OTP attempts exceeded. Please request a new OTP.");
    }

    if (otpCheck.value !== record.code) {
      record.attempts += 1;
      const remaining = TRANSFER_CONFIG.MAX_OTP_ATTEMPTS - record.attempts;
      if (remaining <= 0) {
        throw new Error(
          "Invalid OTP. Maximum attempts reached — please request a new OTP.",
        );
      }
      throw new Error(
        `Invalid OTP. Please check and try again (${remaining} attempt${remaining === 1 ? "" : "s"} remaining).`,
      );
    }

    record.verified = true;
    transfer.otpVerified = true;
    transfer.status = "OTP_VERIFIED";

    return { success: true, verificationStatus: "VERIFIED" };
  },

  // FT15–FT21, FT23: Execute Fund Transfer atomically with rollback & idempotency
  async executeTransfer(
    { transferId, otpReference, simulateFailure = false },
    idempotencyKey,
  ) {
    if (!API_CONFIG.USE_MOCK_API) {
      return apiRequest("/transfers/execute", {
        method: "POST",
        body: { transferId, otpReference },
        headers: { "Idempotency-Key": idempotencyKey },
      });
    }
    await delay(180);
    const { customer, transfer } = getAuthorizedTransfer(mockDb, transferId);

    if (!idempotencyKey) {
      throw new Error("Idempotency key is required.");
    }
    if (mockDb.processedIdempotencyKeys[idempotencyKey]) {
      throw new Error(
        "Duplicate transfer prevented: this transfer request has already been processed.",
      );
    }
    if (transfer.status === "CANCELLED") {
      throw new Error("Cancelled transfers cannot be executed.");
    }
    if (transfer.status === "EXECUTED") {
      throw new Error(
        "Duplicate transfer prevented: this transfer has already been executed.",
      );
    }

    const otpRecord = mockDb.otpRecords[otpReference];
    if (
      !transfer.otpVerified ||
      transfer.status !== "OTP_VERIFIED" ||
      !otpRecord?.verified ||
      transfer.activeOtpReference !== otpReference
    ) {
      throw new Error("Transfer cannot execute without verified OTP.");
    }

    const beneficiary = findValidBeneficiary(
      mockDb,
      customer,
      transfer.beneficiaryId,
    );

    const senderBeforePaise = toPaise(customer.availableBalance);
    const beneficiaryBeforePaise = toPaise(beneficiary.balance ?? 0);
    const amountPaise = toPaise(transfer.amount);

    if (amountPaise <= 0 || senderBeforePaise < amountPaise) {
      throw new Error("Insufficient sender balance to complete transfer.");
    }

    try {
      // FT16: Debit sender account
      customer.availableBalance = fromPaise(senderBeforePaise - amountPaise);

      if (simulateFailure) {
        throw new Error(
          "Beneficiary bank gateway timed out during credit. Transaction rolled back.",
        );
      }

      // FT17: Credit beneficiary account
      beneficiary.balance = fromPaise(beneficiaryBeforePaise + amountPaise);

      // FT18: Verify updated balances
      if (
        toPaise(customer.availableBalance) !== senderBeforePaise - amountPaise ||
        toPaise(beneficiary.balance) !== beneficiaryBeforePaise + amountPaise
      ) {
        throw new Error("Balance verification mismatch. Rolling back transfer.");
      }

      // FT19: Save transaction
      const transactionId = generateId("TXN");
      const referenceNumber = generateId("REF");
      const timestamp = new Date().toISOString();

      const transactionRecord = {
        transactionId,
        referenceNumber,
        transferId,
        customerId: customer.customerId,
        beneficiaryId: beneficiary.beneficiaryId,
        beneficiaryName: beneficiary.beneficiaryName,
        beneficiaryAccountNumber: beneficiary.accountNumber,
        date: timestamp,
        amount: transfer.amount,
        type: "DEBIT",
        remarks: transfer.remarks || "Fund Transfer",
        status: "SUCCESS",
        balanceAfter: customer.availableBalance,
      };

      mockDb.transactions.push(transactionRecord);
      mockDb.processedIdempotencyKeys[idempotencyKey] = {
        transferId,
        transactionId,
        processedAt: timestamp,
      };
      transfer.status = "EXECUTED";
      transfer.executedAt = timestamp;
      transfer.transactionId = transactionId;
      transfer.referenceNumber = referenceNumber;

      return {
        success: true,
        status: "SUCCESS",
        transactionId,
        referenceNumber,
        date: timestamp,
        amount: transfer.amount,
        type: "DEBIT",
        remarks: transactionRecord.remarks,
        beneficiaryName: beneficiary.beneficiaryName,
        beneficiaryAccountNumber: beneficiary.accountNumber,
        senderBalanceBefore: fromPaise(senderBeforePaise),
        senderBalanceAfter: customer.availableBalance,
        beneficiaryBalanceAfter: beneficiary.balance,
      };
    } catch (err) {
      // FT21: Rollback balances on failure
      customer.availableBalance = fromPaise(senderBeforePaise);
      beneficiary.balance = fromPaise(beneficiaryBeforePaise);
      transfer.status = "FAILED";
      transfer.failureReason = err.message;
      throw err;
    }
  },

  // FT24: Cancel pending transfer
  async cancelTransfer(transferId) {
    if (!API_CONFIG.USE_MOCK_API) {
      return apiRequest(`/transfers/${transferId}/cancel`, { method: "POST" });
    }
    await delay();
    const { transfer } = getAuthorizedTransfer(mockDb, transferId);

    if (transfer.status === "EXECUTED") {
      throw new Error("Executed transfers cannot be cancelled.");
    }
    if (transfer.status === "CANCELLED") {
      throw new Error("Transfer is already cancelled.");
    }

    transfer.status = "CANCELLED";
    transfer.cancelledAt = new Date().toISOString();
    if (
      transfer.activeOtpReference &&
      mockDb.otpRecords[transfer.activeOtpReference]
    ) {
      mockDb.otpRecords[transfer.activeOtpReference].expired = true;
    }
    return { cancelled: true, transferId, status: "CANCELLED" };
  },
};
