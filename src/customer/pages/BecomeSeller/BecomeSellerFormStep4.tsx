import React, { useEffect, useState } from "react";
import {
  Box,
  TextField,
  Typography,
  Grid,
  Card,
  CardContent,
  Chip,
  Paper,
  Avatar,
  Collapse,
  InputAdornment,
  Tooltip,
  LinearProgress,
  IconButton,
  Alert,
  CircularProgress,
  alpha,
  useTheme,
  Button,
  Divider,
  FormControlLabel,
  Checkbox,
} from "@mui/material";
import {
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  Info as InfoIcon,
  Verified as VerifiedIcon,
  Warning as WarningIcon,
  AccountBalance as AccountBalanceIcon,
  Security as SecurityIcon,
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
  Refresh as RefreshIcon,
  VerifiedUser as VerifiedUserIcon,
  LocationCity as LocationCityIcon,
  HomeWork as HomeWorkIcon,
  AccountCircle as AccountCircleIcon,
  Search as SearchIcon,
  Key as KeyIcon,
  Money as MoneyIcon,
  Lock as LockIcon,
  ArrowForward as ArrowForwardIcon,
  AddCircleOutline as AddCircleOutlineIcon,
  RemoveCircleOutline as RemoveCircleOutlineIcon,
  LocationOn as LocationOnIcon,
  Clear as ClearIcon,
  Close as CloseIcon,
  SearchOff as SearchOffIcon,
  Edit as EditIcon,
} from "@mui/icons-material";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";

interface Props {
  formik: any;
  setBankVerifiedGlobal: (value: boolean) => void;
}

interface BankData {
  BANK: string;
  BRANCH: string;
  ADDRESS: string;
  CITY: string;
  STATE: string;
  MICR: string;
  IFSC: string;
}

