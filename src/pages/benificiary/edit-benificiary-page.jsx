import { Box, Button, Typography } from "@mui/material";
import { Link, useNavigate, useParams } from "react-router";
import CreateBenificiaryForm from "../../components/benificiary/createBenificiaryForm";
import { useBeneficiaries } from "../../context/BeneficiaryContext";

export default function EditBenificiaryPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { beneficiaries, updateBeneficiary } = useBeneficiaries();
  const beneficiary = beneficiaries.find((item) => item.id === id);

  function handleSave(values) {
    updateBeneficiary(id, values);
    navigate("/benificiary");
  }

  if (!beneficiary) {
    return (
      <Box>
        <Typography component="h2" variant="h5">
          Beneficiary not found
        </Typography>
        <Button component={Link} to="/benificiary" variant="contained" sx={{ mt: 2 }}>
          Back to list
        </Button>
      </Box>
    );
  }

  return (
    <>
      <Button component={Link} to="/benificiary">
        Back to list
      </Button>
      <CreateBenificiaryForm
        title="Edit Benificiary"
        submitLabel="Save changes"
        initialValues={beneficiary}
        onSave={handleSave}
      />
    </>
  );
}
