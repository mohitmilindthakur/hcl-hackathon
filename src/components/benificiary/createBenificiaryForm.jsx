import { TextField } from "@mui/material";
export default function CreateBenificiaryForm() {
  return (
    <form>
      <div>
        <TextField label="Account Number"></TextField>
        <TextField label="Confirm Account Number"></TextField>
      </div>
    </form>
  );
}
