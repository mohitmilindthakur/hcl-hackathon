import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import { createBrowserRouter, Navigate } from "react-router";
import { RouterProvider } from "react-router/dom";
import "./index.css";
import theme from "./theme.js";
import DashboardLayout from "./layouts/Dashboard.jsx";
import AddBenificiaryPage from "./pages/benificiary/add-benificiary-page.jsx";
import AccountDetailsPage from "./pages/accounts/account-details-page.jsx";
import { Dashboard } from "./pages/dashboard/dashboard.jsx";

const router = createBrowserRouter([
  {
    element: <DashboardLayout />,
    children: [
      { path: "/dashboard",index: true, element: <Dashboard /> },
      { path: "/benificiary", element: <AddBenificiaryPage /> },
      { path: "/accounts/:accountId", element: <AccountDetailsPage /> },
    ],
  },
]);

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <RouterProvider router={router} />
    </ThemeProvider>
  </StrictMode>,
);
