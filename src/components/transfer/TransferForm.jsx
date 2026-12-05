import { useState } from "react";
import { Box, Button, MenuItem, TextField, Typography } from "@mui/material";
import { formatInr, maskAccount } from "../../utils/format";

function validate(values) {
  const errors = {};
  if (!values.fromAccountId) errors.fromAccountId = "Select an account";
  if (!values.beneficiaryId) errors.beneficiaryId = "Select a beneficiary";

  const amount = Number(values.amount);
  if (String(values.amount).trim() === "") {
    errors.amount = "Amount is required";
  } else if (Number.isNaN(amount) || amount <= 0) {
    errors.amount = "Enter an amount greater than 0";
  }

  if (values.remarks.trim().length > 140) {
    errors.remarks = "Remarks must be at most 140 characters";
  }

  return errors;
}

export default function TransferForm({ accounts, beneficiaries, onSubmit, formError, busy }) {
  const [values, setValues] = useState({
    fromAccountId: "",
    beneficiaryId: "",
    amount: "",
    remarks: "",
  });
  const [errors, setErrors] = useState({});

  function handleChange(event) {
    const { name, value } = event.target;
    const nextValues = { ...values, [name]: value };
    const allErrors = validate(nextValues);
    setValues(nextValues);
    setErrors((current) => ({ ...current, [name]: allErrors[name] || "" }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = validate(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const remarks = values.remarks.trim();
    await onSubmit({
      fromAccountId: Number(values.fromAccountId),
      beneficiaryId: Number(values.beneficiaryId),
      amount: Number(values.amount),
      ...(remarks ? { remarks } : {}),
    });
  }

  return (
    <Box
      component="form"
      onSubmit={handleSubmit}
      noValidate
      sx={{ display: "flex", flexDirection: "column", width: "100%", maxWidth: 420 }}
    >
      <TextField
        select
        fullWidth
        name="fromAccountId"
        label="From account"
        value={values.fromAccountId}
        onChange={handleChange}
        error={Boolean(errors.fromAccountId)}
        helperText={errors.fromAccountId}
      >
        <MenuItem value="">Select an account</MenuItem>
        {accounts.map((account) => (
          <MenuItem key={account.id} value={String(account.id)}>
            {account.accountName} · {account.maskedAccountNumber} · {formatInr(account.availableBalance)}
          </MenuItem>
        ))}
      </TextField>

      <TextField
        select
        fullWidth
        name="beneficiaryId"
        label="Beneficiary"
        value={values.beneficiaryId}
        onChange={handleChange}
        error={Boolean(errors.beneficiaryId)}
        helperText={errors.beneficiaryId}
        sx={{ my: 2 }}
      >
        <MenuItem value="">Select a beneficiary</MenuItem>
        {beneficiaries.map((beneficiary) => (
          <MenuItem key={beneficiary.id} value={String(beneficiary.id)}>
            {beneficiary.nickname} · {beneficiary.bankName} · {maskAccount(beneficiary.accountNumber)} · limit {formatInr(beneficiary.transferLimit)}
          </MenuItem>
        ))}
      </TextField>

      <TextField
        fullWidth
        name="amount"
        label="Amount"
        value={values.amount}
        onChange={handleChange}
        error={Boolean(errors.amount)}
        helperText={errors.amount}
      />

      <TextField
        fullWidth
        name="remarks"
        label="Remarks"
        value={values.remarks}
        onChange={handleChange}
        error={Boolean(errors.remarks)}
        helperText={errors.remarks || "Optional"}
        sx={{ my: 2 }}
      />

      {formError ? (
        <Typography color="error" variant="body2" sx={{ mb: 1 }}>
          {formError}
        </Typography>
      ) : null}

      <Button type="submit" variant="outlined" disabled={busy || beneficiaries.length === 0}>
        Continue
      </Button>
    </Box>
  );
}
