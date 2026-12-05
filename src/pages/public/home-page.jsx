import { Box, Button, Paper, Typography } from "@mui/material";
import { Link } from "react-router";
import { useAuth } from "../../context/useAuth.js";

const services = [
  {
    title: "Accounts",
    text: "See the balances on your savings and current accounts, and the latest activity on each one.",
  },
  {
    title: "Beneficiaries",
    text: "Save the people and businesses you pay often, with a nickname and a transfer limit.",
  },
  {
    title: "Transfers",
    text: "Send money from your account. A one-time code confirms the payment before it leaves.",
  },
];

const steps = [
  "Register with your name, email, and a password.",
  "We create a 12-character customer ID for you.",
  "Sign in with that ID to open your dashboard.",
];

export default function HomePage() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Box component="main">
      <Box
        sx={{
          px: { xs: 2, md: 4 },
          py: { xs: 6, md: 10 },
          display: "grid",
          gap: 3,
          maxWidth: 760,
        }}
      >
        <Typography
          component="p"
          sx={{
            m: 0,
            color: "primary.main",
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            fontSize: 12,
            fontWeight: 600,
          }}
        >
          Personal banking
        </Typography>
        <Typography component="h1" variant="h2">
          Banking that stays easy to follow.
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 560 }}>
          HCL Bank is a simple place to hold your accounts, keep the people you
          pay, and move money when you need to. This is a demonstration, not a
          live bank.
        </Typography>
        {!isLoading && isAuthenticated ? (
          <Box>
            <Button component={Link} to="/dashboard" variant="contained" size="large">
              Go to your accounts
            </Button>
          </Box>
        ) : null}
        {!isLoading && !isAuthenticated ? (
          <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap" }}>
            <Button component={Link} to="/register" variant="contained" size="large">
              Open an account
            </Button>
            <Button component={Link} to="/login" variant="outlined" size="large">
              Sign in
            </Button>
          </Box>
        ) : null}
      </Box>

      <Box
        sx={{
          px: { xs: 2, md: 4 },
          pb: { xs: 6, md: 8 },
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" },
          gap: 2,
          maxWidth: 1080,
        }}
      >
        {services.map((service) => (
          <Paper key={service.title} variant="outlined" sx={{ p: 2.5 }}>
            <Typography component="h2" variant="h6" sx={{ mb: 1 }}>
              {service.title}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {service.text}
            </Typography>
          </Paper>
        ))}
      </Box>

      <Box sx={{ px: { xs: 2, md: 4 }, pb: { xs: 6, md: 8 }, maxWidth: 720 }}>
        <Typography component="h2" variant="h5" sx={{ mb: 2 }}>
          How to join
        </Typography>
        <Box component="ol" sx={{ m: 0, pl: 2.5, display: "grid", gap: 1 }}>
          {steps.map((step) => (
            <Typography component="li" key={step} color="text.secondary">
              {step}
            </Typography>
          ))}
        </Box>
      </Box>
    </Box>
  );
}
