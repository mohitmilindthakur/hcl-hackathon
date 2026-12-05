import { useCallback, useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  FormControlLabel,
  MenuItem,
  Paper,
  Radio,
  RadioGroup,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
} from "@mui/material";

import TransactionHistory from "./components/TransactionHistory";
import {
  cancelPendingTransfer,
  clearFeedback,
  fetchFundTransferData,
  initiateTransferAndOtp,
  resendTransferOtp,
  resetTransferFlow,
  setErrorMessage,
  submitOtpAndTransfer,
} from "./store/fundTransferSlice";
import {
  TRANSFER_CONFIG,
  formatCountdown,
  formatCurrency,
  isValidAccountNumber,
  maskAccountNumber,
  maskEmail,
  maskMobile,
  sanitizeAmountInput,
  sanitizeDigits,
  validateAmount,
  validateOtpFormat,
  validateRemarks,
} from "./utils/transferUtils";

function SummaryRow({ label, value, bold = false, color }) {
  return (
    <Stack direction="row" justifyContent="space-between">
      <Typography color="text.secondary">{label}</Typography>
      <Typography fontWeight={bold ? 700 : 400} color={color}>
        {value}
      </Typography>
    </Stack>
  );
}

export default function FundTransferPage() {
  const dispatch = useDispatch();
  const {
    customer,
    beneficiaries,
    availableBalance: balance,
    transactions,
    stage,
    transferId,
    idempotencyKey,
    otpSession,
    result,
    loading,
    error,
    infoMessage,
  } = useSelector((state) => state.fundTransfer);

  const [activeTab, setActiveTab] = useState(0);

  // Controlled form inputs
  const [beneficiaryId, setBeneficiaryId] = useState("");
  const [amount, setAmount] = useState("");
  const [remarks, setRemarks] = useState("");
  const [otpMode, setOtpMode] = useState("EMAIL");
  const [otp, setOtp] = useState("");
  const [nowMs, setNowMs] = useState(() => Date.now());

  const selectedBeneficiary = useMemo(
    () =>
      beneficiaries.find(
        (b) => String(b.beneficiaryId) === String(beneficiaryId),
      ) || null,
    [beneficiaries, beneficiaryId],
  );

  const resetForm = useCallback(() => {
    setBeneficiaryId("");
    setAmount("");
    setRemarks("");
    setOtpMode("EMAIL");
    setOtp("");
    dispatch(resetTransferFlow());
  }, [dispatch]);

  useEffect(() => {
    dispatch(fetchFundTransferData());
  }, [dispatch]);

  // Countdown tick for OTP expiry & resend cooldown (FT10, FT14)
  useEffect(() => {
    if (stage !== "OTP") return undefined;
    const interval = setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => clearInterval(interval);
  }, [stage]);

  const otpSecondsLeft = Math.max(
    0,
    Math.ceil((otpSession.expiresAt - nowMs) / 1000),
  );
  const resendCooldownLeft = Math.max(
    0,
    Math.ceil((otpSession.nextResendAt - nowMs) / 1000),
  );
  const isOtpExpired =
    stage === "OTP" && otpSession.expiresAt > 0 && otpSecondsLeft <= 0;

  function validateTransferForm() {
    if (!customer) {
      dispatch(setErrorMessage("Please sign in to proceed with a fund transfer."));
      return false;
    }
    if (!beneficiaryId || !selectedBeneficiary) {
      dispatch(setErrorMessage("Please select a valid beneficiary."));
      return false;
    }
    if (!isValidAccountNumber(selectedBeneficiary.accountNumber)) {
      dispatch(
        setErrorMessage(
          "Selected beneficiary has an invalid destination account number.",
        ),
      );
      return false;
    }

    const amountCheck = validateAmount(amount, balance);
    if (!amountCheck.valid) {
      dispatch(setErrorMessage(amountCheck.error));
      return false;
    }

    const remarksCheck = validateRemarks(remarks);
    if (!remarksCheck.valid) {
      dispatch(setErrorMessage(remarksCheck.error));
      return false;
    }

    if (otpMode !== "SMS" && otpMode !== "EMAIL") {
      dispatch(setErrorMessage("Please select SMS or Email as the OTP mode."));
      return false;
    }

    dispatch(clearFeedback());
    return true;
  }

  async function handleInitiateTransfer() {
    if (!validateTransferForm()) return;

    const action = await dispatch(
      initiateTransferAndOtp({
        beneficiaryId,
        amount: amount.trim(),
        remarks,
        otpMode,
      }),
    );

    if (initiateTransferAndOtp.fulfilled.match(action)) {
      setOtp("");
      setNowMs(Date.now());
    }
  }

  async function handleResendOTP() {
    const action = await dispatch(resendTransferOtp({ transferId, otpMode }));
    if (resendTransferOtp.fulfilled.match(action)) {
      setOtp("");
      setNowMs(Date.now());
    }
  }

  async function handleVerifyAndTransfer() {
    if (loading) return;

    const otpCheck = validateOtpFormat(otp);
    if (!otpCheck.valid) {
      dispatch(setErrorMessage(otpCheck.error));
      return;
    }

    await dispatch(
      submitOtpAndTransfer({
        transferId,
        otpReference: otpSession.otpReference,
        otp: otpCheck.value,
        idempotencyKey,
      }),
    );
  }

  async function handleCancelTransfer() {
    const action = await dispatch(cancelPendingTransfer(transferId));
    if (cancelPendingTransfer.fulfilled.match(action)) {
      setBeneficiaryId("");
      setAmount("");
      setRemarks("");
      setOtpMode("EMAIL");
      setOtp("");
    }
  }

  return (
    <Box sx={{ maxWidth: 900, mx: "auto", my: 4, px: 2 }}>
      {/* Single Customer Account Header (FT01, FT06) */}
      <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
        <Typography variant="h5" fontWeight={700}>
          My Bank — Fund Transfer
        </Typography>
        {customer && (
          <Typography variant="body2" color="text.secondary" mt={0.5}>
            <strong>{customer.name}</strong> • A/C{" "}
            {maskAccountNumber(customer.accountNumber)} • Available Balance:{" "}
            <strong>{formatCurrency(balance)}</strong>
          </Typography>
        )}
      </Paper>

      {!customer ? (
        <Paper elevation={3} sx={{ p: 4, textAlign: "center" }}>
          <CircularProgress size={28} />
        </Paper>
      ) : (
        <Paper elevation={3} sx={{ p: { xs: 2.5, sm: 4 } }}>
          <Tabs
            value={activeTab}
            onChange={(_, val) => setActiveTab(val)}
            sx={{ mb: 3, borderBottom: 1, borderColor: "divider" }}
          >
            <Tab label="Make a Transfer" />
            <Tab label={`Transaction History (${transactions.length})`} />
          </Tabs>

          {activeTab === 0 && (
            <Box>
              {error && (
                <Alert severity="error" sx={{ mb: 2 }}>
                  {error}
                </Alert>
              )}

              {infoMessage && (
                <Alert severity="info" sx={{ mb: 2 }}>
                  {infoMessage}
                </Alert>
              )}

              {loading && (
                <Stack direction="row" alignItems="center" spacing={1} mb={2}>
                  <CircularProgress size={20} />
                  <Typography variant="body2" color="text.secondary">
                    Processing...
                  </Typography>
                </Stack>
              )}

              {/* TRANSFER FORM (FT01–FT07) */}
              {stage === "FORM" && (
                <Box>
                  <Typography variant="h6" mb={2}>
                    Transfer Details
                  </Typography>

                  {beneficiaries.length === 0 ? (
                    <Alert severity="info" sx={{ mb: 2.5 }}>
                      No beneficiaries registered for your account.
                    </Alert>
                  ) : (
                    <TextField
                      select
                      fullWidth
                      label="Choose Beneficiary"
                      value={beneficiaryId}
                      onChange={(e) => {
                        setBeneficiaryId(e.target.value);
                        dispatch(clearFeedback());
                      }}
                      sx={{ mb: 2 }}
                    >
                      {beneficiaries.map((item) => (
                        <MenuItem
                          key={item.beneficiaryId}
                          value={String(item.beneficiaryId)}
                        >
                          {item.beneficiaryName} — {item.bankName} (
                          {maskAccountNumber(item.accountNumber)})
                        </MenuItem>
                      ))}
                    </TextField>
                  )}

                  {/* {selectedBeneficiary && (
                    <Card variant="outlined" sx={{ mb: 2.5 }}>
                      <CardContent sx={{ py: 1.5, "&:last-child": { pb: 1.5 } }}>
                        <Stack direction={{ xs: "column", sm: "row" }} spacing={3}>
                          <Box>
                            <Typography variant="caption" color="text.secondary">
                              Beneficiary
                            </Typography>
                            <Typography fontWeight={600}>
                              {selectedBeneficiary.beneficiaryName}
                            </Typography>
                          </Box>
                          <Box>
                            <Typography variant="caption" color="text.secondary">
                              Bank & IFSC
                            </Typography>
                            <Typography>
                              {selectedBeneficiary.bankName} (
                              {selectedBeneficiary.ifscCode})
                            </Typography>
                          </Box>
                          <Box>
                            <Typography variant="caption" color="text.secondary">
                              Account Number
                            </Typography>
                            <Typography>
                              {maskAccountNumber(selectedBeneficiary.accountNumber)}
                            </Typography>
                          </Box>
                        </Stack>
                      </CardContent>
                    </Card>
                  )} */}

                  <TextField
                    fullWidth
                    label="Transfer Amount (INR)"
                    value={amount}
                    onChange={(e) => {
                      setAmount(sanitizeAmountInput(e.target.value));
                      dispatch(clearFeedback());
                    }}
                    placeholder="e.g. 1500.00"
                    helperText={`Available Balance: ${formatCurrency(balance)}`}
                    slotProps={{ htmlInput: { inputMode: "decimal" } }}
                    sx={{ mb: 2.5 }}
                  />

                  <TextField
                    fullWidth
                    label="Comments / Remarks (Optional)"
                    multiline
                    rows={2}
                    value={remarks}
                    onChange={(e) => {
                      if (
                        e.target.value.length <=
                        TRANSFER_CONFIG.MAX_REMARKS_LENGTH
                      ) {
                        setRemarks(e.target.value);
                      }
                    }}
                    helperText={`${remarks.length}/${TRANSFER_CONFIG.MAX_REMARKS_LENGTH} characters`}
                    slotProps={{
                      htmlInput: {
                        maxLength: TRANSFER_CONFIG.MAX_REMARKS_LENGTH,
                      },
                    }}
                    sx={{ mb: 2.5 }}
                  />

                  <Typography fontWeight={600} mb={0.5}>
                    Send OTP Through
                  </Typography>

                  <RadioGroup
                    row
                    value={otpMode}
                    onChange={(e) => {
                      setOtpMode(e.target.value);
                      dispatch(clearFeedback());
                    }}
                  >
                    <FormControlLabel
                      value="SMS"
                      control={<Radio />}
                      label={`SMS (${maskMobile(customer.mobile)})`}
                    />
                    <FormControlLabel
                      value="EMAIL"
                      control={<Radio />}
                      label={`Email (${maskEmail(customer.email)})`}
                    />
                  </RadioGroup>

                  <Stack direction="row" spacing={2} mt={3}>
                    <Button
                      variant="contained"
                      disabled={loading || beneficiaries.length === 0}
                      onClick={handleInitiateTransfer}
                    >
                      Proceed & Send OTP
                    </Button>
                    <Button
                      variant="outlined"
                      disabled={loading}
                      onClick={resetForm}
                    >
                      Reset
                    </Button>
                  </Stack>
                </Box>
              )}

              {/* OTP VERIFICATION (FT08–FT15, FT23, FT24) */}
              {stage === "OTP" && (
                <Box>
                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    alignItems="center"
                    mb={2}
                  >
                    <Typography variant="h6">OTP Verification</Typography>
                    <Chip
                      label={
                        isOtpExpired
                          ? "OTP Expired"
                          : `Expires in ${formatCountdown(otpSecondsLeft)}`
                      }
                      color={isOtpExpired ? "error" : "primary"}
                      size="small"
                      variant="outlined"
                    />
                  </Stack>

                  <Alert severity="info" sx={{ mb: 2 }}>
                    A 6-digit OTP was sent via <strong>{otpMode}</strong> for
                    transfer of <strong>{formatCurrency(amount)}</strong> to{" "}
                    <strong>{selectedBeneficiary?.beneficiaryName}</strong>.
                  </Alert>

                  {otpSession.demoOtp && (
                    <Alert severity="success" variant="outlined" sx={{ mb: 2 }}>
                      Simulated {otpMode} Inbox — Your OTP is{" "}
                      <strong>{otpSession.demoOtp}</strong>
                    </Alert>
                  )}

                  <TextField
                    fullWidth
                    label="Enter 6-Digit OTP"
                    value={otp}
                    onChange={(e) => {
                      setOtp(sanitizeDigits(e.target.value, TRANSFER_CONFIG.OTP_LENGTH));
                      dispatch(clearFeedback());
                    }}
                    slotProps={{
                      htmlInput: { maxLength: 6, inputMode: "numeric" },
                    }}
                    helperText={`Transfer ID: ${transferId}`}
                  />

                  <Stack
                    direction={{ xs: "column", sm: "row" }}
                    spacing={2}
                    mt={2.5}
                    alignItems={{ sm: "center" }}
                  >
                    <Button
                      variant="contained"
                      onClick={handleVerifyAndTransfer}
                      disabled={loading || otp.length !== 6}
                    >
                      Verify & Transfer
                    </Button>

                    <Button
                      variant="outlined"
                      onClick={handleResendOTP}
                      disabled={
                        loading ||
                        resendCooldownLeft > 0 ||
                        otpSession.resendsRemaining <= 0
                      }
                    >
                      {resendCooldownLeft > 0
                        ? `Resend OTP (${resendCooldownLeft}s)`
                        : `Resend OTP (${otpSession.resendsRemaining} left)`}
                    </Button>

                    <Button
                      color="error"
                      onClick={handleCancelTransfer}
                      disabled={loading}
                    >
                      Cancel Transfer
                    </Button>
                  </Stack>
                </Box>
              )}

              {/* CONFIRMATION (FT18, FT19, FT20) */}
              {stage === "CONFIRMATION" && result && (
                <Box>
                  <Alert severity="success" sx={{ mb: 3 }}>
                    <Typography fontWeight={700}>
                      Fund Transfer Successful!
                    </Typography>
                    Your transfer has been processed and recorded.
                  </Alert>

                  <Card variant="outlined" sx={{ mb: 3 }}>
                    <CardContent>
                      <Stack spacing={1.2}>
                        <SummaryRow
                          label="Transaction ID"
                          value={result.transactionId}
                          bold
                        />
                        <SummaryRow
                          label="Reference Number"
                          value={result.referenceNumber}
                          bold
                        />
                        <SummaryRow
                          label="Beneficiary"
                          value={`${result.beneficiaryName} (${maskAccountNumber(result.beneficiaryAccountNumber)})`}
                        />
                        <SummaryRow
                          label="Amount"
                          value={formatCurrency(result.amount)}
                          bold
                          color="success.main"
                        />
                        <SummaryRow label="Remarks" value={result.remarks} />
                        <Divider />
                        <SummaryRow
                          label="Previous Balance"
                          value={formatCurrency(result.senderBalanceBefore)}
                        />
                        <SummaryRow
                          label="Updated Balance"
                          value={formatCurrency(result.senderBalanceAfter)}
                          bold
                        />
                      </Stack>
                    </CardContent>
                  </Card>

                  <Stack direction="row" spacing={2}>
                    <Button variant="contained" onClick={resetForm}>
                      New Transfer
                    </Button>
                    <Button variant="outlined" onClick={() => setActiveTab(1)}>
                      View Transaction History
                    </Button>
                  </Stack>
                </Box>
              )}
            </Box>
          )}

          {activeTab === 1 && (
            <Box>
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                mb={2}
              >
                <Typography variant="h6">
                  Transaction History — {customer.name}
                </Typography>
                <Button
                  size="small"
                  variant="outlined"
                  onClick={() => dispatch(fetchFundTransferData())}
                  disabled={loading}
                >
                  Refresh
                </Button>
              </Stack>
              <TransactionHistory transactions={transactions} />
            </Box>
          )}
        </Paper>
      )}
    </Box>
  );
}
