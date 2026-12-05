import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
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
import { accounts } from "../../data/accounts";

const offers = [
  {
    category: "PERSONAL LOAN",
    title: "A little more room to move",
    description:
      "A flexible personal loan with simple monthly repayments, tailored to your plans.",
    highlight: "Rates from 10.5% p.a.",
    detail: "No collateral required",
  },
  {
    category: "CREDIT CARD",
    title: "Make everyday spend count",
    description:
      "Enjoy rewards on dining, travel and the everyday purchases you already make.",
    highlight: "Up to 5% rewards",
    detail: "No joining fee",
  },
  {
    category: "FIXED DEPOSIT",
    title: "Give your savings a boost",
    description:
      "Choose a term that suits you and earn predictable returns on your savings.",
    highlight: "Up to 7.1% p.a.",
    detail: "Flexible tenures",
  },
];

export const Dashboard = () => (
  <Box sx={{ display: "grid", gap: 4 }}>
    <Box component="section" aria-labelledby="accounts-heading">
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", sm: "center" }}
        sx={{ mb: 2 }}
      >
        <Box>
          <Typography component="h2" variant="h5" id="accounts-heading">
            Your accounts
          </Typography>
          <Typography variant="body2" color="text.secondary">
            A quick look at your HCL Bank accounts
          </Typography>
        </Box>
        <Typography variant="body2" color="text.secondary">
          {accounts.length} accounts
        </Typography>
      </Stack>

      <TableContainer component={Paper} variant="outlined">
        <Table aria-label="Your bank accounts" sx={{ minWidth: 650 }}>
          <TableHead>
            <TableRow>
              <TableCell>Account</TableCell>
              <TableCell>Account number</TableCell>
              <TableCell>Available balance</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {accounts.map((account) => (
              <TableRow key={account.number}>
                <TableCell>
                  <Typography variant="subtitle2">{account.name}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {account.type}
                  </Typography>
                </TableCell>
                <TableCell>{account.number}</TableCell>
                <TableCell>{account.balance}</TableCell>
                <TableCell>
                  <Chip label={account.status} color="success" size="small" />
                </TableCell>
                <TableCell>
                  <Button
                    component={Link}
                    to={`/accounts/${account.id}`}
                    variant="contained"
                    color="secondary"
                    size="small"
                  >
                    View
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>

    <Box component="section" aria-labelledby="offers-heading">
      <Box sx={{ mb: 2 }}>
        <Typography component="h2" variant="h5" id="offers-heading">
          Picked for you
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Personal offers to help you make more of your money
        </Typography>
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" },
          gap: 2,
        }}
      >
        {offers.map((offer) => (
          <Card component="article" key={offer.category} variant="outlined">
            <CardContent>
              <Stack spacing={1.5}>
                <Chip
                  label={offer.category}
                  color="secondary"
                  size="small"
                  variant="outlined"
                />
                <Typography component="h3" variant="h6">
                  {offer.title}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {offer.description}
                </Typography>
                <Box sx={{ mt: 1 }}>
                  <Typography variant="subtitle1" color="primary">
                    {offer.highlight}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {offer.detail}
                  </Typography>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        ))}
      </Box>
    </Box>
  </Box>
);
