import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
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
import { useAuth } from "../../context/useAuth.js";
import {
  fetchDashboardSummary,
  fetchDashboardTransactions,
} from "../../services/accountServicesAPI.js";

function formatCurrency(value, currency = "INR") {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
  }).format(value);
}

function formatTransactionDate(value) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function errorMessage(error) {
  return error instanceof Error ? error.message : "Unable to load account data.";
}

function LoadingIndicator({ label }) {
  return (
    <Box sx={{ display: "flex", justifyContent: "center", p: 3 }}>
      <CircularProgress aria-label={label} />
    </Box>
  );
}

export default function AccountDetailsPage() {
  const { accountId } = useParams();
  const { tokens } = useAuth();
  const accessToken = tokens?.accessToken;
  const parsedAccountId = Number(accountId);
  const validAccountId =
    Number.isSafeInteger(parsedAccountId) && parsedAccountId > 0;
  const [summary, setSummary] = useState(null);
  const [summaryLoading, setSummaryLoading] = useState(true);
  const [summaryError, setSummaryError] = useState("");
  const [transactions, setTransactions] = useState([]);
  const [transactionsLoading, setTransactionsLoading] = useState(true);
  const [transactionsError, setTransactionsError] = useState("");

  useEffect(() => {
    let active = true;
    setSummaryLoading(true);
    setSummaryError("");

    fetchDashboardSummary(accessToken)
      .then((data) => {
        if (!Array.isArray(data.accounts)) {
          throw new Error("Dashboard summary did not include account details.");
        }
        if (active) setSummary(data);
      })
      .catch((error) => {
        if (active) setSummaryError(errorMessage(error));
      })
      .finally(() => {
        if (active) setSummaryLoading(false);
      });

    return () => {
      active = false;
    };
  }, [accessToken]);

  useEffect(() => {
    let active = true;
    setTransactions([]);
    setTransactionsError("");

    if (!validAccountId) {
      setTransactionsError("Invalid account identifier.");
      setTransactionsLoading(false);
      return () => {
        active = false;
      };
    }

    setTransactionsLoading(true);
    fetchDashboardTransactions(accessToken, {
      page: 1,
      limit: 10,
      accountId: parsedAccountId,
    })
      .then((data) => {
        if (!Array.isArray(data.transactions)) {
          throw new Error(
            "Transaction response did not include a transaction list.",
          );
        }
        if (active) setTransactions(data.transactions);
      })
      .catch((error) => {
        if (active) setTransactionsError(errorMessage(error));
      })
      .finally(() => {
        if (active) setTransactionsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [accessToken, parsedAccountId, validAccountId]);

  const account = summary?.accounts.find(
    (item) => String(item.id) === accountId,
  );

  const details = account
    ? [
        ["Account type", account.accountType],
        ["Account number", account.maskedAccountNumber],
        ["IFSC", account.ifsc],
        ["Branch", account.branch],
        ["Opened on", account.openedOn],
      ].filter(([, value]) => value)
    : [];

  return (
    <Box sx={{ display: "grid", gap: 3 }}>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", sm: "center" }}
        spacing={1}
      >
        <Box  
        justifyContent="space-between"
        sx={{ width: "85%" }}>
          <Typography component="h2" variant="h5">
            Account details
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Account information and recent transactions
          </Typography>
        </Box>
        <Button component={Link} to="/dashboard" variant="outlined">
          Back to dashboard
        </Button>
      </Stack>

      {summaryLoading ? (
        <LoadingIndicator label="Loading account details" />
      ) : summaryError ? (
        <Alert severity="error">{summaryError}</Alert>
      ) : !account ? (
        <Alert severity="info">Account not found.</Alert>
      ) : (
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
                  {formatCurrency(
                    account.availableBalance,
                    account.currency,
                  )}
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
                  <Typography>{value}</Typography>
                </Box>
              ))}
            </Box>
          </CardContent>
        </Card>
      )}

      <Box component="section" aria-labelledby="transactions-heading">
        <Typography
          component="h3"
          variant="h6"
          id="transactions-heading"
          sx={{ mb: 1.5 }}
        >
          Last 10 transactions
        </Typography>
        {transactionsLoading ? (
          <LoadingIndicator label="Loading transactions" />
        ) : transactionsError ? (
          <Alert severity="error">{transactionsError}</Alert>
        ) : (
          <TableContainer component={Card} variant="outlined">
            <Table
              aria-label="Last 10 account transactions"
              sx={{ minWidth: 700 }}
            >
              <TableHead>
                <TableRow>
                  <TableCell>Date</TableCell>
                  <TableCell>Description</TableCell>
                  <TableCell>Reference</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Amount</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {transactions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6}>No transactions found.</TableCell>
                  </TableRow>
                ) : (
                  transactions.map((transaction) => {
                    const amount =
                      transaction.type === "Debit"
                        ? -Math.abs(transaction.amount)
                        : Math.abs(transaction.amount);

                    return (
                      <TableRow key={transaction.id}>
                        <TableCell>
                          {formatTransactionDate(transaction.transactionDate)}
                        </TableCell>
                        <TableCell>{transaction.description}</TableCell>
                        <TableCell>{transaction.referenceNumber}</TableCell>
                        <TableCell>{transaction.type}</TableCell>
                        <TableCell>{transaction.status}</TableCell>
                        <TableCell align="right">
                          {formatCurrency(amount, transaction.currency)}
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Box>
    </Box>
  );
}
