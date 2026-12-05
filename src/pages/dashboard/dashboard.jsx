import { useEffect, useState } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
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
  fetchDashboardSummary,
  fetchDashboardTransactions,
  fetchOffers,
} from "../../services/dashboardApi";
import { formatDate, formatInr } from "../../utils/format";

export function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [offers, setOffers] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([
      fetchDashboardSummary(),
      fetchDashboardTransactions({ limit: 5 }),
      fetchOffers(),
    ])
      .then(([nextSummary, nextTransactions, content]) => {
        if (!active) return;
        setSummary(nextSummary);
        setTransactions(nextTransactions.transactions || []);
        setOffers(content.offers || []);
      })
      .catch((err) => {
        if (active) setError(err.message);
      });
    return () => {
      active = false;
    };
  }, []);

  if (error) {
    return <Typography color="error">{error}</Typography>;
  }

  if (!summary) {
    return <Typography>Loading your accounts…</Typography>;
  }

  return (
    <Box sx={{ display: "grid", gap: 4 }}>
      <Box>
        <Typography component="h2" variant="h5">
          {summary.greeting}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Total available balance {formatInr(summary.totalAvailableBalance)}
        </Typography>
      </Box>

      <Box component="section" aria-labelledby="accounts-heading">
        <Stack
          direction={{ xs: "column", sm: "row" }}
          justifyContent="space-between"
          alignItems={{ xs: "flex-start", sm: "center" }}
          sx={{ mb: 2 }}
        >
          <Box>
            <Typography component="h2" variant="h5" id="accounts-heading">
              Your accounts
            </Typography>
            <Typography variant="body2" color="text.secondary">
              A quick look at your HCL Bank accounts
            </Typography>
          </Box>
          <Typography variant="body2" color="text.secondary">
            {summary.totalAccounts} accounts
          </Typography>
        </Stack>

        <TableContainer component={Paper} variant="outlined">
          <Table aria-label="Your bank accounts" sx={{ minWidth: 650 }}>
            <TableHead>
              <TableRow>
                <TableCell>Account</TableCell>
                <TableCell>Account number</TableCell>
                <TableCell>Available balance</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {summary.accounts.map((account) => (
                <TableRow key={account.id}>
                  <TableCell>
                    <Typography variant="subtitle2">{account.accountName}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {account.accountType}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <RevealAccountNumber
                      value={account.accountNumber}
                      masked={account.maskedAccountNumber}
                    />
                  </TableCell>
                  <TableCell>{formatInr(account.availableBalance)}</TableCell>
                  <TableCell>
                    <Chip
                      label={account.status}
                      color={account.status === "Active" ? "success" : "default"}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Button
                      component={Link}
                      to={`/accounts/${account.id}`}
                      variant="contained"
                      color="secondary"
                      size="small"
                    >
                      View
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>

      <Box component="section" aria-labelledby="activity-heading">
        <Typography component="h2" variant="h5" id="activity-heading" sx={{ mb: 2 }}>
          Recent activity
        </Typography>
        <TableContainer component={Paper} variant="outlined">
          <Table aria-label="Recent transactions">
            <TableHead>
              <TableRow>
                <TableCell>Date</TableCell>
                <TableCell>Description</TableCell>
                <TableCell>Type</TableCell>
                <TableCell align="right">Amount</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {transactions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4}>No transactions yet.</TableCell>
                </TableRow>
              ) : (
                transactions.map((transaction) => (
                  <TableRow key={transaction.id}>
                    <TableCell>{formatDate(transaction.transactionDate)}</TableCell>
                    <TableCell>{transaction.description}</TableCell>
                    <TableCell>{transaction.type}</TableCell>
                    <TableCell align="right">{formatInr(transaction.amount)}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>

      <Box component="section" aria-labelledby="offers-heading">
        <Box sx={{ mb: 2 }}>
          <Typography component="h2" variant="h5" id="offers-heading">
            Picked for you
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Personal offers from your banking profile
          </Typography>
        </Box>
        {offers.length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            No offers right now.
          </Typography>
        ) : (
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" },
              gap: 2,
            }}
          >
            {offers.map((offer) => (
              <Card component="article" key={offer.id} variant="outlined">
                <CardContent>
                  <Stack spacing={1.5}>
                    <Chip
                      label={offer.category}
                      color="secondary"
                      size="small"
                      variant="outlined"
                    />
                    <Typography component="h3" variant="h6">
                      {offer.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {offer.message}
                    </Typography>
                  </Stack>
                </CardContent>
              </Card>
            ))}
          </Box>
        )}
      </Box>
    </Box>
  );
}
