import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "../../context/useAuth.js";
import AuthLoadingView from "./AuthLoadingView.jsx";

/**
 * Guards nested routes so only authenticated users can access them.
 */
export default function ProtectedRoute({ children }) {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <AuthLoadingView />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children || <Outlet />;
}
