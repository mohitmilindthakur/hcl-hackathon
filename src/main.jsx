import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";

// PAGES TODO: Use lazy loading
import App from "./App.jsx";
import AddBenificiaryPage from "./pages/benificiary/add-benificiary-page.jsx";

import { createBrowserRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import DashboardLayout from "./layouts/Dashboard.jsx";

const router = createBrowserRouter([
  {
    element: <DashboardLayout />,
    children: [
      {
        path: "/benificiary",
        element: <AddBenificiaryPage />,
      },
    ],
  },
]);

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
