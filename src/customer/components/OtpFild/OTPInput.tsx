import React, { useState, useRef, useEffect } from 'react';
import { Box, TextField } from '@mui/material';

interface OTPInputProps {
  length: number;
  onChange: (otp: string) => void;
  error: boolean;
  value?: string;
}

const OTPInput: React.FC<OTPInputProps> = ({ 
  length = 6, 
  onChange, 
  error = false,
  value = ""
}) => {
  const [otp, setOtp] = useState<string[]>(new Array(length).fill(''));
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Initialize with value prop
  useEffect(() => {
    if (value) {
      const newOtp = value.split('').slice(0, length);
      const updatedOtp = [...new Array(length).fill('')];
      newOtp.forEach((digit, index) => {
        updatedOtp[index] = digit;
      });
      setOtp(updatedOtp);
      onChange(updatedOtp.join(''));
    }
  }, [value, length, onChange]);

  // Auto-focus first input on mount
  useEffect(() => {
    if (inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, []);

  const handleChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value.substring(value.length - 1);
    setOtp(newOtp);

    const combinedOtp = newOtp.join('');
    onChange(combinedOtp);

    // Move to next input if value entered
    if (value && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  return (
    <Box sx={{ display: 'flex', gap: 1.5, justifyContent: 'center' }}>
      {otp.map((digit, index) => (
        <TextField
        size='small'
  key={index}
  inputRef={(el) => (inputRefs.current[index] = el)}
  value={digit}
  onChange={(e) => handleChange(index, e.target.value)}
  onKeyDown={(e) => handleKeyDown(index, e)}
  inputProps={{
    maxLength: 1,
    style: {
      textAlign: "center",
      fontSize: "1.4rem",
      fontWeight: "bold",
      padding: "10px 0",
    },
  }}
  error={error}
  variant="outlined"
  sx={{
    width: 45,
    height: 45,

    "& .MuiOutlinedInput-root": {
      height: "100%",
      borderRadius: 1,

      /* Default border */
      "& fieldset": {
        borderWidth: "0.5px",
      },

      /* Hover */
      "&:hover fieldset": {
        borderWidth: "0.5px",
      },

      /* Focus */
      "&.Mui-focused fieldset": {
        borderWidth: "0.5px",
        boxShadow: "0 0 0 1px rgba(25, 118, 210, 0.08)",
      },

      "& input": {
        textAlign: "center",
      },
    },
  }}
/>

      ))}
    </Box>
  );
};

export default OTPInput; 