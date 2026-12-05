import { useEffect } from "react";
import { Box, Button } from "@mui/material";
import { Link, Outlet, useLocation } from "react-router";
import { useAuth } from "../context/useAuth.js";

const pageTitles = {
  "/": "HCL Bank",
  "/login": "Sign in",
  "/register": "Open an account",
};

function PublicHeader() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Box
      component="header"
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 2,
        px: { xs: 2, md: 4 },
        py: 2,
        borderBottom: "1px solid",
        borderColor: "divider",
      }}
    >
      <Box
        component={Link}
        to="/"
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1.25,
          textDecoration: "none",
          color: "inherit",
        }}
      >
        <Box
          sx={{
            width: 36,
            height: 36,
            borderRadius: 1.5,
            bgcolor: "primary.main",
            color: "primary.contrastText",
            display: "grid",
            placeItems: "center",
            fontFamily: '"Fraunces", Georgia, serif',
            fontSize: 20,
          }}
        >
          H
        </Box>
        <Box sx={{ fontFamily: '"Fraunces", Georgia, serif', fontSize: 20 }}>
          HCL Bank
        </Box>
      </Box>

      {!isLoading && isAuthenticated ? (
        <Button component={Link} to="/dashboard" variant="contained">
          Your accounts
        </Button>
      ) : null}

      {!isLoading && !isAuthenticated ? (
        <Box sx={{ display: "flex", gap: 1 }}>
          <Button component={Link} to="/login">
            Sign in
          </Button>
          <Button component={Link} to="/register" variant="contained">
            Open an account
          </Button>
        </Box>
      ) : null}
    </Box>
  );
}

export default function PublicLayout() {
  const location = useLocation();

  useEffect(() => {
    const title = pageTitles[location.pathname] || "HCL Bank";
    document.title = title === "HCL Bank" ? title : `${title} · HCL Bank`;
  }, [location.pathname]);

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default" }}>
      <PublicHeader />
      <Outlet />
    </Box>
  );
}
