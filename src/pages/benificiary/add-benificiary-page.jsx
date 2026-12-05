import { Box, Typography } from "@mui/material";
import CreateBenificiaryForm from "../../components/benificiary/createBenificiaryForm";
import Surface from "../../components/Surface";

const checks = [
  "Type the account number twice. The two entries have to match.",
  "The IFSC should belong to the bank name you enter.",
  "A nickname is only a label for you. The payee never sees it.",
];

export default function AddBenificiaryPage() {
  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "1fr", lg: "minmax(0, 1fr) 300px" },
        gap: 2.5,
        alignItems: "start",
      }}
    >
      <Surface sx={{ p: { xs: 2.5, md: 3.5 } }}>
        <Typography
          component="h2"
          sx={{ fontFamily: '"Fraunces", Georgia, serif', fontSize: 26 }}
        >
          New beneficiary
        </Typography>
        <Typography sx={{ mt: 0.75, mb: 2.5, color: "text.secondary", maxWidth: 520 }}>
          Enter the account the way it appears on the passbook or cheque.
        </Typography>
        <CreateBenificiaryForm />
      </Surface>

      <Surface sx={{ p: { xs: 2.5, md: 3 } }}>
        <Typography
          component="h2"
          sx={{ fontFamily: '"Fraunces", Georgia, serif', fontSize: 22 }}
        >
          Before you save
        </Typography>
        <Box component="ul" sx={{ m: 0, mt: 1.5, pl: 2.25, display: "grid", gap: 1.25 }}>
          {checks.map((check) => (
            <Typography
              key={check}
              component="li"
              sx={{ color: "text.secondary", fontSize: 14.5, lineHeight: 1.55 }}
            >
              {check}
            </Typography>
          ))}
        </Box>
      </Surface>
    </Box>
  );
}
