import { useState } from "react";
import { Box, Button, TextField, Typography } from "@mui/material";

function validateOtp(otp) {
  const value = otp.trim();
  if (value === "") return "OTP is required";
  if (!/^[0-9]{6}$/.test(value)) return "Enter the 6-digit OTP";
  return "";
}

export default function OtpScreen({
  message = "Enter the 6-digit code sent to your registered mobile number.",
  devOtp,
  onConfirm,
  onBack,
  onResend,
}) {
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const nextError = validateOtp(otp);
    setError(nextError);
    if (nextError) return;

    setBusy(true);
    try {
      await onConfirm(otp.trim());
    } catch (err) {
      setError(err.message || "OTP does not match");
    } finally {
      setBusy(false);
    }
  }

  async function handleResend() {
    setBusy(true);
    setError("");
    setOtp("");
    try {
      await onResend();
    } catch (err) {
      setError(err.message || "Could not resend the OTP");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Box
      component="form"
      onSubmit={handleSubmit}
      noValidate
      sx={{ display: "flex", flexDirection: "column", width: "100%", maxWidth: 420 }}
    >
      <Box sx={{ my: 2, typography: "subtitle2" }}>Enter OTP</Box>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        {message}
        {devOtp ? ` For local testing the code is ${devOtp}.` : ""}
      </Typography>
      <TextField
        fullWidth
        name="otp"
        label="OTP"
        value={otp}
        onChange={(event) => {
          const nextOtp = event.target.value;
          setOtp(nextOtp);
          setError(validateOtp(nextOtp));
        }}
        error={Boolean(error)}
        helperText={error || "6-digit code"}
        slotProps={{
          htmlInput: { inputMode: "numeric", maxLength: 6, autoComplete: "one-time-code" },
        }}
      />
      <Box sx={{ display: "flex", gap: 1, mt: 2 }}>
        <Button type="button" onClick={onBack} disabled={busy}>
          Back
        </Button>
        <Button type="button" onClick={handleResend} disabled={busy}>
          Resend OTP
        </Button>
        <Button type="submit" variant="outlined" disabled={busy}>
          Confirm
        </Button>
      </Box>
    </Box>
  );
}
