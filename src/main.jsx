import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import CssBaseline from "@mui/material/CssBaseline";
import { ThemeProvider } from "@mui/material/styles";
import { Provider } from "react-redux";
import { createBrowserRouter, Navigate } from "react-router";
import { RouterProvider } from "react-router/dom";
import "./index.css";
import theme from "./theme.js";
import store from "./store/index.js";
import App from "./App.jsx";
import ProtectedRoute from "./components/auth/ProtectedRoute.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import { BeneficiaryProvider } from "./context/BeneficiaryContext.jsx";
import AuthLayout from "./layouts/AuthLayout.jsx";
import DashboardLayout from "./layouts/Dashboard.jsx";
import LoginPage from "./pages/auth/login-page.jsx";
import RegisterPage from "./pages/auth/register-page.jsx";
import AccountDetailsPage from "./pages/accounts/account-details-page.jsx";
import { Dashboard } from "./pages/dashboard/dashboard.jsx";
import BeneficiaryListPage from "./pages/benificiary/beneficiary-list-page.jsx";
import AddBenificiaryPage from "./pages/benificiary/add-benificiary-page.jsx";
import EditBenificiaryPage from "./pages/benificiary/edit-benificiary-page.jsx";
import FundTransferPage from "./pages/fundtransfer/fundtransfer.jsx";

const router = createBrowserRouter([
  {
    element: <App />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          { path: "/login", element: <LoginPage /> },
          { path: "/register", element: <RegisterPage /> },
        ],
      },
      {
        element: (
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        ),
        children: [
          { path: "/", element: <Navigate to="/dashboard" replace /> },
          { path: "/dashboard", element: <Dashboard /> },
          { path: "/transfer", element: <FundTransferPage /> },
          { path: "/benificiary", element: <BeneficiaryListPage /> },
          { path: "/benificiary/add", element: <AddBenificiaryPage /> },
          { path: "/benificiary/:id/edit", element: <EditBenificiaryPage /> },
          { path: "/accounts/:accountId", element: <AccountDetailsPage /> },
        ],
      },
    ],
  },
]);

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Provider store={store}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <AuthProvider>
          <BeneficiaryProvider>
            <RouterProvider router={router} />
          </BeneficiaryProvider>
        </AuthProvider>
      </ThemeProvider>
    </Provider>
  </StrictMode>,
);
