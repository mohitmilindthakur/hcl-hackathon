import { useState } from "react";
import { Alert, Box, Button, CircularProgress, Link, TextField } from "@mui/material";
import { Link as RouterLink } from "react-router";
import { useAuth } from "../../context/useAuth.js";
import AuthCard from "./AuthCard.jsx";
import PasswordField from "./PasswordField.jsx";
import {
  extractApiErrors,
  normalizeCustomerId,
  validateLoginValues,
} from "./authValidation.js";

/**
 * Sign-in form integrated with `/api/v1/auth/login`.
 */
export default function LoginForm({
  onSuccess,
  onSwitchToRegister,
  registerPath = "/register",
  initialCustomerId = "",
}) {
  const { login } = useAuth();
  const [values, setValues] = useState({
    customerId: normalizeCustomerId(initialCustomerId),
    password: "",
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (field) => (event) => {
    const rawValue = event.target.value;
    const nextValue = field === "customerId" ? rawValue.toUpperCase() : rawValue;
    setValues((prev) => ({ ...prev, [field]: nextValue }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: "" }));
    }
    if (formError) {
      setFormError("");
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationErrors = validateLoginValues(values);
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    setFieldErrors({});
    setFormError("");

    try {
      const result = await login({
        customerId: normalizeCustomerId(values.customerId),
        password: values.password,
      });
      onSuccess?.(result);
    } catch (err) {
      const parsed = extractApiErrors(err, "Unable to sign in. Please try again.");
      setFieldErrors(parsed.fieldErrors);
      setFormError(parsed.formError);
    } finally {
      setSubmitting(false);
    }
  };

  const footer = (
    <>
      Don&apos;t have an account?{" "}
      {onSwitchToRegister ? (
        <Link component="button" type="button" variant="body2" fontWeight={600} onClick={onSwitchToRegister}>
          Create one
        </Link>
      ) : (
        <Link component={RouterLink} to={registerPath} variant="body2" fontWeight={600}>
          Create one
        </Link>
      )}
    </>
  );

  return (
    <AuthCard
      title="Welcome back"
      subtitle="Sign in with your 12-character Customer ID and password."
      footer={footer}
    >
      <Box component="form" onSubmit={handleSubmit} noValidate sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
        {formError && <Alert severity="error">{formError}</Alert>}

        <TextField
          label="Customer ID"
          name="customerId"
          type="text"
          autoComplete="username"
          placeholder="e.g. HCL123456789"
          required
          fullWidth
          value={values.customerId}
          onChange={handleChange("customerId")}
          error={Boolean(fieldErrors.customerId)}
          helperText={fieldErrors.customerId || "12 alphanumeric characters"}
          disabled={submitting}
          slotProps={{
            htmlInput: {
              maxLength: 12,
              style: { letterSpacing: "0.06em" },
            },
          }}
        />

        <PasswordField
          label="Password"
          name="password"
          autoComplete="current-password"
          required
          fullWidth
          value={values.password}
          onChange={handleChange("password")}
          error={Boolean(fieldErrors.password)}
          helperText={fieldErrors.password}
          disabled={submitting}
        />

        <Button
          type="submit"
          variant="contained"
          size="large"
          fullWidth
          disabled={submitting}
          sx={{ mt: 1, py: 1.25 }}
        >
          {submitting ? <CircularProgress size={24} color="inherit" /> : "Sign In"}
        </Button>
      </Box>
    </AuthCard>
  );
}
