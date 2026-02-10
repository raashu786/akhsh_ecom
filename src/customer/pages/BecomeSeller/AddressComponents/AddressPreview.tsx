import React from "react";
import { Box, Typography, Paper } from "@mui/material";

const AddressPreview = ({ address }: { address: string }) => {
  return (
    <Paper elevation={3} style={{ padding: 16, marginTop: 16 }}>
      <Typography variant="subtitle1">Complete Address</Typography>
      <Typography variant="body2">{address || "No address selected yet."}</Typography>
    </Paper>
  );
};

export default AddressPreview;