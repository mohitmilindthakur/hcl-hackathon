import {
  Box,
  Chip,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";

import {
  formatCurrency,
  formatDateTime,
  maskAccountNumber,
} from "../utils/transferUtils";

export default function TransactionHistory({ transactions }) {
  if (!transactions || transactions.length === 0) {
    return (
      <Paper variant="outlined" sx={{ p: 4, textAlign: "center" }}>
        <Typography color="text.secondary">
          No transactions found for your account yet.
        </Typography>
      </Paper>
    );
  }

  return (
    <TableContainer component={Paper} variant="outlined">
      <Table size="small" aria-label="transaction history">
        <TableHead>
          <TableRow sx={{ backgroundColor: "action.hover" }}>
            <TableCell>
              <strong>Date</strong>
            </TableCell>
            <TableCell>
              <strong>Transaction ID / Ref</strong>
            </TableCell>
            <TableCell>
              <strong>Beneficiary</strong>
            </TableCell>
            <TableCell>
              <strong>Type</strong>
            </TableCell>
            <TableCell>
              <strong>Remarks</strong>
            </TableCell>
            <TableCell align="right">
              <strong>Amount</strong>
            </TableCell>
            <TableCell align="center">
              <strong>Status</strong>
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {transactions.map((txn) => (
            <TableRow key={txn.transactionId} hover>
              <TableCell sx={{ whiteSpace: "nowrap" }}>
                {formatDateTime(txn.date)}
              </TableCell>
              <TableCell>
                <Box>
                  <Typography variant="body2" fontWeight={600}>
                    {txn.transactionId}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {txn.referenceNumber}
                  </Typography>
                </Box>
              </TableCell>
              <TableCell>
                <Box>
                  <Typography variant="body2">{txn.beneficiaryName}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {maskAccountNumber(txn.beneficiaryAccountNumber)}
                  </Typography>
                </Box>
              </TableCell>
              <TableCell>
                <Chip
                  label={txn.type || "DEBIT"}
                  size="small"
                  variant="outlined"
                  color="primary"
                />
              </TableCell>
              <TableCell sx={{ maxWidth: 200 }}>
                <Typography variant="body2" noWrap title={txn.remarks}>
                  {txn.remarks || "-"}
                </Typography>
              </TableCell>
              <TableCell align="right" sx={{ whiteSpace: "nowrap" }}>
                <Typography variant="body2" fontWeight={600} color="error.main">
                  - {formatCurrency(txn.amount)}
                </Typography>
              </TableCell>
              <TableCell align="center">
                <Chip
                  label={txn.status}
                  size="small"
                  color={txn.status === "SUCCESS" ? "success" : "error"}
                />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
