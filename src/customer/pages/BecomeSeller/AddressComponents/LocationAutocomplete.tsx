import React from "react";
import { TextField } from "@mui/material";

const LocationAutocomplete = ({ field, value, onChange, error, helperText }: any) => {
  return (
    <TextField
      fullWidth
      label={field.label}
      name={field.name}
      value={value}
      onChange={onChange}
      error={error}
      helperText={helperText}
    />
  );
};

export default LocationAutocomplete;
