import { useEffect, useState } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { Link, useParams } from "react-router";
import RevealAccountNumber from "../../components/RevealAccountNumber";
import {
  fetchDashboardSummary,
  fetchDashboardTransactions,
} from "../../services/dashboardApi";
import { formatDate, formatInr } from "../../utils/format";

export default function AccountDetailsPage() {
  const { accountId } = useParams();
  const [account, setAccount] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetchDashboardSummary(),
      fetchDashboardTransactions({ accountId, limit: 10 }),
    ])
      .then(([summary, activity]) => {
        if (!active) return;
        const match = (summary.accounts || []).find(
          (item) => String(item.id) === String(accountId),
        );
        setAccount(match || null);
        setTransactions(activity.transactions || []);
        if (!match) setError("");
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
  }, [accountId]);

  if (loading) {
    return <Typography>Loading account…</Typography>;
  }

  if (error) {
    return <Typography color="error">{error}</Typography>;
  }

  if (!account) {
    return (
      <Stack spacing={2} alignItems="flex-start">
        <Typography component="h2" variant="h5">
          Account not found
        </Typography>
        <Button component={Link} to="/dashboard" variant="contained">
          Back to dashboard
        </Button>
      </Stack>
    );
  }

  const details = [
    ["Account type", account.accountType],
    ["Account number", account.maskedAccountNumber],
    ["IFSC", account.ifsc],
    ["Branch", account.branch],
    ["Opened on", formatDate(account.openedOn)],
  ];

  return (
    <Box sx={{ display: "grid", gap: 3 }}>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", sm: "center" }}
        spacing={1}
      >
        <Box>
          <Typography component="h2" variant="h5">
            Account details
          </Typography>
          <Typography variant="body2" color="text.secondary">
            View your account information and recent activity
          </Typography>
        </Box>
        <Button component={Link} to="/dashboard" variant="outlined">
          Back to dashboard
        </Button>
      </Stack>

      <Card variant="outlined">
        <CardContent>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="space-between"
            spacing={2}
            sx={{ mb: 3 }}
          >
            <Box>
              <Typography variant="h6">{account.accountName}</Typography>
              <Typography variant="body2" color="text.secondary">
                Available balance
              </Typography>
              <Typography variant="h5" color="primary">
                {formatInr(account.availableBalance)}
              </Typography>
            </Box>
            <Chip
              label={account.status}
              color={account.status === "Active" ? "success" : "default"}
              size="small"
            />
          </Stack>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)" },
              gap: 2,
            }}
          >
            {details.map(([label, value]) => (
              <Box key={label}>
                <Typography variant="caption" color="text.secondary">
                  {label}
                </Typography>
                {label === "Account number" ? (
                  <RevealAccountNumber
                    value={account.accountNumber}
                    masked={account.maskedAccountNumber}
                  />
                ) : (
                  <Typography>{value || "—"}</Typography>
                )}
              </Box>
            ))}
          </Box>
        </CardContent>
      </Card>

      <Box component="section" aria-labelledby="transactions-heading">
        <Typography component="h3" variant="h6" id="transactions-heading" sx={{ mb: 1.5 }}>
          Last 10 transactions
        </Typography>
        <TableContainer component={Card} variant="outlined">
          <Table aria-label="Last 10 account transactions" sx={{ minWidth: 650 }}>
            <TableHead>
              <TableRow>
                <TableCell>Date</TableCell>
                <TableCell>Description</TableCell>
                <TableCell>Reference</TableCell>
                <TableCell>Type</TableCell>
                <TableCell align="right">Amount</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {transactions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5}>No transactions yet.</TableCell>
                </TableRow>
              ) : (
                transactions.map((transaction) => (
                  <TableRow key={transaction.id}>
                    <TableCell>{formatDate(transaction.transactionDate)}</TableCell>
                    <TableCell>{transaction.description}</TableCell>
                    <TableCell>{transaction.referenceNumber}</TableCell>
                    <TableCell>{transaction.type}</TableCell>
                    <TableCell align="right">{formatInr(transaction.amount)}</TableCell>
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
