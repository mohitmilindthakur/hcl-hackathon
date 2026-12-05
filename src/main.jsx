import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import { createBrowserRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import "./index.css";
import theme from "./theme.js";
import ProtectedRoute from "./components/auth/ProtectedRoute.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import AuthLayout from "./layouts/AuthLayout.jsx";
import PublicLayout from "./layouts/PublicLayout.jsx";
import DashboardLayout from "./layouts/Dashboard.jsx";
import HomePage from "./pages/public/home-page.jsx";
import LoginPage from "./pages/auth/login-page.jsx";
import RegisterPage from "./pages/auth/register-page.jsx";
import AddBenificiaryPage from "./pages/benificiary/add-benificiary-page.jsx";
import EditBenificiaryPage from "./pages/benificiary/edit-benificiary-page.jsx";
import BeneficiaryListPage from "./pages/benificiary/beneficiary-list-page.jsx";
import AccountDetailsPage from "./pages/accounts/account-details-page.jsx";
import { Dashboard } from "./pages/dashboard/dashboard.jsx";
import TransferPage from "./pages/transfer/transfer-page.jsx";
import ProfilePage from "./pages/profile/profile-page.jsx";

const router = createBrowserRouter([
  {
    element: <PublicLayout />,
    children: [
      { path: "/", element: <HomePage /> },
      {
        element: <AuthLayout />,
        children: [
          { path: "/login", element: <LoginPage /> },
          { path: "/register", element: <RegisterPage /> },
        ],
      },
    ],
  },
  {
    element: (
      <ProtectedRoute>
        <DashboardLayout />
      </ProtectedRoute>
    ),
    children: [
      { path: "/dashboard", element: <Dashboard /> },
      { path: "/transfer", element: <TransferPage /> },
      { path: "/benificiary", element: <BeneficiaryListPage /> },
      { path: "/benificiary/add", element: <AddBenificiaryPage /> },
      { path: "/benificiary/:id/edit", element: <EditBenificiaryPage /> },
      { path: "/accounts/:accountId", element: <AccountDetailsPage /> },
      { path: "/profile", element: <ProfilePage /> },
    ],
  },
]);

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </ThemeProvider>
  </StrictMode>,
);
