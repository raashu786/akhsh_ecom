import { Box, Button, TextField } from "@mui/material";
import { useAppDispatch, useAppSelector } from "../../Redux Toolkit/Store";
import { submitSeller } from "../../Redux Toolkit/Customer/Customer/SellerRegistrationSlice";


export default function Step5BankDetails() {
  const dispatch = useAppDispatch();
  const { sellerId } = useAppSelector((s) => s.sellerRegistration);

  return (
    <Box>
      <TextField fullWidth label="Account Holder" margin="normal" />
      <TextField fullWidth label="Account Number" margin="normal" />
      <TextField fullWidth label="IFSC" margin="normal" />

      <Button
        fullWidth
        variant="contained"
        onClick={() => dispatch(submitSeller(sellerId!))}
      >
        Submit
      </Button>
    </Box>
  );
}
