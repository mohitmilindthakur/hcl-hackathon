import { useEffect, useState } from "react";
import { Box, Button, MenuItem, TextField, Typography } from "@mui/material";
import { useMaskOnBlur } from "../../hooks/maskOnBlur";
import { fetchBanks } from "../../services/beneficiaryApi";

function validate(values, isEdit, banks) {
  const errors = {};

  if (!isEdit) {
    const accountNumber = values.accountNumber.trim();
    if (accountNumber === "") {
      errors.accountNumber = "Account number is required";
    } else if (!/^[0-9]{6,18}$/.test(accountNumber)) {
      errors.accountNumber = "Account number should be 6 to 18 digits";
    }

    if (values.confirmAccountNumber.trim() === "") {
      errors.confirmAccountNumber = "Please retype the account number";
    } else if (accountNumber !== values.confirmAccountNumber.trim()) {
      errors.confirmAccountNumber = "Account numbers do not match";
    }

    if (!banks.includes(values.bankName)) {
      errors.bankName = "Select a bank";
    }

    const ifsc = values.ifsc.trim();
    if (ifsc === "") {
      errors.ifsc = "IFSC code is required";
    } else if (!/^[A-Za-z]{4}0[A-Za-z0-9]{6}$/.test(ifsc)) {
      errors.ifsc = "Enter a valid 11-character IFSC";
    }
  }

  const nickname = values.nickname.trim();
  if (nickname === "") {
    errors.nickname = "Nickname is required";
  } else if (nickname.length > 40) {
    errors.nickname = "Nickname must be at most 40 characters";
  }

  const limit = Number(values.transferLimit);
  if (String(values.transferLimit).trim() === "") {
    errors.transferLimit = "Transfer limit is required";
  } else if (Number.isNaN(limit) || limit <= 0) {
    errors.transferLimit = "Enter a transfer limit greater than 0";
  }

  return errors;
}

function buildForm(initialValues) {
  return {
    accountNumber: initialValues?.accountNumber ?? "",
    confirmAccountNumber: initialValues?.accountNumber ?? "",
    bankName: initialValues?.bankName ?? "",
    ifsc: initialValues?.ifsc ?? "",
    nickname: initialValues?.nickname ?? "",
    transferLimit:
      initialValues?.transferLimit === undefined || initialValues?.transferLimit === null
        ? ""
        : String(initialValues.transferLimit),
  };
}

export default function CreateBenificiaryForm({
  title = "Add New Benificiary",
  submitLabel = "Add Benificiary",
  initialValues,
  isEdit = false,
  onSubmit,
  formError = "",
  busy = false,
}) {
  const [values, setValues] = useState(() => buildForm(initialValues));
  const [errors, setErrors] = useState({});
  const [banks, setBanks] = useState([]);
  const [banksError, setBanksError] = useState("");
  const { maskProps: accountMaskProps } = useMaskOnBlur();
  const { maskProps: retypeAccountMaskProps } = useMaskOnBlur();

  useEffect(() => {
    let active = true;
    fetchBanks()
      .then((data) => {
        if (active) setBanks(Array.isArray(data) ? data : []);
      })
      .catch((error) => {
        if (active) setBanksError(error.message);
      });
    return () => {
      active = false;
    };
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;
    const nextValues = { ...values, [name]: value };
    const allErrors = validate(nextValues, isEdit, banks);

    setValues(nextValues);
    setErrors((current) => {
      const next = { ...current, [name]: allErrors[name] || "" };

      if (name === "accountNumber" || name === "confirmAccountNumber") {
        next.accountNumber = allErrors.accountNumber || "";
        if (nextValues.confirmAccountNumber !== "" || current.confirmAccountNumber) {
          next.confirmAccountNumber = allErrors.confirmAccountNumber || "";
        }
      }

      return next;
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = validate(values, isEdit, banks);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    await onSubmit(values);
  }

  return (
    <div>
      <Box sx={{ my: 2, typography: "subtitle2" }}>{title}</Box>
      <form
        className="create-benificiary-form"
        onSubmit={handleSubmit}
        noValidate
        style={{ display: "flex", flexDirection: "column", width: "100%", maxWidth: 420 }}
      >
        <Box>
          <TextField
            fullWidth
            name="accountNumber"
            label="Account Number"
            {...accountMaskProps}
            value={values.accountNumber}
            onChange={handleChange}
            disabled={isEdit}
            error={Boolean(errors.accountNumber)}
            helperText={errors.accountNumber}
          />
        </Box>
        {isEdit ? null : (
          <Box sx={{ my: 2 }}>
            <TextField
              fullWidth
              name="confirmAccountNumber"
              label="Retype Account Number"
              {...retypeAccountMaskProps}
              value={values.confirmAccountNumber}
              onChange={handleChange}
              error={Boolean(errors.confirmAccountNumber)}
              helperText={errors.confirmAccountNumber}
            />
          </Box>
        )}
        <Box sx={{ my: 2 }}>
          <TextField
            select
            fullWidth
            name="bankName"
            label="Bank Name"
            value={values.bankName}
            onChange={handleChange}
            disabled={isEdit || banks.length === 0}
            error={Boolean(errors.bankName || banksError)}
            helperText={errors.bankName || banksError || (banks.length === 0 ? "Loading banks…" : "")}
          >
            <MenuItem value="">Select a bank</MenuItem>
            {banks.map((bank) => (
              <MenuItem key={bank} value={bank}>
                {bank}
              </MenuItem>
            ))}
          </TextField>
        </Box>
        <Box sx={{ my: 2 }}>
          <TextField
            fullWidth
            name="ifsc"
            label="IFSC Code"
            value={values.ifsc}
            onChange={handleChange}
            disabled={isEdit}
            error={Boolean(errors.ifsc)}
            helperText={errors.ifsc}
          />
        </Box>
        <Box sx={{ my: 2 }}>
          <TextField
            fullWidth
            name="nickname"
            label="Nickname"
            value={values.nickname}
            onChange={handleChange}
            error={Boolean(errors.nickname)}
            helperText={errors.nickname || "A short name you will recognise"}
          />
        </Box>
        <Box sx={{ my: 2 }}>
          <TextField
            fullWidth
            name="transferLimit"
            label="Transfer Limit"
            value={values.transferLimit}
            onChange={handleChange}
            error={Boolean(errors.transferLimit)}
            helperText={errors.transferLimit}
          />
        </Box>
        {formError ? (
          <Typography color="error" variant="body2" sx={{ mb: 1 }}>
            {formError}
          </Typography>
        ) : null}
        <Button type="submit" variant="outlined" disabled={busy}>
          {submitLabel}
        </Button>
      </form>
    </div>
  );
}
