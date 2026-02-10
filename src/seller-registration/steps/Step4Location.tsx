import { Box, Button, TextField } from "@mui/material";

export default function Step4Location() {
  return (
    <Box>
      <TextField fullWidth label="District" margin="normal" />
      <TextField fullWidth label="City" margin="normal" />
      <TextField fullWidth label="Area" margin="normal" />

      <Button fullWidth variant="contained">
        Save & Continue
      </Button>
    </Box>
  );
}