const BecomeSellerFormStep4: React.FC<Props> = ({ formik, setBankVerifiedGlobal }) => {
  const theme = useTheme();
  const { values, setFieldValue, touched, errors } = formik;
  const [loadingIFSC, setLoadingIFSC] = useState(false);
  const [loadingAccount, setLoadingAccount] = useState(false);
  const [showAccountNumber, setShowAccountNumber] = useState(false);
  const [verificationProgress, setVerificationProgress] = useState(0);
  const [showIFSCLookup, setShowIFSCLookup] = useState(false);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [foundBanks, setFoundBanks] = useState<BankData[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchType, setSearchType] = useState<"bank" | "branch" | "city">("bank");
  const [manualEntry, setManualEntry] = useState(false);
  const [ifscMaster, setIfscMaster] = useState<Record<string, BankData> | null>(null);

const [popularBanks] = useState([
  { BANK: "State Bank of India", IFSC: "SBIN0000001", CITY: "All India" },
  { BANK: "HDFC Bank", IFSC: "HDFC0000001", CITY: "All India" },
  { BANK: "ICICI Bank", IFSC: "ICIC0000001", CITY: "All India" },
  { BANK: "Axis Bank", IFSC: "UTIB0000001", CITY: "All India" },
  { BANK: "Punjab National Bank", IFSC: "PUNB0000001", CITY: "All India" },
]);
  const requiredFields = [
    "accountNumber",
    "ifscCode",
    "accountHolderName",
    "bankName",
    "branchName",
    "address",
    "city",
  ];

  // Calculate verification progress
  useEffect(() => {
    const filled = requiredFields.filter(
      (field) => values.bankDetails?.[field] && values.bankDetails[field].toString().trim() !== ""
    ).length;
    
    const progress = Math.round((filled / requiredFields.length) * 100);
    setVerificationProgress(progress);
  }, [values.bankDetails]);

  // Auto verification logic
  useEffect(() => {
    const allFilled = requiredFields.every(
      (field) => values.bankDetails?.[field] && values.bankDetails[field].toString().trim() !== ""
    );
    const allValid = requiredFields.every(
      (field) => !errors.bankDetails?.[field]
    );

    setBankVerifiedGlobal(allFilled && allValid);
  }, [values.bankDetails, errors.bankDetails, setBankVerifiedGlobal]);
const toTitleCase = (str: string) =>
  str
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());

  // Fetch IFSC details
  const fetchIFSCDetails = async (ifscCode: string) => {
    if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifscCode)) return;

    setLoadingIFSC(true);
    try {
      const { data } = await axios.get(`https://ifsc.razorpay.com/${ifscCode}`);
      
      // Update all fields at once
      await Promise.all([
  setFieldValue("bankDetails.bankName", toTitleCase(data.BANK || "")),
  setFieldValue("bankDetails.branchName", toTitleCase(data.BRANCH || "")),
  setFieldValue("bankDetails.address", toTitleCase(data.ADDRESS || "")),
  setFieldValue("bankDetails.city", toTitleCase(data.CITY || "")),
  setFieldValue("bankDetails.micr", data.MICR || ""),
]);
      
    } catch (error) {
      console.error("IFSC API Error:", error);
      // Show error but don't clear fields
    } finally {
      setLoadingIFSC(false);
    }
  };

  // Debounced IFSC fetch
  useEffect(() => {
    const { ifscCode } = values.bankDetails;
    if (ifscCode && ifscCode.length === 11) {
      const timeoutId = setTimeout(() => {
        fetchIFSCDetails(ifscCode);
      }, 500);
      return () => clearTimeout(timeoutId);
    }
  }, [values.bankDetails.ifscCode]);

  // Fetch account holder name
  useEffect(() => {
    const { accountNumber, ifscCode } = values.bankDetails;

    const fetchAccountDetails = async () => {
      if (accountNumber.length >= 9 && /^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifscCode)) {
        setLoadingAccount(true);
        try {
          const { data } = await axios.post("https://api.attestr.com/api/v1/public/finanx/acc", {
            acc: accountNumber,
            ifsc: ifscCode,
          });
          if (data?.accountHolderName) {
            // Preserve original case from API
            setFieldValue("bankDetails.accountHolderName", data.accountHolderName);
          }
        } catch {
          // Keep field empty on error
        } finally {
          setLoadingAccount(false);
        }
      }
    };

    const timeoutId = setTimeout(() => {
      fetchAccountDetails();
    }, 1000);
    return () => clearTimeout(timeoutId);
  }, [values.bankDetails.accountNumber, values.bankDetails.ifscCode]);

  // Search banks by name/branch
  const searchBanks = async () => {
  if (!searchQuery.trim()) return;

  setLookupLoading(true);
  setFoundBanks([]);

  try {
    const res = await axios.get(
      "http://localhost:5454/api/ifsc/search",
      {
        params: {
          [searchType]: searchQuery,
          limit: 10
        }
      }
    );

    setFoundBanks(res.data?.data || []);

  } catch (err) {
    console.error("IFSC search error:", err);
  } finally {
    setLookupLoading(false);
  }
};



  const handleSelectBank = (bank: BankData) => {
  setFieldValue("bankDetails.ifscCode", bank.IFSC || "");
  setFieldValue("bankDetails.bankName", toTitleCase(bank.BANK));
  setFieldValue("bankDetails.branchName", toTitleCase(bank.BRANCH));
  setFieldValue("bankDetails.address", toTitleCase(bank.ADDRESS));
  setFieldValue("bankDetails.city", toTitleCase(bank.CITY));
  setFieldValue("bankDetails.micr", bank.MICR || "");

  setShowIFSCLookup(false);
};


  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    if (name === "bankDetails.ifscCode") {
      // Only IFSC should be uppercase
      const sanitized = value.toUpperCase().replace(/[^A-Z0-9]/g, "");
      formik.setFieldValue(name, sanitized);
    } else if (name === "bankDetails.accountNumber") {
      const sanitized = value.replace(/\D/g, "");
      formik.setFieldValue(name, sanitized);
    } else if (name === "bankDetails.accountHolderName") {
      // Allow letters and spaces, preserve original case
      const sanitized = value.replace(/[^a-zA-Z\s]/g, "");
      formik.setFieldValue(name, sanitized);
    } else {
      // For all other fields, use default formik handler
      formik.handleChange(e);
    }
  };

  // Handle manual entry fields
  const handleManualEntryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    
    if (name === "manualBankName") {
      setFieldValue("bankDetails.bankName", value);
    } else if (name === "manualBranchName") {
      setFieldValue("bankDetails.branchName", value);
    } else if (name === "manualCity") {
      setFieldValue("bankDetails.city", value);
    }
  };

  const getFieldValidation = (fieldName: string) => {
    const value = values.bankDetails?.[fieldName] ?? "";
    const isTouched = touched.bankDetails?.[fieldName];
    const isError = errors.bankDetails?.[fieldName];
    const isValid = isTouched && !isError && value;

    return { isTouched, isError, isValid, value };
  };

  const isAllFieldsComplete = () => {
    return requiredFields.every(
      (field) => values.bankDetails?.[field] && 
      values.bankDetails[field].toString().trim() !== "" &&
      !errors.bankDetails?.[field]
    );
  };

  // Reset IFSC lookup
  const resetIFSCLookup = () => {
    setShowIFSCLookup(false);
    setFoundBanks([]);
    setSearchQuery("");
    setManualEntry(false);
  };

  return (
    <Box className="space-y-6">
      {/* Header Section */}
      

      {/* STEP 1: Essential Details Grid */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Paper
          elevation={0}
          sx={{
            p: 3,
            mb: 3,
            bgcolor: alpha(theme.palette.background.paper, 0.8),
            border: `1px solid ${alpha(theme.palette.divider, 0.2)}`,
            borderRadius: 1,
          }}
        >
          <Box display="flex" alignItems="center" gap={2} mb={3}>
            <Avatar sx={{ bgcolor: alpha(theme.palette.primary.main, 0.1), width: 36, height: 36 }}>
              <KeyIcon fontSize="small" color="primary" />
            </Avatar>
            <Box>
              <Typography variant="subtitle1" fontWeight="bold">
                Step 1: Enter Essential Details
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Start with account number, holder name, and IFSC code
              </Typography>
            </Box>
          </Box>

          <Grid container spacing={2}>
            {/* Account Holder Name */}
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                name="bankDetails.accountHolderName"
                label={
                  <Box display="flex" alignItems="center" gap={0.5}>
                    <AccountCircleIcon fontSize="small" />
                    <span>Account Holder Name *</span>
                  </Box>
                }
                value={values.bankDetails?.accountHolderName || ""}
                onChange={handleChange}
                onBlur={formik.handleBlur}
                error={touched.bankDetails?.accountHolderName && Boolean(errors.bankDetails?.accountHolderName)}
                helperText={
                  <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.70rem' }}>
                    Name as per bank records (letters and spaces only)
                  </Typography>
                }
                size="small"
                InputProps={{
                  endAdornment: values.bankDetails?.accountHolderName && (
                    <InputAdornment position="end">
                      {getFieldValidation("accountHolderName").isError ? (
                        <ErrorIcon color="error" fontSize="small" />
                      ) : (
                        <CheckCircleIcon color="success" fontSize="small" />
                      )}
                    </InputAdornment>
                  ),
                }}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    fontSize: "0.8rem",
                     fontWeight: 400,
                    borderRadius: 1,
                    "& fieldset": { borderWidth: "0.5px" },
                    "&:hover fieldset": { borderWidth: "0.5px" },
                    "&.Mui-focused fieldset": {
                      borderWidth: "0.5px",
                      boxShadow: "0 0 0 1px rgba(25, 118, 210, 0.08)",
                    },
                  },
                }}
               
              />
            </Grid>

            {/* Account Number */}
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                name="bankDetails.accountNumber"
                label={
                  <Box display="flex" alignItems="center" gap={0.5}>
                    <MoneyIcon fontSize="small" />
                    <span>Account Number *</span>
                  </Box>
                }
                value={values.bankDetails?.accountNumber || ""}
                onChange={handleChange}
                onBlur={formik.handleBlur}
                type={showAccountNumber ? "text" : "password"}
                error={touched.bankDetails?.accountNumber && Boolean(errors.bankDetails?.accountNumber)}
                helperText={
                  <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.70rem' }}>
                    9-18 digit account number
                  </Typography>
                }
                size="small"
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      {values.bankDetails?.accountNumber && (
                        <>
                          {getFieldValidation("accountNumber").isError ? (
                            <ErrorIcon color="error" fontSize="small" />
                          ) : (
                            <CheckCircleIcon color="success" fontSize="small" />
                          )}
                          <Tooltip title={showAccountNumber ? "Hide" : "Show"}>
                            <IconButton
                              size="small"
                              onClick={() => setShowAccountNumber(!showAccountNumber)}
                              sx={{ ml: 1 }}
                            >
                              {showAccountNumber ? <VisibilityOffIcon /> : <VisibilityIcon />}
                            </IconButton>
                          </Tooltip>
                        </>
                      )}
                    </InputAdornment>
                  ),
                }}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 1,
                    fontSize: "0.8rem",
                     fontWeight: 400,
                    "& fieldset": { borderWidth: "0.5px" },
                    "&:hover fieldset": { borderWidth: "0.5px" },
                    "&.Mui-focused fieldset": {
                      borderWidth: "0.5px",
                      boxShadow: "0 0 0 1px rgba(25, 118, 210, 0.08)",
                    },
                  },
                }}
              />
            </Grid>

            {/* IFSC Code */}
            <Grid item xs={12}>
              <Box display="flex" alignItems="center" gap={2}>
                <TextField
                  fullWidth
                  name="bankDetails.ifscCode"
                  label={
                    <Box display="flex" alignItems="center" gap={0.5}>
                      <KeyIcon fontSize="small" />
                      <span>IFSC Code *</span>
                    </Box>
                  }
                  value={values.bankDetails?.ifscCode || ""}
                  onChange={handleChange}
                  onBlur={formik.handleBlur}
                  placeholder="SBIN0001234"
                  error={touched.bankDetails?.ifscCode && Boolean(errors.bankDetails?.ifscCode)}
                  helperText={
                    <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.70rem' }}>
                      11-character code (letters and numbers only, e.g., SBIN0001234)
                    </Typography>
                  }
                  size="small"
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        {loadingIFSC ? (
                          <CircularProgress size={16} />
                        ) : values.bankDetails?.ifscCode ? (
                          getFieldValidation("ifscCode").isError ? (
                            <ErrorIcon color="error" fontSize="small" />
                          ) : (
                            <CheckCircleIcon color="success" fontSize="small" />
                          )
                        ) : null}
                      </InputAdornment>
                    ),
                  }}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: 1,
                      fontSize: "0.8rem",
                     fontWeight: 400,
                      "& fieldset": { borderWidth: "0.5px" },
                      "&:hover fieldset": { borderWidth: "0.5px" },
                      "&.Mui-focused fieldset": {
                        borderWidth: "0.5px",
                        boxShadow: "0 0 0 1px rgba(25, 118, 210, 0.08)",
                      },
                    },
                  }}
                />
                <motion.div
                  whileHover={{ scale: 1.05  }}
                  whileTap={{ scale:  0.95  }}
                                >
                <IconButton
          size="small"
          onClick={() => setShowIFSCLookup(!showIFSCLookup)}
          sx={{
           
            width:50,
            height: 50,
            bgcolor: showIFSCLookup ? "error.main" : "primary.main",
            color: showIFSCLookup ? "white" : "white",       
            borderRadius: 0,
                        "&:hover": {
                          bgcolor: showIFSCLookup ? "primary.dark" : "grey.300",
                        },
                        "&.Mui-disabled": {
                          bgcolor: "grey.100",
                          color: "grey.400",
                        },
            mb:5,
          }}
        >
           <motion.div
                          animate={{ x: [0, 5, 0] }}
                          transition={{ repeat: Infinity, duration: 1.5 }}
                        >
                           {showIFSCLookup ? (
            <CloseIcon />
          ) : (
            <SearchIcon />
          )}
                        </motion.div>
         
        </IconButton>
        </motion.div>
              </Box>

              {/* IFSC Lookup Section */}
              <AnimatePresence>
  {showIFSCLookup && (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.2 }}
    >
      <Paper
        elevation={0}
        sx={{
          mt: 2,
          p: 2.5,
          bgcolor: alpha(theme.palette.background.paper, 0.95),
          border: `1px solid ${alpha(theme.palette.divider, 0.15)}`,
          borderRadius: 2,
          backdropFilter: 'blur(10px)',
          boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
        }}
      >
        {/* Header */}
        <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
          <Box display="flex" alignItems="center" gap={1.5}>
            <Avatar
              sx={{
                width: 32,
                height: 32,
                bgcolor: alpha(theme.palette.primary.main, 0.1),
                color: theme.palette.primary.main,
              }}
            >
              <SearchIcon fontSize="small" />
            </Avatar>
            <Box>
              <Typography variant="subtitle2" fontWeight="bold">
                Find Bank by IFSC
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Search by bank, branch, or city
              </Typography>
            </Box>
          </Box>
          <Tooltip title="Close search">
            <IconButton size="small" onClick={resetIFSCLookup}>
              <CloseIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>

        {/* Search Type Selector */}
        <Box sx={{ mb: 3 }}>
          <Typography variant="caption" fontWeight="medium" display="block" mb={1} color="text.secondary">
            Search Type
          </Typography>
          <Box display="flex" gap={0.5}>
            {[
              { key: "bank", label: "Bank Name", icon: <AccountBalanceIcon fontSize="small" /> },
              { key: "branch", label: "Branch", icon: <LocationOnIcon fontSize="small" /> },
              { key: "city", label: "City", icon: <LocationCityIcon fontSize="small" /> },
            ].map((type) => (
              <Chip
                key={type.key}
                icon={type.icon}
                label={type.label}
                size="small"
                onClick={() => setSearchType(type.key as any)}
                sx={{
                  flex: 1,
                  borderRadius: 1,
                  border: searchType === type.key ? `1px solid ${theme.palette.primary.main}` : 'none',
                  bgcolor: searchType === type.key 
                    ? alpha(theme.palette.primary.main, 0.4) 
                    : alpha(theme.palette.action.hover, 0.4),
                  fontWeight: searchType === type.key ? 600 : 400,
                  "&:hover": {
                    bgcolor: alpha(theme.palette.primary.main, 0.4),
                  },
                }}
              />
            ))}
          </Box>
        </Box>

        {/* Search Input */}
        <Box sx={{ mb: 2.5 }}>
          <Box display="flex" gap={1} alignItems="center">
            <TextField
  fullWidth
  size="small"
  placeholder={
    searchType === "bank"
      ? "e.g., State Bank of India, HDFC Bank"
      : searchType === "branch"
      ? "e.g., Main Branch, MG Road Branch"
      : "e.g., Mumbai, Delhi, Bangalore"
  }
  value={searchQuery}
  onChange={(e) => setSearchQuery(e.target.value)}
  onKeyDown={(e) => e.key === "Enter" && searchBanks()}
  InputProps={{
    startAdornment: (
      <InputAdornment position="start">
        <SearchIcon fontSize="small" color="action" />
      </InputAdornment>
    ),
    endAdornment: searchQuery && (
      <InputAdornment position="end">
        <IconButton
          size="small"
          onClick={() => setSearchQuery("")}
          sx={{ opacity: 0.7 }}
        >
          <ClearIcon fontSize="small" />
        </IconButton>
      </InputAdornment>
    ),
    sx: {
      borderRadius: 1.5,
      bgcolor: alpha(theme.palette.background.default, 0.8),

      /* IMPORTANT – fieldset must be here */
      "& fieldset": {
        borderWidth: "0.5px !important",
      },

      "&:hover fieldset": {
        borderWidth: "0.5px !important",
      },

      "&.Mui-focused fieldset": {
        borderWidth: "0.5px !important",
      },

      "&:hover": {
        bgcolor: alpha(theme.palette.background.default, 0.9),
      },

      "&.Mui-focused": {
        bgcolor: theme.palette.background.default,
       
      },
    },
  }}
