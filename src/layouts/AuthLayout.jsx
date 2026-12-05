import { Box } from "@mui/material";
import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "../context/useAuth.js";
import AuthLoadingView from "../components/auth/AuthLoadingView.jsx";

/**
 * Centered layout for guest-only authentication routes (/login, /register).
 */
export default function AuthLayout() {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || "/benificiary";

  if (isLoading) {
    return <AuthLoadingView />;
  }

  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        bgcolor: "#f5f7fb",
        px: 2,
        py: 4,
      }}
    >
      <Outlet />
    </Box>
  );
}
