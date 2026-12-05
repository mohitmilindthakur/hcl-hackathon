import { useState } from "react";
import { Alert, Box, Button, TextField, Typography } from "@mui/material";

const emptyValues = {
  accountNumber: "",
  confirmAccountNumber: "",
  nickname: "",
  bankName: "",
  ifsc: "",
};

const ifscPattern = /^[A-Z]{4}0[A-Z0-9]{6}$/;

export default function CreateBenificiaryForm() {
  const [values, setValues] = useState(emptyValues);
  const [saved, setSaved] = useState([]);
  const [error, setError] = useState("");

  const mismatch =
    values.confirmAccountNumber.length > 0 &&
    values.accountNumber !== values.confirmAccountNumber;

  function update(name, transform) {
    return (event) => {
      const next = transform ? transform(event.target.value) : event.target.value;
      setValues((current) => ({ ...current, [name]: next }));
      setError("");
    };
  }

  function clearForm() {
    setValues(emptyValues);
    setError("");
  }

  function handleSubmit(event) {
    event.preventDefault();
    const accountNumber = values.accountNumber.trim();
    const confirmAccountNumber = values.confirmAccountNumber.trim();
    const bankName = values.bankName.trim();
    const ifsc = values.ifsc.trim().toUpperCase();
    const nickname = values.nickname.trim();

    if (!/^\d{6,18}$/.test(accountNumber)) {
      setError("Enter an account number of 6 to 18 digits.");
      return;
    }
    if (accountNumber !== confirmAccountNumber) {
      setError("The account numbers do not match.");
      return;
    }
    if (!bankName) {
      setError("Enter the bank name.");
      return;
    }
    if (!ifscPattern.test(ifsc)) {
      setError("Enter an 11-character IFSC, for example ABCD0123456.");
      return;
    }

    setSaved((current) => [
      {
        id: `${accountNumber}-${ifsc}-${current.length}`,
        nickname: nickname || "Untitled account",
        bankName,
        accountNumber,
        ifsc,
      },
      ...current,
    ]);
    setValues(emptyValues);
    setError("");
  }

  return (
    <Box>
      {error ? (
        <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
          {error}
        </Alert>
      ) : null}

      <Box
        component="form"
        noValidate
        onSubmit={handleSubmit}
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
          gap: 2,
        }}
      >
        <Field
          id="account-number"
          label="Account number"
          value={values.accountNumber}
          onChange={update("accountNumber")}
          placeholder="Enter the account number"
          slotProps={{
            htmlInput: { inputMode: "numeric", autoComplete: "off" },
          }}
        />
        <Field
          id="confirm-account-number"
          label="Confirm account number"
          value={values.confirmAccountNumber}
          onChange={update("confirmAccountNumber")}
          placeholder="Type it once more"
          error={mismatch}
          helperText={mismatch ? "These numbers do not match yet." : " "}
          slotProps={{
            htmlInput: { inputMode: "numeric", autoComplete: "off" },
          }}
        />
        <Field
          id="account-nickname"
          label="Account nickname"
          value={values.nickname}
          onChange={update("nickname")}
          placeholder="Rent, school fees, family"
        />
        <Field
          id="bank-name"
          label="Bank name"
          value={values.bankName}
          onChange={update("bankName")}
          placeholder="Name of the payee bank"
        />
        <Field
          id="ifsc-code"
          label="IFSC code"
          value={values.ifsc}
          onChange={update("ifsc", (value) => value.toUpperCase())}
          placeholder="ABCD0123456"
          helperText="11 characters: 4 letters, a 0, then 6 letters or digits."
          slotProps={{
            htmlInput: {
              autoComplete: "off",
              maxLength: 11,
              spellCheck: "false",
            },
          }}
          sx={{ gridColumn: { sm: "1 / -1" }, maxWidth: { sm: "calc(50% - 8px)" } }}
        />

        <Box
          sx={{
            gridColumn: "1 / -1",
            display: "flex",
            justifyContent: "flex-end",
            gap: 1,
          }}
        >
          <Button type="button" onClick={clearForm} sx={{ color: "text.secondary" }}>
            Clear
          </Button>
          <Button type="submit" variant="contained">
            Save beneficiary
          </Button>
        </Box>
      </Box>

      {saved.length > 0 ? (
        <Box sx={{ mt: 3, pt: 2.5, borderTop: "1px solid", borderColor: "divider" }}>
          <Typography sx={{ fontSize: 13, fontWeight: 700, letterSpacing: "0.04em" }}>
            Saved for this session
          </Typography>
          <Box sx={{ mt: 1.5, display: "grid", gap: 1.25 }}>
            {saved.map((payee) => (
              <Box
                key={payee.id}
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 2,
                  py: 0.5,
                }}
              >
                <Box>
                  <Typography sx={{ fontWeight: 650 }}>{payee.nickname}</Typography>
                  <Typography sx={{ fontSize: 13, color: "text.secondary" }}>
                    {payee.bankName} · ••{payee.accountNumber.slice(-4)}
                  </Typography>
                </Box>
                <Typography
                  sx={{ fontSize: 13, fontWeight: 600, fontVariantNumeric: "tabular-nums" }}
                >
                  {payee.ifsc}
                </Typography>
              </Box>
            ))}
          </Box>
        </Box>
      ) : null}
    </Box>
  );
}

function Field({ id, label, sx, ...props }) {
  return (
    <Box sx={sx}>
      <Typography
        component="label"
        htmlFor={id}
        sx={{
          display: "block",
          mb: 0.75,
          fontSize: 13,
          fontWeight: 650,
          color: "#24312B",
        }}
      >
        {label}
      </Typography>
      <TextField id={id} fullWidth {...props} />
    </Box>
  );
}