/>

            <IconButton
            
          
              onClick={searchBanks}
              disabled={!searchQuery.trim() || lookupLoading}
              sx={{
                minWidth: 50,
                height: 50,
                borderRadius: 0,
                bgcolor: theme.palette.primary.main,
                color: 'white',
                textTransform: 'none',
                fontWeight: 600,
                boxShadow: 'none',
                "&:hover": {
                  boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.3)}`,
                },
                "&.Mui-disabled": {
                  bgcolor: alpha(theme.palette.action.disabled, 0.2),
                },
              }}
            >
              {lookupLoading ? (
                <CircularProgress size={20} color="inherit" />
              ) : (
                <SearchIcon  />
              )}
            </IconButton>
          </Box>
          
          {/* Quick Suggestions */}
          {!searchQuery && (
            <Box sx={{ mt: 1.5 }}>
              <Typography variant="caption" color="text.secondary" display="block" mb={0.5}>
                Popular banks:
              </Typography>
              <Box display="flex" flexWrap="wrap" gap={0.5}>
                {popularBanks.map((bank, index) => (
                  <Chip
                    key={index}
                    label={bank.BANK}
                    size="small"
                    onClick={() => {
                      setSearchQuery(bank.BANK);
                      setSearchType("bank");
                      setTimeout(() => searchBanks(), 100);
                    }}
                    sx={{
                      borderRadius: 0.75,
                      fontSize: '0.7rem',
                      "&:hover": {
                        transform: 'translateY(-1px)',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                      },
                    }}
                  />
                ))}
              </Box>
            </Box>
          )}
        </Box>

        {/* Manual Entry Toggle */}
        <FormControlLabel
          control={
            <Checkbox
              size="small"
              checked={manualEntry}
              onChange={(e) => setManualEntry(e.target.checked)}
              icon={<AddCircleOutlineIcon />}
              checkedIcon={<RemoveCircleOutlineIcon />}
              sx={{ p: 0.5 }}
            />
          }
          label={
            <Typography variant="caption" fontWeight="medium">
              Enter details manually
            </Typography>
          }
          sx={{ mb: manualEntry ? 2 : 0 }}
        />

        {/* Manual Entry Fields */}
        <AnimatePresence>
          {manualEntry && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
            >
              <Paper
                elevation={0}
                sx={{
                  p: 2,
                  mb: 2,
                  bgcolor: alpha(theme.palette.info.light, 0.03),
                  border: `1px solid ${alpha(theme.palette.info.main, 0.1)}`,
                  borderRadius: 1.5,
                }}
              >
                <Typography variant="caption" fontWeight="medium" color="info.main" display="block" mb={1.5}>
                  Manual Bank Details
                </Typography>
                <Grid container spacing={1.5}>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Bank Name"
                      placeholder="Bank Name"
                      name="manualBankName"
                      value={values.bankDetails?.bankName || ""}
                      onChange={handleManualEntryChange}
                      sx={{
                        "& .MuiOutlinedInput-root": {
                          borderRadius: 1,
                          fontSize: '0.8rem',
                        },
                        "& fieldset": {
        borderWidth: "0.5px !important",
      },

      "&:hover fieldset": {
        borderWidth: "0.5px !important",
      },

      "&.Mui-focused fieldset": {
        borderWidth: "0.5px !important",
      },

      "&:hover": {
        bgcolor: alpha(theme.palette.background.default, 0.9),
      },

      "&.Mui-focused": {
        bgcolor: theme.palette.background.default,
       
      },
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Branch Name"
                      placeholder="Branch Name"
                      name="manualBranchName"
                      value={values.bankDetails?.branchName || ""}
                      onChange={handleManualEntryChange}
                      sx={{
                        "& .MuiOutlinedInput-root": {
                          borderRadius: 1,
                          fontSize: '0.8rem',
                        },
                        "& fieldset": {
        borderWidth: "0.5px !important",
      },

      "&:hover fieldset": {
        borderWidth: "0.5px !important",
      },

      "&.Mui-focused fieldset": {
        borderWidth: "0.5px !important",
      },

      "&:hover": {
        bgcolor: alpha(theme.palette.background.default, 0.9),
      },

      "&.Mui-focused": {
        bgcolor: theme.palette.background.default,
       
      },
                      }}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      size="small"
                      label="City"
                      placeholder="City"
                      name="manualCity"
                      value={values.bankDetails?.city || ""}
                      onChange={handleManualEntryChange}
                      sx={{
                        "& .MuiOutlinedInput-root": {
                          borderRadius: 1,
                          fontSize: '0.8rem',
                        },
                        "& fieldset": {
        borderWidth: "0.5px !important",
      },

      "&:hover fieldset": {
        borderWidth: "0.5px !important",
      },

      "&.Mui-focused fieldset": {
        borderWidth: "0.5px !important",
      },

      "&:hover": {
        bgcolor: alpha(theme.palette.background.default, 0.9),
      },

      "&.Mui-focused": {
        bgcolor: theme.palette.background.default,
       
      },
                      }}
                    />
                  </Grid>
                </Grid>
              </Paper>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Search Results - Scrollable Container */}
        <AnimatePresence>
          {lookupLoading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <Box sx={{ py: 4, textAlign: 'center' }}>
                <CircularProgress size={32} thickness={4} />
                <Typography variant="caption" color="text.secondary" display="block" mt={1.5}>
                  Searching banks...
                </Typography>
              </Box>
            </motion.div>
          )}

          {!lookupLoading && foundBanks.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
            >
              <Box sx={{ mb: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Typography variant="subtitle2" fontWeight="bold">
                  Found {foundBanks.length} bank{foundBanks.length > 1 ? 's' : ''}
                </Typography>
                <Chip
                  label="Click to select"
                  size="small"
                  variant="outlined"
                  sx={{ height: 20, fontSize: '0.65rem' }}
                />
              </Box>
              
              {/* Scrollable Results Container */}
              <Paper
                elevation={0}
                sx={{
                  border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                  borderRadius: 1.5,
                  overflow: 'hidden',
                  maxHeight: 400,
                  position: 'relative',
                }}
              >
                {/* Gradient Overlays */}
                <Box
                  sx={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: 16,
                    background: `linear-gradient(to bottom, ${alpha(theme.palette.background.paper, 0.8)} 0%, transparent 100%)`,
                    zIndex: 1,
                    pointerEvents: 'none',
                  }}
                />
                <Box
                  sx={{
                    position: 'absolute',
                    bottom: 0,
                    left: 0,
                    right: 0,
                    height: 16,
                    background: `linear-gradient(to top, ${alpha(theme.palette.background.paper, 0.8)} 0%, transparent 100%)`,
                    zIndex: 1,
                    pointerEvents: 'none',
                  }}
                />

                {/* Results List */}
                <Box
                  sx={{
                    overflowY: 'auto',
                    maxHeight: 368,
                    '&::-webkit-scrollbar': {
                      width: 6,
                    },
                    '&::-webkit-scrollbar-track': {
                      background: alpha(theme.palette.action.hover, 0.1),
                    },
                    '&::-webkit-scrollbar-thumb': {
                      background: alpha(theme.palette.action.disabled, 0.3),
                      borderRadius: 3,
                      '&:hover': {
                        background: alpha(theme.palette.action.disabled, 0.5),
                      },
                    },
                  }}
                >
                  {foundBanks.map((bank, index) => (
                    <motion.div
                      key={bank.IFSC}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <Card
                        sx={{
                          mb: 1,
                          mx: 1,
                          mt: index === 0 ? 1 : 0,
                          cursor: 'pointer',
                          border: 'none',
                          bgcolor: 'transparent',
                          transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                          '&:hover': {
                            transform: 'translateX(4px)',
                            bgcolor: alpha(theme.palette.primary.main, 0.04),
                            boxShadow: `0 2px 8px ${alpha(theme.palette.primary.main, 0.1)}`,
                          },
                          '&:active': {
                            transform: 'translateX(2px) scale(0.995)',
                          },
                        }}
                        variant="outlined"
                        onClick={() => handleSelectBank(bank)}
                      >
                        <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
                          <Box display="flex" alignItems="center" gap={2}>
                            {/* Bank Logo/Badge */}
                            <Avatar
                              sx={{
                                width: 40,
                                height: 40,
                                bgcolor: alpha(theme.palette.primary.main, 0.08),
                                color: theme.palette.primary.main,
                                fontSize: '0.875rem',
                                fontWeight: 600,
                              }}
                            >
                              {bank.BANK.charAt(0)}
                            </Avatar>

                            {/* Bank Details */}
                            <Box flex={1} minWidth={0}>
                              <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                                <Box>
                                  <Typography
                                    variant="body2"
                                    fontWeight="bold"
                                    noWrap
                                    sx={{ maxWidth: 200 }}
                                  >
                                    {bank.BANK}
                                  </Typography>
                                  <Box display="flex" alignItems="center" gap={0.5} mt={0.25}>
                                    <LocationOnIcon
                                      fontSize="small"
                                      sx={{ fontSize: 12, opacity: 0.7 }}
                                    />
                                    <Typography variant="caption" color="text.secondary" noWrap>
                                      {bank.BRANCH} • {bank.CITY}, {bank.STATE}
                                    </Typography>
                                  </Box>
                                </Box>
                                <ArrowForwardIcon
                                  fontSize="small"
                                  sx={{
                                    color: alpha(theme.palette.text.secondary, 0.6),
                                    transition: 'transform 0.2s',
                                    '.MuiCard-root:hover &': {
                                      transform: 'translateX(2px)',
                                      color: theme.palette.primary.main,
                                    },
                                  }}
                                />
                              </Box>

                              {/* Additional Info */}
                              <Box
                                display="flex"
                                gap={2}
                                mt={1}
                                sx={{
                                  opacity: 0.8,
                                  '.MuiCard-root:hover &': {
                                    opacity: 1,
                                  },
                                }}
                              >
                                <Box display="flex" alignItems="center" gap={0.5}>
                                  <VerifiedIcon
                                    fontSize="small"
                                    sx={{ fontSize: 12, color: theme.palette.success.main }}
                                  />
                                  <Typography variant="caption" sx={{ fontSize: '0.7rem' }}>
                                    <strong>IFSC:</strong> {bank.IFSC}
                                  </Typography>
                                </Box>
                                {bank.MICR && (
                                  <Box display="flex" alignItems="center" gap={0.5}>
                                    <SecurityIcon
                                      fontSize="small"
                                      sx={{ fontSize: 12, color: theme.palette.info.main }}
                                    />
                                    <Typography variant="caption" sx={{ fontSize: '0.7rem' }}>
                                      <strong>MICR:</strong> {bank.MICR}
                                    </Typography>
                                  </Box>
                                )}
                              </Box>
                            </Box>
                          </Box>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </Box>
              </Paper>
              
              {/* Results Footer */}
              <Box sx={{ mt: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
                  Scroll to see more results • Click on any bank to select
                </Typography>
              </Box>
            </motion.div>
          )}

          {!lookupLoading && searchQuery && foundBanks.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <Box
                sx={{
                  py: 6,
                  textAlign: 'center',
                  bgcolor: alpha(theme.palette.background.default, 0.5),
                  borderRadius: 1.5,
                  border: `1px dashed ${alpha(theme.palette.divider, 0.3)}`,
                }}
              >
                <SearchOffIcon
                  sx={{
                    fontSize: 48,
                    color: alpha(theme.palette.text.disabled, 0.5),
                    mb: 1.5,
                  }}
                />
                <Typography variant="body2" fontWeight="medium" gutterBottom>
                  No banks found
                </Typography>
                <Typography variant="caption" color="text.secondary" display="block" mb={2.5}>
                  We couldn't find any banks matching "{searchQuery}"
                </Typography>
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<EditIcon />}
                  onClick={() => setManualEntry(true)}
                  sx={{
                    borderRadius: 1.5,
                    textTransform: 'none',
                  }}
                >
                  Enter details manually
                </Button>
              </Box>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Footer Tips */}
        {!lookupLoading && (!searchQuery || foundBanks.length === 0) && (
          <Box
            sx={{
              mt: 2,
              pt: 2,
              borderTop: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
            }}
          >
            <Typography variant="caption" color="text.secondary" display="block" mb={0.5}>
              <strong>Tips:</strong>
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
              • Search by bank name, branch name, or city
              <br />
              • Use popular bank names for quick results
              <br />
              • Enter details manually if bank not found
            </Typography>
          </Box>
        )}
      </Paper>
    </motion.div>
  )}
</AnimatePresence>
            </Grid>
          </Grid>
        </Paper>
      </motion.div>

      {/* STEP 2: Verification Grid (Auto-shows when IFSC is entered) */}
      <AnimatePresence>
        {values.bankDetails?.ifscCode && values.bankDetails.ifscCode.length === 11 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
          >
            <Paper
              elevation={0}
              sx={{
                p: 3,
                mb: 3,
                bgcolor: alpha(theme.palette.info.light, 0.03),
                border: `1px solid ${alpha(theme.palette.info.main, 0.1)}`,
                borderRadius: 1,
              }}
            >
              <Box display="flex" alignItems="center" gap={2} mb={3}>
                <Avatar sx={{ bgcolor: alpha(theme.palette.info.main, 0.1), width: 36, height: 36 }}>
                  <VerifiedIcon fontSize="small" color="info" />
                </Avatar>
                <Box>
                  <Typography variant="subtitle1" fontWeight="bold">
                    Step 2: Verify IFSC Details
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Auto-verified bank information from RBI database
                  </Typography>
                </Box>
              </Box>

              <Grid container spacing={2}>
                {/* Bank Name */}
                <Grid item xs={12} md={6}>
                  <TextField
  fullWidth
  name="bankDetails.bankName"
  label={
    <Box display="flex" alignItems="center" gap={0.5}>
      <AccountBalanceIcon fontSize="small" />
      <span>Bank Name</span>
    </Box>
  }
  value={values.bankDetails?.bankName || ""}
  disabled
  size="small"
  InputProps={{
    startAdornment: values.bankDetails?.bankName && (
      <InputAdornment position="start">
        <Chip
          label="Auto-filled"
          size="small"
          color="success"
          sx={{ height: 20, fontSize: "0.6rem" }}
        />
      </InputAdornment>
    ),
  }}
  sx={{
    "& .MuiInputBase-input.Mui-disabled": {
      WebkitTextFillColor: "inherit",   // remove faded bold look
      fontSize: "0.8rem",
      fontWeight: 400,
    },
  }}
/>

                  <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.70rem', mt: 0.5, display: 'block' }}>
                    Verified from IFSC database
                  </Typography>
                </Grid>

                {/* Branch Name */}
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    name="bankDetails.branchName"
                    label={
                      <Box display="flex" alignItems="center" gap={0.5}>
                        <LocationCityIcon fontSize="small" />
                        <span>Branch Name</span>
                      </Box>
                    }
                    value={values.bankDetails?.branchName || ""}
                    disabled
                    size="small"
                    InputProps={{
                      startAdornment: values.bankDetails?.branchName && (
                        <InputAdornment position="start">
                          <Chip
                            label="Auto-filled"
                            size="small"
                            color="success"
                            sx={{ height: 20, fontSize: '0.6rem' }}
                          />
                        </InputAdornment>
                      ),
                    }}
                    sx={{
    "& .MuiInputBase-input.Mui-disabled": {
      WebkitTextFillColor: "inherit",   // remove faded bold look
      fontSize: "0.8rem",
      fontWeight: 400,
    },
  }}
                    
                  />
                  <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.75rem', mt: 0.5, display: 'block' }}>
                    Verified branch location
                  </Typography>
                </Grid>

                {/* Address */}
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    name="bankDetails.address"
                    label={
                      <Box display="flex" alignItems="center" gap={0.5}>
                        <HomeWorkIcon fontSize="small" />
                        <span>Branch Address</span>
                      </Box>
                    }
                    value={values.bankDetails?.address || ""}
                    disabled
                    multiline
                    rows={2}
                    size="small"
                    InputProps={{
                      startAdornment: values.bankDetails?.address && (
                        <InputAdornment position="start">
                          <Chip
                            label="Auto-filled"
                            size="small"
                            color="success"
                            sx={{ height: 20, fontSize: '0.6rem' }}
                          />
                        </InputAdornment>
                      ),
                    }}
                    sx={{
    "& .MuiInputBase-input.Mui-disabled": {
      WebkitTextFillColor: "inherit",   // remove faded bold look
      fontSize: "0.8rem",
      fontWeight: 400,
    },
  }}
                   
                  />
                  <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.70rem', mt: 0.5, display: 'block' }}>
                    Complete branch address
                  </Typography>
                </Grid>

                {/* City */}
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    name="bankDetails.city"
                    label={
                      <Box display="flex" alignItems="center" gap={0.5}>
                        <LocationCityIcon fontSize="small" />
                        <span>City</span>
                      </Box>
                    }
                    value={values.bankDetails?.city || ""}
                    disabled
                    size="small"
                    InputProps={{
                      startAdornment: values.bankDetails?.city && (
                        <InputAdornment position="start">
                          <Chip
                            label="Auto-filled"
                            size="small"
                            color="success"
                            sx={{ height: 20, fontSize: '0.6rem' }}
                          />
                        </InputAdornment>
                      ),
                    }}
                    sx={{
    "& .MuiInputBase-input.Mui-disabled": {
      WebkitTextFillColor: "inherit",   // remove faded bold look
      fontSize: "0.8rem",
      fontWeight: 400,
    },
  }}
                    
                  />
                  <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.70rem', mt: 0.5, display: 'block' }}>
                    City where branch is located
                  </Typography>
                </Grid>

                {/* MICR */}
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    name="bankDetails.micr"
                    label={
                      <Box display="flex" alignItems="center" gap={0.5}>
                        <SecurityIcon fontSize="small" />
                        <span>MICR Code</span>
                      </Box>
                    }
                    value={values.bankDetails?.micr || ""}
                    disabled
                    size="small"
                    InputProps={{
                      startAdornment: values.bankDetails?.micr && (
                        <InputAdornment position="start">
                          <Chip
                            label="Auto-filled"
                            size="small"
                            color="success"
                            sx={{ height: 20, fontSize: '0.6rem' }}
                          />
                        </InputAdornment>
                      ),
                    }}
                    sx={{
    "& .MuiInputBase-input.Mui-disabled": {
      WebkitTextFillColor: "inherit",   // remove faded bold look
      fontSize: "0.8rem",
      fontWeight: 400,
    },
  }}
                   
                  />
                  <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.70rem', mt: 0.5, display: 'block' }}>
                    9-digit Magnetic Ink Character Recognition
                  </Typography>
                </Grid>
              </Grid>
            </Paper>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Verification Status */}
      <AnimatePresence>
        {(values.bankDetails?.ifscCode || verificationProgress > 0) && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Paper
              elevation={0}
              sx={{
                p: 2,
                bgcolor: isAllFieldsComplete() 
                  ? alpha(theme.palette.success.main, 0.05) 
                  : alpha(theme.palette.warning.main, 0.05),
                border: `1px solid ${
                  isAllFieldsComplete()
                    ? alpha(theme.palette.success.main, 0.2)
                    : alpha(theme.palette.warning.main, 0.2)
                }`,
                borderRadius: 1,
              }}
            >
              <Box display="flex" alignItems="center" gap={1} mb={2}>
                {isAllFieldsComplete() ? (
                  <VerifiedIcon color="success" fontSize="small" />
                ) : (
                  <WarningIcon color="warning" fontSize="small" />
                )}
                <Typography variant="body2" fontWeight="medium">
                  {isAllFieldsComplete() ? "All Fields Complete ✓" : "Verification Status"}
                </Typography>
              </Box>

              <Grid container spacing={1}>
                {[
                  { field: "accountHolderName", label: "Account Holder Name" },
                  { field: "accountNumber", label: "Account Number" },
                  { field: "ifscCode", label: "IFSC Code" },
                  { field: "bankName", label: "Bank Name" },
                  { field: "branchName", label: "Branch Name" },
                  { field: "city", label: "City" },
                ].map((item) => {
                  const validation = getFieldValidation(item.field);
                  return (
                    <Grid item xs={12} sm={6} key={item.field}>
                      <Box display="flex" alignItems="center" gap={1} mb={0.5}>
                        {validation.value ? (
                          validation.isError ? (
                            <ErrorIcon color="error" fontSize="small" />
                          ) : (
                            <CheckCircleIcon color="success" fontSize="small" />
                          )
                        ) : (
                          <ErrorIcon color="error" fontSize="small" />
                        )}
                        <Typography variant="caption">
                          {item.label}: {validation.value ? "✓ Verified" : "✗ Required"}
                        </Typography>
                      </Box>
                    </Grid>
                  );
                })}
              </Grid>

              {isAllFieldsComplete() && (
                <Box mt={2}>
                  <Chip
                    icon={<VerifiedUserIcon />}
                    label="Bank account verified and ready for payments"
                    color="success"
                    size="small"
                    variant="outlined"
                    sx={{ width: '100%', justifyContent: 'center', borderRadius: 1 }}
                  />
                </Box>
              )}
            </Paper>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Security Info */}
      
    </Box>
  );
};

export default BecomeSellerFormStep4;


