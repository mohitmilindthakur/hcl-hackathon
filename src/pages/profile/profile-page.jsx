import { useEffect, useState } from "react";
import { Box, Card, CardContent, Typography } from "@mui/material";
import RevealAccountNumber from "../../components/RevealAccountNumber";
import { fetchCurrentUser } from "../../services/authApi";
import { formatDate, maskAccount } from "../../utils/format";

export default function ProfilePage() {
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetchCurrentUser()
      .then((data) => {
        if (active) setUser(data.user);
      })
      .catch((err) => {
        if (active) setError(err.message);
      });
    return () => {
      active = false;
    };
  }, []);

  if (error) {
    return <Typography color="error">{error}</Typography>;
  }

  if (!user) {
    return <Typography>Loading profile…</Typography>;
  }

  const details = [
    ["Name", user.name],
    ["Email", user.email],
    ["Customer since", formatDate(user.createdAt)],
  ];

  return (
    <Box sx={{ display: "grid", gap: 2, maxWidth: 560 }}>
      <Box>
        <Typography component="h2" variant="h5">
          Your profile
        </Typography>
        <Typography variant="body2" color="text.secondary">
          The details on your HCL Bank customer record
        </Typography>
      </Box>

      <Card variant="outlined">
        <CardContent sx={{ display: "grid", gap: 2 }}>
          <Box>
            <Typography variant="caption" color="text.secondary">
              Customer ID
            </Typography>
            <Box>
              <RevealAccountNumber
                value={user.customerId}
                masked={maskAccount(user.customerId)}
                label="customer ID"
              />
            </Box>
          </Box>
          {details.map(([label, value]) => (
            <Box key={label}>
              <Typography variant="caption" color="text.secondary">
                {label}
              </Typography>
              <Typography>{value || "—"}</Typography>
            </Box>
          ))}
        </CardContent>
      </Card>
    </Box>
  );
}
