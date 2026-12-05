import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { transferApi } from "../services/transferApi.js";
import { TRANSFER_CONFIG } from "../utils/transferUtils.js";

function createIdempotencyKey() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `IDEM-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

// Async Thunks (delegating to replaceable transferApi service)

export const fetchFundTransferData = createAsyncThunk(
  "fundTransfer/fetchData",
  async (_, { rejectWithValue }) => {
    try {
      const session = await transferApi.getSession();
      if (!session.isLoggedIn || !session.customer) {
        return {
          customer: null,
          beneficiaries: [],
          availableBalance: 0,
          transactions: [],
        };
      }

      const [beneficiaryData, balanceData, txnData] = await Promise.all([
        transferApi.getBeneficiaries(),
        transferApi.getBalance(),
        transferApi.getTransactions(),
      ]);

      return {
        customer: session.customer,
        beneficiaries: beneficiaryData.beneficiaries || [],
        availableBalance: Number(balanceData.availableBalance || 0),
        transactions: txnData.transactions || [],
      };
    } catch (err) {
      return rejectWithValue(err.message || "Failed to load account details.");
    }
  },
);

export const initiateTransferAndOtp = createAsyncThunk(
  "fundTransfer/initiateAndOtp",
  async ({ beneficiaryId, amount, remarks, otpMode }, { rejectWithValue }) => {
    try {
      const initiateRes = await transferApi.initiateTransfer({
        beneficiaryId,
        amount,
        remarks,
      });

      const otpRes = await transferApi.sendOTP({
        transferId: initiateRes.transferId,
        otpMode,
      });

      return {
        transferId: initiateRes.transferId,
        idempotencyKey: createIdempotencyKey(),
        otpSession: {
          otpReference: otpRes.otpReference,
          demoOtp: otpRes.demoOtp || "",
          expiresAt: otpRes.expiresAt,
          nextResendAt: otpRes.nextResendAt,
          resendsRemaining: otpRes.resendsRemaining,
        },
      };
    } catch (err) {
      return rejectWithValue(
        err.message || "Unable to initiate fund transfer.",
      );
    }
  },
);

export const resendTransferOtp = createAsyncThunk(
  "fundTransfer/resendOtp",
  async ({ transferId, otpMode }, { rejectWithValue }) => {
    try {
      const otpRes = await transferApi.resendOTP({ transferId, otpMode });
      return {
        otpReference: otpRes.otpReference,
        demoOtp: otpRes.demoOtp || "",
        expiresAt: otpRes.expiresAt,
        nextResendAt: otpRes.nextResendAt,
        resendsRemaining: otpRes.resendsRemaining,
      };
    } catch (err) {
      return rejectWithValue(err.message || "Unable to resend OTP.");
    }
  },
);

export const submitOtpAndTransfer = createAsyncThunk(
  "fundTransfer/submitOtpAndTransfer",
  async (
    { transferId, otpReference, otp, idempotencyKey },
    { rejectWithValue },
  ) => {
    try {
      const verification = await transferApi.validateOTP({
        transferId,
        otpReference,
        otp,
      });

      if (
        !verification.success ||
        verification.verificationStatus !== "VERIFIED"
      ) {
        throw new Error("OTP verification failed.");
      }

      const executionRes = await transferApi.executeTransfer(
        { transferId, otpReference },
        idempotencyKey,
      );

      if (!executionRes.success || executionRes.status !== "SUCCESS") {
        throw new Error(
          executionRes.message || "Transfer could not be confirmed.",
        );
      }

      const [balanceData, txnData] = await Promise.all([
        transferApi.getBalance(),
        transferApi.getTransactions(),
      ]);

      return {
        result: executionRes,
        availableBalance: Number(balanceData.availableBalance || 0),
        transactions: txnData.transactions || [],
      };
    } catch (err) {
      return rejectWithValue(err.message || "Transfer failed.");
    }
  },
);

export const cancelPendingTransfer = createAsyncThunk(
  "fundTransfer/cancel",
  async (transferId, { rejectWithValue }) => {
    try {
      await transferApi.cancelTransfer(transferId);
      return { transferId };
    } catch (err) {
      return rejectWithValue(err.message || "Unable to cancel transfer.");
    }
  },
);

const initialOtpSession = {
  otpReference: "",
  demoOtp: "",
  expiresAt: 0,
  nextResendAt: 0,
  resendsRemaining: TRANSFER_CONFIG.MAX_OTP_RESENDS,
};

const initialState = {
  customer: null,
  beneficiaries: [],
  availableBalance: 0,
  transactions: [],
  stage: "FORM", // "FORM" | "OTP" | "CONFIRMATION"
  transferId: "",
  idempotencyKey: "",
  otpSession: initialOtpSession,
  result: null,
  loading: false,
  error: "",
  infoMessage: "",
};

function handlePending(state) {
  state.loading = true;
  state.error = "";
  state.infoMessage = "";
}

function handleRejected(state, action) {
  state.loading = false;
  state.error = action.payload || action.error?.message || "Request failed.";
}

const fundTransferSlice = createSlice({
  name: "fundTransfer",
  initialState,
  reducers: {
    resetTransferFlow(state) {
      state.stage = "FORM";
      state.transferId = "";
      state.idempotencyKey = "";
      state.otpSession = initialOtpSession;
      state.result = null;
      state.error = "";
      state.infoMessage = "";
    },
    setErrorMessage(state, action) {
      state.error = action.payload || "";
    },
    clearFeedback(state) {
      state.error = "";
      state.infoMessage = "";
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchFundTransferData.pending, handlePending)
      .addCase(fetchFundTransferData.fulfilled, (state, action) => {
        state.loading = false;
        state.customer = action.payload.customer;
        state.beneficiaries = action.payload.beneficiaries;
        state.availableBalance = action.payload.availableBalance;
        state.transactions = action.payload.transactions;
      })
      .addCase(fetchFundTransferData.rejected, handleRejected)

      .addCase(initiateTransferAndOtp.pending, handlePending)
      .addCase(initiateTransferAndOtp.fulfilled, (state, action) => {
        state.loading = false;
        state.transferId = action.payload.transferId;
        state.idempotencyKey = action.payload.idempotencyKey;
        state.otpSession = action.payload.otpSession;
        state.stage = "OTP";
      })
      .addCase(initiateTransferAndOtp.rejected, handleRejected)

      .addCase(resendTransferOtp.pending, handlePending)
      .addCase(resendTransferOtp.fulfilled, (state, action) => {
        state.loading = false;
        state.otpSession = action.payload;
        state.infoMessage = "A new OTP has been sent.";
      })
      .addCase(resendTransferOtp.rejected, handleRejected)

      .addCase(submitOtpAndTransfer.pending, handlePending)
      .addCase(submitOtpAndTransfer.fulfilled, (state, action) => {
        state.loading = false;
        state.result = action.payload.result;
        state.availableBalance = action.payload.availableBalance;
        state.transactions = action.payload.transactions;
        state.stage = "CONFIRMATION";
      })
      .addCase(submitOtpAndTransfer.rejected, handleRejected)

      .addCase(cancelPendingTransfer.pending, handlePending)
      .addCase(cancelPendingTransfer.fulfilled, (state) => {
        state.loading = false;
        state.stage = "FORM";
        state.transferId = "";
        state.idempotencyKey = "";
        state.otpSession = initialOtpSession;
        state.result = null;
        state.infoMessage = "Pending transfer was cancelled.";
      })
      .addCase(cancelPendingTransfer.rejected, handleRejected);
  },
});

export const { resetTransferFlow, setErrorMessage, clearFeedback } =
  fundTransferSlice.actions;

export default fundTransferSlice.reducer;
