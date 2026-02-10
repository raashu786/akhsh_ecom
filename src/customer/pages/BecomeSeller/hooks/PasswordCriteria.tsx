// components/PasswordCriteria.tsx
import React from 'react';
import { Box, Typography } from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorIcon from '@mui/icons-material/Error';

interface CriteriaProps {
  label: string;
  isValid: boolean;
}

const PasswordCriteria: React.FC<CriteriaProps> = ({ label, isValid }) => (
  <Box display="flex" alignItems="center" gap={1} color={isValid ? 'green' : 'red'}>
    {isValid ? <CheckCircleIcon fontSize="small" /> : <ErrorIcon fontSize="small" />}
    <Typography variant="body2">{label}</Typography>
  </Box>
);

export default PasswordCriteria;
