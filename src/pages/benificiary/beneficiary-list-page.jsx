import {
  Box,
  Button,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { Link } from "react-router";
import { useBeneficiaries } from "../../context/BeneficiaryContext";

function maskAccount(accountNumber) {
  return `•••• ${accountNumber.slice(-4)}`;
}

function formatLimit(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value));
}

export default function BeneficiaryListPage() {
  const { beneficiaries } = useBeneficiaries();

  return (
    <Box>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", sm: "center" }}
        spacing={2}
        sx={{ mb: 2 }}
      >
        <Box>
          <Typography component="h5" variant="h5">
            Your beneficiaries
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Accounts saved for transfers
          </Typography>
        </Box>
        <Button component={Link} to="/benificiary/add" variant="contained">
          Add beneficiary
        </Button>
      </Stack>

      <TableContainer component={Paper} variant="outlined">
        <Table aria-label="Beneficiaries">
          <TableHead>
            <TableRow>
              <TableCell>Account</TableCell>
              <TableCell>Bank</TableCell>
              <TableCell>IFSC</TableCell>
              <TableCell>Transfer limit</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {beneficiaries.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5}>No beneficiaries yet.</TableCell>
              </TableRow>
            ) : (
              beneficiaries.map((beneficiary) => (
                <TableRow key={beneficiary.id}>
                  <TableCell>
                    {maskAccount(beneficiary.accountNumber)}
                  </TableCell>
                  <TableCell>{beneficiary.bankName}</TableCell>
                  <TableCell>{beneficiary.ifsc}</TableCell>
                  <TableCell>
                    {formatLimit(beneficiary.transferLimit)}
                  </TableCell>
                  <TableCell>
                    <Button
                      component={Link}
                      to={`/benificiary/${beneficiary.id}/edit`}
                      variant="contained"
                      color="secondary"
                      size="small"
                    >
                      Edit
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}
