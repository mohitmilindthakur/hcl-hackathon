import { useEffect, useState } from "react";
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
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
import RevealAccountNumber from "../../components/RevealAccountNumber";
import {
  deleteBeneficiary,
  fetchBeneficiaries,
  setBeneficiaryStatus,
} from "../../services/beneficiaryApi";
import { formatInr, maskAccount } from "../../utils/format";

export default function BeneficiaryListPage() {
  const [beneficiaries, setBeneficiaries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [pending, setPending] = useState(null);
  const [dialogError, setDialogError] = useState("");

  useEffect(() => {
    let active = true;
    fetchBeneficiaries()
      .then((data) => {
        if (active) setBeneficiaries(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function openAction(beneficiary, action) {
    setDialogError("");
    setPending({ beneficiary, action });
  }

  function closeAction() {
    if (busy) return;
    setPending(null);
    setDialogError("");
  }

  async function confirmAction() {
    if (!pending) return;
    const { beneficiary, action } = pending;
    setBusy(true);
    setDialogError("");
    try {
      if (action === "delete") {
        await deleteBeneficiary(beneficiary.id);
        setBeneficiaries((current) => current.filter((item) => item.id !== beneficiary.id));
      } else {
        const updated = await setBeneficiaryStatus(
          beneficiary.id,
          action === "enable" ? "Active" : "Disabled",
        );
        setBeneficiaries((current) =>
          current.map((item) => (item.id === beneficiary.id ? updated : item)),
        );
      }
      setPending(null);
    } catch (err) {
      setDialogError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const dialogCopy = {
    enable: {
      title: "Enable beneficiary",
      body: `Enable ${pending?.beneficiary.nickname}? You can send money to this account again.`,
      confirm: "Enable",
    },
    disable: {
      title: "Disable beneficiary",
      body: `Disable ${pending?.beneficiary.nickname}? Transfers to this account will be blocked until you enable it.`,
      confirm: "Disable",
    },
    delete: {
      title: "Delete beneficiary",
      body: `Delete ${pending?.beneficiary.nickname}? This removes the saved account.`,
      confirm: "Delete",
    },
  };
  const copy = pending ? dialogCopy[pending.action] : null;

  return (
    <Box>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", sm: "center" }}
        spacing={2}
        sx={{ mb: 2 }}
      >
        <Box>
          <Typography component="h2" variant="h5">
            Your beneficiaries
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Accounts saved for transfers
          </Typography>
        </Box>
        <Button component={Link} to="/benificiary/add" variant="contained">
          Add beneficiary
        </Button>
      </Stack>

      {error ? (
        <Typography color="error" sx={{ mb: 2 }}>
          {error}
        </Typography>
      ) : null}

      <TableContainer component={Paper} variant="outlined">
        <Table aria-label="Beneficiaries">
          <TableHead>
            <TableRow>
              <TableCell>Nickname</TableCell>
              <TableCell>Account</TableCell>
              <TableCell>Bank</TableCell>
              <TableCell>IFSC</TableCell>
              <TableCell>Transfer limit</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={7}>Loading beneficiaries…</TableCell>
              </TableRow>
            ) : beneficiaries.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7}>No beneficiaries yet.</TableCell>
              </TableRow>
            ) : (
              beneficiaries.map((beneficiary) => (
                <TableRow key={beneficiary.id}>
                  <TableCell>{beneficiary.nickname}</TableCell>
                  <TableCell>
                    <RevealAccountNumber
                      value={beneficiary.accountNumber}
                      masked={maskAccount(beneficiary.accountNumber)}
                    />
                  </TableCell>
                  <TableCell>{beneficiary.bankName}</TableCell>
                  <TableCell>{beneficiary.ifsc}</TableCell>
                  <TableCell>{formatInr(beneficiary.transferLimit)}</TableCell>
                  <TableCell>
                    <Chip
                      size="small"
                      label={beneficiary.status === "Disabled" ? "Disabled" : "Active"}
                      color={beneficiary.status === "Disabled" ? "default" : "success"}
                    />
                  </TableCell>
                  <TableCell>
                    <Stack direction="row" spacing={1}>
                      <Button
                        component={Link}
                        to={`/benificiary/${beneficiary.id}/edit`}
                        variant="contained"
                        color="secondary"
                        size="small"
                      >
                        Edit
                      </Button>
                      <Button
                        size="small"
                        variant="outlined"
                        onClick={() =>
                          openAction(
                            beneficiary,
                            beneficiary.status === "Disabled" ? "enable" : "disable",
                          )
                        }
                      >
                        {beneficiary.status === "Disabled" ? "Enable" : "Disable"}
                      </Button>
                      <Button
                        size="small"
                        color="error"
                        onClick={() => openAction(beneficiary, "delete")}
                      >
                        Delete
                      </Button>
                    </Stack>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={Boolean(pending)} onClose={closeAction} fullWidth maxWidth="xs">
        <DialogTitle>{copy?.title}</DialogTitle>
        <DialogContent>
          <Typography variant="body2">{copy?.body}</Typography>
          {dialogError ? (
            <Typography color="error" variant="body2" sx={{ mt: 2 }}>
              {dialogError}
            </Typography>
          ) : null}
        </DialogContent>
        <DialogActions>
          <Button onClick={closeAction} disabled={busy}>
            Cancel
          </Button>
          <Button
            onClick={confirmAction}
            disabled={busy}
            variant="contained"
            color={pending?.action === "delete" ? "error" : "primary"}
          >
            {copy?.confirm}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
