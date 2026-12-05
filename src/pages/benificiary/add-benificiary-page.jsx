import { useState } from "react";
import { Button } from "@mui/material";
import { Link, useNavigate } from "react-router";
import CreateBenificiaryForm from "../../components/benificiary/createBenificiaryForm";
import OtpScreen from "../../components/otp/OtpScreen";
import {
  resendBeneficiaryOtp,
  startBeneficiaryCreate,
  toCreatePayload,
  verifyBeneficiaryOtp,
} from "../../services/beneficiaryApi";

export default function AddBenificiaryPage() {
  const navigate = useNavigate();
  const [challenge, setChallenge] = useState(null);
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(values) {
    setBusy(true);
    setFormError("");
    try {
      const next = await startBeneficiaryCreate(toCreatePayload(values));
      setChallenge(next);
    } catch (error) {
      setFormError(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleConfirm(otp) {
    await verifyBeneficiaryOtp({
      challengeId: challenge.challengeId,
      otp,
    });
    navigate("/benificiary");
  }

  async function handleResend() {
    const next = await resendBeneficiaryOtp(challenge.challengeId);
    setChallenge(next);
  }

  return (
    <>
      <Button component={Link} to="/benificiary">
        Back to list
      </Button>
      {challenge ? (
        <OtpScreen
          key={challenge.devOtp || challenge.challengeId}
          message={challenge.message}
          devOtp={challenge.devOtp}
          onConfirm={handleConfirm}
          onResend={handleResend}
          onBack={() => setChallenge(null)}
        />
      ) : (
        <CreateBenificiaryForm onSubmit={handleSubmit} formError={formError} busy={busy} />
      )}
    </>
  );
}
