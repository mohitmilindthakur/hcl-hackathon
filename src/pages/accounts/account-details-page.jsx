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
import { accounts, transactions } from "../../data/accounts";

function formatTransactionDate(daysAgo) {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export default function AccountDetailsPage() {
  const { accountId } = useParams();
  const account = accounts.find((item) => item.id === accountId);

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
    ["Account type", account.type],
    ["Account number", account.number],
    ["IFSC", account.ifsc],
    ["Branch", account.branch],
    ["Opened on", account.openedOn],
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
              <Typography variant="h6">{account.name}</Typography>
              <Typography variant="body2" color="text.secondary">
                Available balance
              </Typography>
              <Typography variant="h5" color="primary">
                {account.balance}
              </Typography>
            </Box>
            <Chip label={account.status} color="success" size="small" />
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

      <Box component="section" aria-labelledby="transactions-heading">
        <Typography
          component="h3"
          variant="h6"
          id="transactions-heading"
          sx={{ mb: 1.5 }}
        >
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
              {transactions.slice(0, 10).map((transaction) => (
                <TableRow key={transaction.reference}>
                  <TableCell>{formatTransactionDate(transaction.daysAgo)}</TableCell>
                  <TableCell>{transaction.description}</TableCell>
                  <TableCell>{transaction.reference}</TableCell>
                  <TableCell>{transaction.type}</TableCell>
                  <TableCell align="right">{transaction.amount}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    </Box>
  );
}
