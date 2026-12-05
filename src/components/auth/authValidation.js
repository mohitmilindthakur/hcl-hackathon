const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const CUSTOMER_ID_REGEX = /^[A-Z0-9]{12}$/;

export const PASSWORD_RULES = [
  {
    id: "length",
    label: "8–128 characters",
    test: (val) => val.length >= 8 && val.length <= 128,
  },
  {
    id: "uppercase",
    label: "One uppercase letter (A–Z)",
    test: (val) => /[A-Z]/.test(val),
  },
  {
    id: "lowercase",
    label: "One lowercase letter (a–z)",
    test: (val) => /[a-z]/.test(val),
  },
  {
    id: "number",
    label: "One number (0–9)",
    test: (val) => /[0-9]/.test(val),
  },
  {
    id: "special",
    label: "One special character (!@#$%^&*...)",
    test: (val) => /[^A-Za-z0-9\s]/.test(val),
  },
  {
    id: "noSpaces",
    label: "No spaces",
    test: (val) => val.length > 0 && !/\s/.test(val),
  },
];

export function normalizeCustomerId(customerId = "") {
  return customerId.trim().toUpperCase();
}

export function validateCustomerId(customerId = "") {
  const normalized = normalizeCustomerId(customerId);
  if (!normalized) {
    return "Customer ID is required";
  }
  if (!/^[A-Z0-9]+$/.test(normalized)) {
    return "Customer ID must contain only letters and numbers";
  }
  if (normalized.length !== 12) {
    return "Customer ID must be exactly 12 alphanumeric characters";
  }
  return "";
}

export function validateStrongPassword(password = "", customerId = "") {
  if (!password) {
    return "Password is required";
  }
  if (password.length < 8) {
    return "Password must be at least 8 characters";
  }
  if (password.length > 128) {
    return "Password must be at most 128 characters";
  }
  if (/\s/.test(password)) {
    return "Password must not contain spaces";
  }
  if (!/[A-Z]/.test(password)) {
    return "Password must include at least one uppercase letter";
  }
  if (!/[a-z]/.test(password)) {
    return "Password must include at least one lowercase letter";
  }
  if (!/[0-9]/.test(password)) {
    return "Password must include at least one number";
  }
  if (!/[^A-Za-z0-9\s]/.test(password)) {
    return "Password must include at least one special character";
  }
  const normalizedId = normalizeCustomerId(customerId);
  if (normalizedId && password.toUpperCase().includes(normalizedId)) {
    return "Password must not contain your Customer ID";
  }
  return "";
}

function validateEmail(email) {
  const normalized = email.trim();
  if (!normalized) {
    return "Email is required";
  }
  if (!EMAIL_REGEX.test(normalized)) {
    return "Enter a valid email address";
  }
  return "";
}

/**
 * Validates login form inputs before submitting to the API.
 */
export function validateLoginValues({ customerId, password }) {
  const errors = {};
  const customerIdError = validateCustomerId(customerId);
  if (customerIdError) {
    errors.customerId = customerIdError;
  }
  if (!password) {
    errors.password = "Password is required";
  } else if (password.length > 128) {
    errors.password = "Password must be at most 128 characters";
  }
  return errors;
}

/**
 * Validates registration form inputs against the backend registration rules.
 */
export function validateRegisterValues({
  name,
  email,
  password,
  confirmPassword,
}) {
  const errors = {};
  const trimmedName = name.trim();
  if (trimmedName.length < 2) {
    errors.name = "Name must be at least 2 characters";
  } else if (trimmedName.length > 120) {
    errors.name = "Name must be at most 120 characters";
  }

  const emailError = validateEmail(email);
  if (emailError) {
    errors.email = emailError;
  }

  const passwordError = validateStrongPassword(password);
  if (passwordError) {
    errors.password = passwordError;
  }

  if (!confirmPassword) {
    errors.confirmPassword = "Please confirm your password";
  } else if (confirmPassword !== password) {
    errors.confirmPassword = "Passwords do not match";
  }

  return errors;
}

/**
 * Maps an API error into field-level messages and a top-level alert message.
 */
export function extractApiErrors(error, fallbackMessage) {
  const fieldErrors = {};
  if (Array.isArray(error?.details)) {
    for (const detail of error.details) {
      if (detail?.path && detail?.message && !fieldErrors[detail.path]) {
        fieldErrors[detail.path] = detail.message;
      }
    }
  }

  const formError =
    Object.keys(fieldErrors).length > 0 && error?.code === "VALIDATION_ERROR"
      ? "Please fix the highlighted fields."
      : error?.message || fallbackMessage;

  return { fieldErrors, formError };
}
