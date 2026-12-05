import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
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
import { useAuth } from "../../context/useAuth.js";
import {
  fetchDashboardSummary,
  fetchPersonalizedContent,
} from "../../services/accountServicesAPI.js";

function formatCurrency(value, currency = "INR") {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
  }).format(value);
}

function errorMessage(error) {
  return error instanceof Error ? error.message : "Unable to load dashboard data.";
}

function LoadingIndicator() {
  return (
    <Box sx={{ display: "flex", justifyContent: "center", p: 3 }}>
      <CircularProgress aria-label="Loading dashboard data" />
    </Box>
  );
}

export const Dashboard = () => {
  const { tokens } = useAuth();
  const accessToken = tokens?.accessToken;
  const [summaryState, setSummaryState] = useState({
    data: null,
    loading: true,
    error: "",
  });
  const [offersState, setOffersState] = useState({
    data: null,
    loading: true,
    error: "",
  });
  const { data: summary, loading: summaryLoading, error: summaryError } =
    summaryState;
  const { data: offers, loading: offersLoading, error: offersError } =
    offersState;

  useEffect(() => {
    let active = true;
    setSummaryState((state) => ({ ...state, loading: true, error: "" }));

    fetchDashboardSummary(accessToken)
      .then((data) => {
        if (!Array.isArray(data.accounts)) {
          throw new Error("Dashboard summary did not include account details.");
        }
        if (active) setSummaryState({ data, loading: false, error: "" });
      })
      .catch((error) => {
        if (active) {
          setSummaryState({
            data: null,
            loading: false,
            error: errorMessage(error),
          });
        }
      });

    return () => {
      active = false;
    };
  }, [accessToken]);

  useEffect(() => {
    let active = true;
    setOffersState((state) => ({ ...state, loading: true, error: "" }));

    fetchPersonalizedContent(accessToken)
      .then((data) => {
        if (!Array.isArray(data.offers)) {
          throw new Error("Personalized content did not include offers.");
        }
        if (active) {
          setOffersState({ data: data.offers, loading: false, error: "" });
        }
      })
      .catch((error) => {
        if (active) {
          setOffersState({
            data: null,
            loading: false,
            error: errorMessage(error),
          });
        }
      });

    return () => {
      active = false;
    };
  }, [accessToken]);

  return (
    <Box sx={{ display: "grid", gap: 4 }}>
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
              Account summary and available balances
            </Typography>
          </Box>
          {summary && (
            <Typography variant="body2" color="text.secondary">
              {summary.accounts.length} accounts
            </Typography>
          )}
        </Stack>

        {summaryLoading ? (
          <LoadingIndicator />
        ) : summaryError ? (
          <Alert severity="error">{summaryError}</Alert>
        ) : summary ? (
          <Stack spacing={2}>
            <Card variant="outlined">
              <CardContent>
                <Stack
                  direction={{ xs: "column", sm: "row" }}
                  justifyContent="space-between"
                  spacing={2}
                >
                  <Box>
                    <Typography variant="h6">
                      {summary.greeting ||
                        (summary.customerName
                          ? `Welcome, ${summary.customerName}`
                          : "Account summary")}
                    </Typography>
                    {summary.customerId && (
                      <Typography variant="body2" color="text.secondary">
                        Customer ID: {summary.customerId}
                      </Typography>
                    )}
                  </Box>
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Total available balance
                    </Typography>
                    <Typography variant="h5" color="primary">
                      {formatCurrency(
                        summary.totalAvailableBalance,
                        summary.currency,
                      )}
                    </Typography>
                  </Box>
                </Stack>
              </CardContent>
            </Card>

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
                  {summary.accounts.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5}>No accounts found.</TableCell>
                    </TableRow>
                  ) : (
                    summary.accounts.map((account) => (
                      <TableRow key={account.id}>
                        <TableCell>
                          <Typography variant="subtitle2">
                            {account.accountName}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {account.accountType}
                          </Typography>
                        </TableCell>
                        <TableCell>{account.maskedAccountNumber}</TableCell>
                        <TableCell>
                          {formatCurrency(
                            account.availableBalance,
                            account.currency,
                          )}
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={account.status}
                            color={
                              account.status === "Active" ? "success" : "default"
                            }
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
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Stack>
        ) : null}
      </Box>

      <Box component="section" aria-labelledby="offers-heading">
        <Box sx={{ mb: 2 }}>
          <Typography component="h2" variant="h5" id="offers-heading">
            Picked for you
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Personal offers to help you make more of your money
          </Typography>
        </Box>

        {offersLoading ? (
          <LoadingIndicator />
        ) : offersError ? (
          <Alert severity="error">{offersError}</Alert>
        ) : offers?.length ? (
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" },
              gap: 2,
            }}
          >
            {offers.map((offer) => (
              <Card
                component="article"
                key={offer.id ?? offer.title}
                variant="outlined"
              >
                <CardContent>
                  <Stack spacing={1.5}>
                    <Chip
                      label={offer.category || "Offer"}
                      color="secondary"
                      size="small"
                      variant="outlined"
                    />
                    <Typography component="h3" variant="h6">
                      {offer.title}
                    </Typography>
                    {offer.message && (
                      <Typography variant="body2" color="text.secondary">
                        {offer.message}
                      </Typography>
                    )}
                    {offer.priority && (
                      <Typography variant="caption" color="text.secondary">
                        Priority: {offer.priority}
                      </Typography>
                    )}
                  </Stack>
                </CardContent>
              </Card>
            ))}
          </Box>
        ) : (
          <Alert severity="info">No personalized offers available.</Alert>
        )}
      </Box>
    </Box>
  );
};
