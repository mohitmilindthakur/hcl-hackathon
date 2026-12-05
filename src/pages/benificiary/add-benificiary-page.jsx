import { Button } from "@mui/material";
import { Link, useNavigate } from "react-router";
import CreateBenificiaryForm from "../../components/benificiary/createBenificiaryForm";
import { useBeneficiaries } from "../../context/BeneficiaryContext";

export default function AddBenificiaryPage() {
  const navigate = useNavigate();
  const { addBeneficiary } = useBeneficiaries();

  function handleSave(values) {
    addBeneficiary(values);
    navigate("/benificiary");
  }

  return (
    <>
      <Button component={Link} to="/benificiary">
        Back to list
      </Button>
      <CreateBenificiaryForm onSave={handleSave} />
    </>
  );
}
