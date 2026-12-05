import { useState } from "react";
import { Box, Button, TextField } from "@mui/material";
import { useMaskOnBlur } from "../../hooks/maskOnBlur";

function validate(values) {
  const errors = {};

  if (values.accountNumber.trim() === "") {
    errors.accountNumber = "Account number is required";
  } else if (!/^[0-9]+$/.test(values.accountNumber.trim())) {
    errors.accountNumber = "Account number should contain only digits";
  }

  if (values.confirmAccountNumber.trim() === "") {
    errors.confirmAccountNumber = "Please retype the account number";
  } else if (values.accountNumber.trim() !== values.confirmAccountNumber.trim()) {
    errors.confirmAccountNumber = "Account numbers do not match";
  }

  if (values.bankName.trim() === "") {
    errors.bankName = "Bank name is required";
  }

  if (values.ifsc.trim() === "") {
    errors.ifsc = "IFSC code is required";
  } else if (values.ifsc.trim().length !== 11) {
    errors.ifsc = "IFSC code must be 11 characters";
  }

  const limit = Number(values.transferLimit);
  if (values.transferLimit.trim() === "") {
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
    transferLimit: initialValues?.transferLimit ?? "",
  };
}

export default function CreateBenificiaryForm({
  title = "Add New Benificiary",
  submitLabel = "Add Benificiary",
  initialValues,
  onSave,
}) {
  const [values, setValues] = useState(() => buildForm(initialValues));
  const [errors, setErrors] = useState({});
  const [saved, setSaved] = useState(false);
  const { maskProps: accountMaskProps } = useMaskOnBlur();
  const { maskProps: retypeAccountMaskProps } = useMaskOnBlur();

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
    setSaved(false);
  }

  function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = validate(values);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      setSaved(false);
      return;
    }

    if (onSave) {
      onSave(values);
      return;
    }

    setSaved(true);
  }

  return (
    <div>
      <Box sx={{ my: 2, typography: "subtitle2" }}>{title}</Box>
      <form className="create-benificiary-form" onSubmit={handleSubmit} noValidate>
        <Box>
          <TextField
            name="accountNumber"
            label="Account Number"
            {...accountMaskProps}
            value={values.accountNumber}
            onChange={handleChange}
            error={Boolean(errors.accountNumber)}
            helperText={errors.accountNumber}
          />
        </Box>
        <Box sx={{ my: 2 }}>
          <TextField
            name="confirmAccountNumber"
            label="Retype Account Number"
            {...retypeAccountMaskProps}
            value={values.confirmAccountNumber}
            onChange={handleChange}
            error={Boolean(errors.confirmAccountNumber)}
            helperText={errors.confirmAccountNumber}
          />
        </Box>
        <Box sx={{ my: 2 }}>
          <TextField
            name="bankName"
            label="Bank Name"
            value={values.bankName}
            onChange={handleChange}
            error={Boolean(errors.bankName)}
            helperText={errors.bankName}
          />
        </Box>
        <Box sx={{ my: 2 }}>
          <TextField
            name="ifsc"
            label="IFSC Code"
            value={values.ifsc}
            onChange={handleChange}
            error={Boolean(errors.ifsc)}
            helperText={errors.ifsc}
          />
        </Box>
        <Box sx={{ my: 2 }}>
          <TextField
            name="transferLimit"
            label="Transfer Limit"
            value={values.transferLimit}
            onChange={handleChange}
            error={Boolean(errors.transferLimit)}
            helperText={errors.transferLimit}
          />
        </Box>
        <Button type="submit" variant="outlined">
          {submitLabel}
        </Button>
        {saved ? <Box sx={{ mt: 2 }}>All fields look good.</Box> : null}
      </form>
    </div>
  );
}
