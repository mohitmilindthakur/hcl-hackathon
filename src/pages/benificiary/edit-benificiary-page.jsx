import { useEffect, useState } from "react";
import { Box, Button, Typography } from "@mui/material";
import { Link, useNavigate, useParams } from "react-router";
import CreateBenificiaryForm from "../../components/benificiary/createBenificiaryForm";
import OtpScreen from "../../components/otp/OtpScreen";
import {
  fetchBeneficiaries,
  resendBeneficiaryOtp,
  startBeneficiaryUpdate,
  toUpdatePayload,
  verifyBeneficiaryOtp,
} from "../../services/beneficiaryApi";

export default function EditBenificiaryPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [beneficiary, setBeneficiary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [challenge, setChallenge] = useState(null);
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    fetchBeneficiaries()
      .then((data) => {
        if (!active) return;
        const list = Array.isArray(data) ? data : [];
        setBeneficiary(list.find((item) => String(item.id) === String(id)) || null);
      })
      .catch((error) => {
        if (active) setLoadError(error.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  async function handleSubmit(values) {
    setBusy(true);
    setFormError("");
    try {
      const next = await startBeneficiaryUpdate(beneficiary.id, toUpdatePayload(values));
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

  if (loading) {
    return <Typography>Loading beneficiary…</Typography>;
  }

  if (loadError || !beneficiary) {
    return (
      <Box>
        <Typography component="h2" variant="h5">
          {loadError || "Beneficiary not found"}
        </Typography>
        <Button component={Link} to="/benificiary" variant="contained" sx={{ mt: 2 }}>
          Back to list
        </Button>
      </Box>
    );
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
        <CreateBenificiaryForm
          title="Edit Benificiary"
          submitLabel="Save changes"
          initialValues={beneficiary}
          isEdit
          onSubmit={handleSubmit}
          formError={formError}
          busy={busy}
        />
      )}
    </>
  );
}
