import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Link,
  TextField,
  Typography,
} from "@mui/material";
import { Link as RouterLink, useNavigate } from "react-router";
import { useAuth } from "../../context/useAuth.js";
import AuthCard from "./AuthCard.jsx";
import PasswordField from "./PasswordField.jsx";
import {
  extractApiErrors,
  PASSWORD_RULES,
  validateRegisterValues,
} from "./authValidation.js";

/**
 * Registration form integrated with `/api/v1/auth/register`.
 * Displays the auto-generated 12-character Customer ID upon completion.
 */
export default function RegisterForm({
  onSuccess,
  onSwitchToLogin,
  loginPath = "/login",
}) {
  const { register, completeAuth } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [registeredResult, setRegisteredResult] = useState(null);
  const [copied, setCopied] = useState(false);

  const handleChange = (field) => (event) => {
    const nextValue = event.target.value;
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
    const validationErrors = validateRegisterValues(values);
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    setFieldErrors({});
    setFormError("");

    try {
      const result = await register({
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
      });
      setRegisteredResult(result);
    } catch (err) {
      const parsed = extractApiErrors(err, "Unable to create account. Please try again.");
      setFieldErrors(parsed.fieldErrors);
      setFormError(parsed.formError);
    } finally {
      setSubmitting(false);
    }
  };

  const generatedCustomerId =
    registeredResult?.customerId || registeredResult?.user?.customerId || "";

  const handleCopyCustomerId = async () => {
    if (!generatedCustomerId) return;
    try {
      await navigator.clipboard.writeText(generatedCustomerId);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleContinueToDashboard = () => {
    completeAuth(registeredResult);
    onSuccess?.(registeredResult);
  };

  const handleGoToSignIn = () => {
    if (onSwitchToLogin) {
      onSwitchToLogin(generatedCustomerId);
      return;
    }
    navigate(loginPath, { state: { customerId: generatedCustomerId } });
  };

  if (registeredResult) {
    return (
      <AuthCard
        title="Account created"
        subtitle="Your unique 12-character Customer ID has been generated."
      >
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <Alert severity="success">
            Registration complete for {registeredResult.user?.email}. Save your Customer ID to sign in.
          </Alert>

          <Box
            sx={{
              p: 2,
              borderRadius: 2,
              bgcolor: "background.default",
              border: "1px solid",
              borderColor: "divider",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 1.5,
            }}
          >
            <Box>
              <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                Your Customer ID
              </Typography>
              <Typography
                variant="h6"
                sx={{
                  fontFamily: "monospace",
                  fontWeight: 700,
                  letterSpacing: "0.1em",
                  color: "primary.main",
                }}
              >
                {generatedCustomerId}
              </Typography>
            </Box>
            <Button variant="outlined" size="small" onClick={handleCopyCustomerId}>
              {copied ? "Copied" : "Copy"}
            </Button>
          </Box>

          <Button
            variant="contained"
            size="large"
            fullWidth
            onClick={handleContinueToDashboard}
            sx={{ py: 1.25 }}
          >
            Continue to Dashboard
          </Button>

          <Button
            variant="text"
            size="medium"
            fullWidth
            onClick={handleGoToSignIn}
          >
            Go to Sign In
          </Button>
        </Box>
      </AuthCard>
    );
  }

  const footer = (
    <>
      Already have an account?{" "}
      {onSwitchToLogin ? (
        <Link component="button" type="button" variant="body2" fontWeight={600} onClick={onSwitchToLogin}>
          Sign in
        </Link>
      ) : (
        <Link component={RouterLink} to={loginPath} variant="body2" fontWeight={600}>
          Sign in
        </Link>
      )}
    </>
  );

  return (
    <AuthCard
      title="Create your account"
      subtitle="Register with your email to generate your Customer ID."
      footer={footer}
    >
      <Box component="form" onSubmit={handleSubmit} noValidate sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
        {formError && <Alert severity="error">{formError}</Alert>}

        <TextField
          label="Full Name"
          name="name"
          type="text"
          autoComplete="name"
          required
          fullWidth
          value={values.name}
          onChange={handleChange("name")}
          error={Boolean(fieldErrors.name)}
          helperText={fieldErrors.name}
          disabled={submitting}
        />

        <TextField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          required
          fullWidth
          value={values.email}
          onChange={handleChange("email")}
          error={Boolean(fieldErrors.email)}
          helperText={fieldErrors.email}
          disabled={submitting}
        />

        <Box>
          <PasswordField
            label="Password"
            name="password"
            autoComplete="new-password"
            required
            fullWidth
            value={values.password}
            onChange={handleChange("password")}
            error={Boolean(fieldErrors.password)}
            helperText={fieldErrors.password}
            disabled={submitting}
          />
          <Box
            sx={{
              mt: 1,
              px: 1.5,
              py: 1,
              borderRadius: 1.5,
              bgcolor: "background.default",
              border: "1px solid",
              borderColor: "divider",
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
              gap: 0.5,
            }}
          >
            {PASSWORD_RULES.map((rule) => {
              const passed = values.password.length > 0 && rule.test(values.password);
              return (
                <Typography
                  key={rule.id}
                  variant="caption"
                  sx={{
                    color: passed ? "success.main" : "text.secondary",
                    fontWeight: passed ? 600 : 400,
                  }}
                >
                  {passed ? "✓ " : "• "}
                  {rule.label}
                </Typography>
              );
            })}
          </Box>
        </Box>

        <PasswordField
          label="Confirm Password"
          name="confirmPassword"
          autoComplete="new-password"
          required
          fullWidth
          value={values.confirmPassword}
          onChange={handleChange("confirmPassword")}
          error={Boolean(fieldErrors.confirmPassword)}
          helperText={fieldErrors.confirmPassword}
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
          {submitting ? <CircularProgress size={24} color="inherit" /> : "Create Account"}
        </Button>
      </Box>
    </AuthCard>
  );
}
