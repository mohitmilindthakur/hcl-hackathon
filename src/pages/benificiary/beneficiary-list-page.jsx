import { useEffect, useState } from "react";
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
import { fetchBeneficiaries } from "../../services/beneficiaryApi";
import { formatInr, maskAccount } from "../../utils/format";

export default function BeneficiaryListPage() {
  const [beneficiaries, setBeneficiaries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetchBeneficiaries()
      .then((data) => {
        if (active) setBeneficiaries(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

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
          <Typography component="h2" variant="h5">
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

      {error ? (
        <Typography color="error" sx={{ mb: 2 }}>
          {error}
        </Typography>
      ) : null}

      <TableContainer component={Paper} variant="outlined">
        <Table aria-label="Beneficiaries">
          <TableHead>
            <TableRow>
              <TableCell>Nickname</TableCell>
              <TableCell>Account</TableCell>
              <TableCell>Bank</TableCell>
              <TableCell>IFSC</TableCell>
              <TableCell>Transfer limit</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6}>Loading beneficiaries…</TableCell>
              </TableRow>
            ) : beneficiaries.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6}>No beneficiaries yet.</TableCell>
              </TableRow>
            ) : (
              beneficiaries.map((beneficiary) => (
                <TableRow key={beneficiary.id}>
                  <TableCell>{beneficiary.nickname}</TableCell>
                  <TableCell>{maskAccount(beneficiary.accountNumber)}</TableCell>
                  <TableCell>{beneficiary.bankName}</TableCell>
                  <TableCell>{beneficiary.ifsc}</TableCell>
                  <TableCell>{formatInr(beneficiary.transferLimit)}</TableCell>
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
