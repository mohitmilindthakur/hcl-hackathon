import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import "./index.css";

import store from "./store/index.js";

// PAGES TODO: Use lazy loading
import App from "./App.jsx";
import AddBenificiaryPage from "./pages/benificiary/add-benificiary-page.jsx";
import FundTransferPage from "./pages/fundtransfer/fundtransfer.jsx";
import { createBrowserRouter, Navigate } from "react-router";
import { RouterProvider } from "react-router/dom";
import "./index.css";
import theme from "./theme.js";
import ProtectedRoute from "./components/auth/ProtectedRoute.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import AuthLayout from "./layouts/AuthLayout.jsx";
import DashboardLayout from "./layouts/Dashboard.jsx";
import LoginPage from "./pages/auth/login-page.jsx";
import RegisterPage from "./pages/auth/register-page.jsx";
import { BeneficiaryProvider } from "./context/BeneficiaryContext.jsx";
import AddBenificiaryPage from "./pages/benificiary/add-benificiary-page.jsx";
import EditBenificiaryPage from "./pages/benificiary/edit-benificiary-page.jsx";
import BeneficiaryListPage from "./pages/benificiary/beneficiary-list-page.jsx";
import AccountDetailsPage from "./pages/accounts/account-details-page.jsx";
import { Dashboard } from "./pages/dashboard/dashboard.jsx";

const router = createBrowserRouter([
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
      {
        path: "/",
        element: <Navigate to="/dashboard" replace />,
      },
      {
        path: "/transfer",
        element: <FundTransferPage />,
      },
      { path: "/dashboard", element: <Dashboard /> },
      { path: "/benificiary", element: <BeneficiaryListPage /> },
      { path: "/benificiary/add", element: <AddBenificiaryPage /> },
      { path: "/benificiary/:id/edit", element: <EditBenificiaryPage /> },
      { path: "/accounts/:accountId", element: <AccountDetailsPage /> },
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
    </Provider>
        </BeneficiaryProvider>
      </AuthProvider>
    </ThemeProvider>
  </StrictMode>,
);
