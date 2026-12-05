import { useCallback, useEffect, useState } from "react";
import {
  Box,
  Button,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { Link } from "react-router";
import OtpScreen from "../../components/otp/OtpScreen";
import TransferForm from "../../components/transfer/TransferForm";
import { fetchBeneficiaries } from "../../services/beneficiaryApi";
import { fetchDashboardSummary } from "../../services/dashboardApi";
import {
  fetchTransfers,
  resendTransferOtp,
  startTransfer,
  verifyTransferOtp,
} from "../../services/transferApi";
import { formatDate, formatInr } from "../../utils/format";

export default function TransferPage() {
  const [accounts, setAccounts] = useState([]);
  const [beneficiaries, setBeneficiaries] = useState([]);
  const [transfers, setTransfers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);
  const [challenge, setChallenge] = useState(null);
  const [receipt, setReceipt] = useState(null);

  const load = useCallback(async () => {
    const [summary, payees, history] = await Promise.all([
      fetchDashboardSummary(),
      fetchBeneficiaries(),
      fetchTransfers(),
    ]);
    setAccounts(summary.accounts || []);
    setBeneficiaries(Array.isArray(payees) ? payees : []);
    setTransfers(Array.isArray(history) ? history : []);
  }, []);

  useEffect(() => {
    let active = true;
    load()
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [load]);

  async function handleSubmit(body) {
    setBusy(true);
    setFormError("");
    setReceipt(null);
    try {
      const next = await startTransfer(body);
      setChallenge(next);
    } catch (err) {
      setFormError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleConfirm(otp) {
    const result = await verifyTransferOtp({
      challengeId: challenge.challengeId,
      otp,
    });
    setChallenge(null);
    setReceipt(result.transfer);
    await load();
  }

  async function handleResend() {
    const next = await resendTransferOtp(challenge.challengeId);
    setChallenge(next);
  }

  if (loading) {
    return <Typography>Loading transfer details…</Typography>;
  }

  if (error) {
    return <Typography color="error">{error}</Typography>;
  }

  return (
    <Box sx={{ display: "grid", gap: 4 }}>
      <Box>
        <Typography component="h2" variant="h5">
          Send money
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Move money from your account to a saved beneficiary
        </Typography>
      </Box>

      {receipt ? (
        <Paper variant="outlined" sx={{ p: 2, maxWidth: 420 }}>
          <Typography variant="subtitle2">Transfer completed</Typography>
          <Typography variant="body2" sx={{ mt: 1 }}>
            {formatInr(receipt.amount)} sent to {receipt.beneficiaryNickname}.
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Reference {receipt.referenceNumber}
          </Typography>
        </Paper>
      ) : null}

      {challenge ? (
        <OtpScreen
          key={challenge.devOtp || challenge.challengeId}
          message={challenge.message}
          devOtp={challenge.devOtp}
          onConfirm={handleConfirm}
          onResend={handleResend}
          onBack={() => setChallenge(null)}
        />
      ) : beneficiaries.length === 0 ? (
        <Box>
          <Typography variant="body2" sx={{ mb: 2 }}>
            Add a beneficiary before sending money.
          </Typography>
          <Button component={Link} to="/benificiary/add" variant="contained">
            Add beneficiary
          </Button>
        </Box>
      ) : (
        <TransferForm
          accounts={accounts}
          beneficiaries={beneficiaries}
          onSubmit={handleSubmit}
          formError={formError}
          busy={busy}
        />
      )}

      <Box>
        <Typography component="h3" variant="h6" sx={{ mb: 1.5 }}>
          Recent transfers
        </Typography>
        <TableContainer component={Paper} variant="outlined">
          <Table aria-label="Recent transfers">
            <TableHead>
              <TableRow>
                <TableCell>Date</TableCell>
                <TableCell>To</TableCell>
                <TableCell>From</TableCell>
                <TableCell>Reference</TableCell>
                <TableCell align="right">Amount</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {transfers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5}>No transfers yet.</TableCell>
                </TableRow>
              ) : (
                transfers.map((transfer) => (
                  <TableRow key={transfer.id}>
                    <TableCell>{formatDate(transfer.createdAt)}</TableCell>
                    <TableCell>
                      <Stack>
                        <Typography variant="body2">{transfer.beneficiaryNickname}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {transfer.beneficiaryBank} · {transfer.maskedBeneficiaryAccount}
                        </Typography>
                      </Stack>
                    </TableCell>
                    <TableCell>{transfer.maskedFromAccount}</TableCell>
                    <TableCell>{transfer.referenceNumber}</TableCell>
                    <TableCell align="right">{formatInr(transfer.amount)}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    </Box>
  );
}
