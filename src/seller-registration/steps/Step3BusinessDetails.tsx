import { Box, Button, TextField } from "@mui/material";

export default function Step3BusinessDetails() {
  return (
    <Box>
      <TextField fullWidth label="Owner Name" margin="normal" />
      <TextField fullWidth label="PAN Number" margin="normal" />
      <TextField fullWidth label="GST Number" margin="normal" />

      <Button fullWidth variant="contained">
        Save & Continue
      </Button>
    </Box>
  );
}
