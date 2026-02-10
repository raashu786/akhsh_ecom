import React from "react";
import {
  Box,
  Paper,
  Typography,
  Radio,
  Fade,
} from "@mui/material";

interface Option {
  label: string;
  value: string;
  icon?: React.ReactNode;
}

interface BoxRadioGroupProps {
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  options: Option[];
}

const BoxRadioGroup: React.FC<BoxRadioGroupProps> = ({
  name,
  value,
  onChange,
  options,
}) => {
  return (
    <Box
      display="flex"
      flexDirection={{ xs: "column", sm: "row" }}
      gap={2}
      mt={2}
    >
      {options.map((option) => {
        const selected = value === option.value;
        return (
          <Fade in timeout={300} key={option.value}>
            <Paper
              onClick={() =>
                onChange({ target: { name, value: option.value } } as any)
              }
              sx={{
                flex: 1,
                minWidth: 100,
                px: 2,
                py: 1.5,
                borderRadius: 1,
                cursor: "pointer",
                border: selected ? "1px solid #00927c" : "1px solid #ccc",
                backgroundColor: selected ? "#D8FAF2" : "#fff",
                boxShadow: selected
                  ? "0 2px 4px rgba(0,0,0,0.1)"
                  : "0 2px 4px rgba(0,0,0,0.1)",
                transition: "all 0.3s ease",
                transform: selected ? "scale(1.02)" : "scale(1)",

                "&:hover": {
                  borderColor: "#1976d2",
                  transform: "scale(1.02)",
                },
                "&:active": {
                  transform: "scale(0.98)",
                },
              }}
            >
              <Radio
                checked={selected}
                value={option.value}
                name={name}
                onChange={onChange}
                sx={{ display: "none" }}
              />
              <Box
                display="flex"
                alignItems="center"
                justifyContent="center"
                gap={1}
                color={selected ? "#1976d2" : "#757575"}
              >
                {option.icon}
                <Typography
                  variant="body1"
                  fontWeight={selected ? "bold" : "normal"}
                >
                  {option.label}
                </Typography>
              </Box>
            </Paper>
          </Fade>
        );
      })}
    </Box>
  );
};

export default BoxRadioGroup;
