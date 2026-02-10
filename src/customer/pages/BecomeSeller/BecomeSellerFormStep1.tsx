import React, { useState, useEffect, useRef } from "react";
import {
  Box,
  TextField,
  Typography,
  IconButton,
  InputAdornment,
  Select,
  MenuItem,
  CircularProgress,
  Button,
  Snackbar,
  Alert,
  Paper,

  LinearProgress,
  Tooltip,
} from "@mui/material";
import { 
  CheckCircle, 
  Edit, 
  Send, 
  Verified,
  Timer,
  ContentCopy,
  Refresh,
} from "@mui/icons-material";
import { motion, AnimatePresence } from "framer-motion";
import OTPInput from "../../components/OtpFild/OTPInput";
import { countries } from "countries-list";
import { existsByMobile, fetchSellerProfile, sendMobileOtp, verifyMobileOtp } from "../../../Redux Toolkit/Seller/sellerSlice";
import { useAppDispatch } from "../../../Redux Toolkit/Store";
import { useSelector } from "react-redux";
import { RootState } from "../../../Redux Toolkit/Store";

interface Step1Props {
  formik: any;
  mobileVerifiedGlobal: boolean;
  onMobileVerificationComplete: () => void;
  onResetMobileVerification: () => void;
}

const BecomeSellerFormStep1: React.FC<Step1Props> = ({
  formik,
  mobileVerifiedGlobal,
  onMobileVerificationComplete,
  onResetMobileVerification,
}) => {
  const dispatch = useAppDispatch();
  
  const inputRef = useRef<HTMLInputElement>(null);
  const [countryCode, setCountryCode] = useState("+91");
  const [isPhoneValid, setIsPhoneValid] = useState<boolean | null>(null);
  const [showOtpSection, setShowOtpSection] = useState(false);

  const [mobileOtpSent, setMobileOtpSent] = useState(false);
  const [otpTimer, setOtpTimer] = useState(0);
  const [otp, setOtp] = useState("");
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [isMobileAlreadyRegistered, setIsMobileAlreadyRegistered] = useState(false);
  const [showCopiedTooltip, setShowCopiedTooltip] = useState(false);
  
  const sellerProfile = useSelector((state: RootState) => state.sellers.profile);

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "info" as "success" | "error" | "info" | "warning",
  });

  const countryList = Object.entries(countries).map(([code, country]) => ({
    code,
    name: country.name,
    phone: country.phone,
  }));

  const validatePhone = (phone: string) => /^[0-9]{10}$/.test(phone);

  // Check if mobile already exists
  useEffect(() => {
    const checkMobile = async () => {
      if (validatePhone(formik.values.mobile)) {
        const resultAction = await dispatch(existsByMobile(formik.values.mobile));
        if (existsByMobile.fulfilled.match(resultAction)) {
          setIsMobileAlreadyRegistered(resultAction.payload);
        }
      }
    };

    if (!mobileVerifiedGlobal && formik.values.mobile) {
      checkMobile();
    }
  }, [formik.values.mobile, dispatch, mobileVerifiedGlobal]);

  // Auto-hydrate from seller profile
  useEffect(() => {
    if (sellerProfile?.mobileVerified && sellerProfile?.mobile) {
      formik.setFieldValue("mobile", sellerProfile.mobile);
      onMobileVerificationComplete();
    }
  }, [sellerProfile?.mobileVerified, sellerProfile?.mobile]);

  // Fetch seller profile on mount
  useEffect(() => {
    const jwt = localStorage.getItem("jwt");
    if (jwt && !sellerProfile) {
      dispatch(fetchSellerProfile(jwt));
    }
  }, [dispatch, sellerProfile]);

  // Phone validation effect
  useEffect(() => {
    if (formik.values.mobile && !mobileVerifiedGlobal) {
      setIsPhoneValid(validatePhone(formik.values.mobile));
    } else {
      setIsPhoneValid(null);
    }
  }, [formik.values.mobile, mobileVerifiedGlobal]);

  // OTP timer effect
  useEffect(() => {
    if (otpTimer > 0) {
      const timer = setInterval(() => setOtpTimer((prev) => prev - 1), 1000);
      return () => clearInterval(timer);
    }
  }, [otpTimer]);

  const handleEditMobile = () => {
    onResetMobileVerification();
    setShowOtpSection(false);
    setMobileOtpSent(false);
    setOtp("");
    setOtpTimer(0);
    setIsPhoneValid(null);
  };

  const handleCountryChange = (event: any) => {
    if (!mobileVerifiedGlobal) {
      setCountryCode(event.target.value);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (!/[0-9]/.test(e.key)) {
      e.preventDefault();
    }
    if (e.key === "Enter" && isPhoneValid && !mobileVerifiedGlobal) {
      handleOtpSend();
    }
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!mobileVerifiedGlobal && !mobileOtpSent && e.target.value.length <= 10) {
      formik.handleChange(e);
    }
  };

  const handleOtpSend = async () => {
    if (mobileVerifiedGlobal) return;
    
    setIsSendingOtp(true);
    try {
      const mobileNumber = formik.values.mobile;

      if (!validatePhone(mobileNumber)) {
        throw new Error("Please enter a valid 10-digit mobile number");
      }

      const resultAction = await dispatch(sendMobileOtp(mobileNumber));

      if (sendMobileOtp.fulfilled.match(resultAction)) {
        setMobileOtpSent(true);
        setShowOtpSection(true);
        setOtpTimer(120);
        showSnackbar(`📱 OTP sent to ${mobileNumber}`, "success");
      } else {
        throw new Error(
          typeof resultAction.payload === "string"
            ? resultAction.payload
            : "Failed to send OTP"
        );
      }
    } catch (err: any) {
      showSnackbar(err.message || "Failed to send OTP", "error");
    } finally {
      setIsSendingOtp(false);
    }
  };

 const handleVerifyOtp = async () => {
  if (otp.length !== 6) return;
  
  setIsVerifyingOtp(true);
  
  try {
    await dispatch(
      verifyMobileOtp({
        mobile: formik.values.mobile,
        otp,
      })
    ).unwrap();
    
    showSnackbar("Mobile number verified successfully.", "success");
    
    // Set mobile in all required places
    formik.setFieldValue("mobileVerified", true);
    formik.setFieldValue("pickupAddress.mobile", formik.values.mobile);
    formik.setFieldValue("businessDetails.businessMobile", formik.values.mobile);
    
    onMobileVerificationComplete();
    
  } catch (error: any) {
    showSnackbar(
      typeof error === "string" ? error : "Invalid or expired OTP. Please try again.",
      "error"
    );
  } finally {
    setIsVerifyingOtp(false);
  }
};



  const handleResendOtp = async () => {
    if (mobileVerifiedGlobal || otpTimer > 0) return;
    
    setIsSendingOtp(true);
    try {
      const resultAction = await dispatch(sendMobileOtp(formik.values.mobile));

      if (sendMobileOtp.fulfilled.match(resultAction)) {
        setOtpTimer(120);
        setOtp("");
        showSnackbar("🔄 OTP resent successfully", "success");
      }
    } catch (err: any) {
      showSnackbar(err.message || "Failed to resend OTP", "error");
    } finally {
      setIsSendingOtp(false);
    }
  };

  const handleCopyNumber = () => {
    navigator.clipboard.writeText(formik.values.mobile);
    setShowCopiedTooltip(true);
    setTimeout(() => setShowCopiedTooltip(false), 2000);
  };

  const showSnackbar = (message: string, severity: "success" | "error" | "info" | "warning") => {
    setSnackbar({ open: true, message, severity });
  };

  // Calculate if we should show the OTP section
  useEffect(() => {
    if (mobileOtpSent && !mobileVerifiedGlobal) {
      setShowOtpSection(true);
    } else {
      setShowOtpSection(false);
    }
  }, [mobileOtpSent, mobileVerifiedGlobal]);

  return (
    <Box>
      <Box sx={{ maxWidth: 500, margin: "0 auto" }}>
        {/* Verified State */}
        {mobileVerifiedGlobal ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
          >
            <Paper
              elevation={0}
              sx={{
                p: 4,
                mb: 3,
                
                
                borderRadius: 0,
                backgroundColor: "rgba(181, 241, 232, 0.05)",
                textAlign: "center",
                position: "relative",
                overflow: "hidden",
                transform: "translateY(-2px)",
                boxShadow: 2,
              }}
            >
              {/* Background Pattern */}
              <Box
                sx={{
                  position: "absolute",
                  top: -50,
                  right: -50,
                  width: 100,
                  height: 100,
                  borderRadius: "50%",
                  bgcolor: "rgba(76, 175, 80, 0.1)",
                }}
              />
              
              <Box
                sx={{
                  position: "absolute",
                  bottom: -30,
                  left: -30,
                  width: 80,
                  height: 80,
                  borderRadius: "50%",
                  bgcolor: "rgba(76, 175, 80, 0.1)",
                }}
              />

              <Verified sx={{ fontSize: 60, color: "success.main", mb: 2 }} />
              
              <Typography variant="h6" color="success.main" fontWeight="bold" gutterBottom>
                ✅ Verified Successfully
              </Typography>
              
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 1,
                  mb: 2,
                  p: 2,
                  bgcolor: "white",
                  borderRadius: 2,
                  boxShadow: 1,
                }}
              >
                <Typography variant="h6" fontWeight="medium">
                  {countryCode} {formik.values.mobile}
                </Typography>
                <Tooltip title={showCopiedTooltip ? "Copied!" : "Copy number"}>
                  <IconButton size="small" onClick={handleCopyNumber}>
                    <ContentCopy fontSize="small" />
                  </IconButton>
                </Tooltip>
              </Box>

              <Box sx={{ display: "flex", gap: 2, justifyContent: "center", mt: 3 }}>
                <Button
                  startIcon={<Edit />}
                  onClick={handleEditMobile}
                  variant="outlined"
                  sx={{
                    borderRadius: 2,
                    textTransform: "none",
                  }}
                >
                  Edit Number
                </Button>
                
                <LinearProgress 
                  variant="determinate" 
                  value={100}
                  sx={{ 
                    width: 100,
                    height: 8,
                    borderRadius: 4,
                    bgcolor: "success.light",
                    "& .MuiLinearProgress-bar": {
                      bgcolor: "success.main",
                      borderRadius: 4,
                    }
                  }}
                />
              </Box>

              <Typography variant="caption" color="text.secondary" sx={{ mt: 2, display: "block" }}>
                Auto-advancing to next step in a moment...
              </Typography>
            </Paper>
          </motion.div>
        ) : (
          <>
            {/* Phone Input Card */}
            <Paper
              elevation={2}
              sx={{
                p: 3,
                mb: 3,
                borderRadius: 0,
                
              }}
            >
              <Typography variant="subtitle1" fontWeight="600" gutterBottom>
                Enter Mobile Number
              </Typography>
              
              <Box className="flex gap-3 items-end">
                <TextField
                  fullWidth
                  size="small"
                  inputRef={inputRef}
                  name="mobile"
                  label="Mobile Number"
                  placeholder="10-digit mobile number"
                  value={formik.values.mobile || ""}
                  onChange={handlePhoneChange}
                  onBlur={formik.handleBlur}
                  onKeyPress={handleKeyPress}
                  disabled={mobileOtpSent || mobileVerifiedGlobal}
                  error={
                    isMobileAlreadyRegistered ||
                    (formik.touched.mobile && Boolean(formik.errors.mobile))
                  }
                  helperText={
                    isMobileAlreadyRegistered
                      ? "❌ This number is already registered"
                      : formik.touched.mobile && formik.errors.mobile
                      ? formik.errors.mobile
                      : "We'll send a verification code to this number"
                  }
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Select
                          value={countryCode}
                          onChange={handleCountryChange}
                          variant="standard"
                          disabled={mobileOtpSent || mobileVerifiedGlobal}
                          sx={{
                            minWidth: 80,
                            "&:before, &:after": { display: "none" },
                            "& .MuiSelect-select": {
                              display: "flex",
                              alignItems: "center",
                              pr: "35px !important",
                            },
                          }}
                          MenuProps={{ PaperProps: { sx: { maxHeight: 300 } } }}
                        >
                          {countryList.map((country) => (
                            <MenuItem key={country.code} value={`+${country.phone}`}>
                              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                <img
                                  src={`https://flagcdn.com/w40/${country.code.toLowerCase()}.png`}
                                  alt={country.name}
                                  width="20"
                                  height="15"
                                  style={{ borderRadius: 2 }}
                                />
                                <Typography variant="body2">+{country.phone}</Typography>
                              </Box>
                            </MenuItem>
                          ))}
                        </Select>
                      </InputAdornment>
                    ),
                    endAdornment: mobileOtpSent && (
                      <InputAdornment position="end">
                        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                          <Timer color="warning" fontSize="small" />
                          <Typography variant="caption" color="warning.main">
                            OTP Sent
                          </Typography>
                        </Box>
                      </InputAdornment>
                    ),
                  }}
                  sx={{
    "& .MuiOutlinedInput-root": {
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
        boxShadow: "0 0 0 1px rgba(25, 118, 210, 0.08)", // ultra-soft
      },
    },
  }}
                />

                <motion.div
                  whileHover={{ scale: isPhoneValid ? 1.05 : 1 }}
                  whileTap={{ scale: isPhoneValid ? 0.95 : 1 }}
                >
                  <Tooltip title={isPhoneValid ? "Send OTP" : "Enter valid mobile number"}>
                    <IconButton
                      onClick={handleOtpSend}
                      disabled={!isPhoneValid || isSendingOtp || isMobileAlreadyRegistered || mobileOtpSent}
                      sx={{
                        width: 50,
                        height: 50,
                        bgcolor: isPhoneValid ? "primary.main" : "grey.200",
                        color: isPhoneValid ? "white" : "grey.500",
                        mb:2,
                        borderRadius: 0,
                        "&:hover": {
                          bgcolor: isPhoneValid ? "primary.dark" : "grey.300",
                        },
                        "&.Mui-disabled": {
                          bgcolor: "grey.100",
                          color: "grey.400",
                        },
                      }}
                    >
                      {isSendingOtp ? (
                        <CircularProgress size={24} color="inherit" />
                      ) : (
                        <motion.div
                          animate={{ x: [0, 5, 0] }}
                          transition={{ repeat: Infinity, duration: 1.5 }}
                        >
                          <Send />
                        </motion.div>
                      )}
                    </IconButton>
                  </Tooltip>
                </motion.div>
              </Box>
            </Paper>

            {/* OTP Section */}
            <AnimatePresence>
              {showOtpSection && !mobileVerifiedGlobal && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <Paper
                    elevation={3}
                    sx={{
                      p: 3,
                      mb: 3,
                      borderRadius: 0,
                      bgcolor: "primary.40",
                     
                    }}
                  >
                    <Box sx={{ textAlign: "center", mb: 3 }}>
                      <Typography variant="h6" color="primary.main" fontWeight="bold" gutterBottom>
                        Enter Verification Code
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Enter the 6-digit code sent to
                      </Typography>
                      <Typography variant="body2" fontWeight="bold" color="primary.main">
                        {countryCode} {formik.values.mobile}
                      </Typography>
                    </Box>
<Box sx={{ display: "flex", alignItems: "center", gap:2 }}>
                    <Box sx={{ mb: 4 }}>
                      <OTPInput 
                        length={6}  
                        onChange={setOtp} 
                        error={false} 
                        value={otp}

                        

                      />
                    </Box>
                     <motion.div
      whileHover={{ scale: otp.length === 6 ? 1.05 : 1 }}
      whileTap={{ scale: otp.length === 6 ? 0.95 : 1 }}
    >
      <Tooltip title={otp.length === 6 ? "Verify OTP" : "Enter 6-digit OTP"}>
        <IconButton
          onClick={handleVerifyOtp}
          disabled={otp.length !== 6 || isVerifyingOtp}
          sx={{
             width: 55,
                        height: 55,
            mb:4,
            bgcolor: otp.length === 6 ? "success.main" : "grey.200",
            color: otp.length === 6 ? "white" : "grey.500",
            borderRadius: 0,
            "&:hover": {
              bgcolor: otp.length === 6 ? "success.dark" : "grey.300",
            },
            "&.Mui-disabled": {
              bgcolor: "grey.100",
              color: "grey.400",
            },
          }}
        >
          {isVerifyingOtp ? (
            <CircularProgress size={24} color="inherit" />
          ) : (
            <motion.div
              animate={otp.length === 6 ? { x: [0, 5, 0] } : {}}
              transition={{ repeat: Infinity, duration: 1.5 }}
            >
              <Send />
            </motion.div>
          )}
        </IconButton>
      </Tooltip>
    </motion.div>
</Box>
                    <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                        <motion.div
                          whileHover={{ scale: otp.length === 6 ? 1.05 : 1 }}
                          whileTap={{ scale: otp.length === 6 ? 0.95 : 1 }}
                        >
                          
                        </motion.div>

                        {otpTimer > 0 ? (
                          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                            <Timer color="warning" fontSize="small" />
                            <Typography variant="body2" color="warning.main" fontWeight="medium">
                              {Math.floor(otpTimer / 60)}:{String(otpTimer % 60).padStart(2, '0')}
                            </Typography>
                          </Box>
                        ) : (
                          <Button
                            onClick={handleResendOtp}
                            disabled={isSendingOtp}
                            startIcon={isSendingOtp ? <CircularProgress size={20} /> : <Refresh />}
                            variant="text"
                            color="primary"
                            sx={{ textTransform: "none" }}
                          >
                            {isSendingOtp ? "Resending..." : "Resend OTP"}
                          </Button>
                        )}
                      </Box>

                      <Button
                        onClick={handleEditMobile}
                        variant="outlined"
                        color="primary"
                        size="small"
                        sx={{ textTransform: "none" }}
                      >
                        Edit Number
                      </Button>
                    </Box>
                  </Paper>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Instructions */}
           
          </>
        )}
      </Box>

      {/* Progress Indicator */}
      {mobileVerifiedGlobal && (
        <Box sx={{ mt: 4, maxWidth: 400, margin: "0 auto" }}>
          <LinearProgress 
            variant="indeterminate"
            sx={{
              height: 6,
              borderRadius: 3,
              bgcolor: "success.light",
              "& .MuiLinearProgress-bar": {
                bgcolor: "success.main",
                borderRadius: 3,
              }
            }}
          />
          <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: "block", textAlign: "center" }}>
            Preparing next step...
          </Typography>
        </Box>
      )}

      <Snackbar
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert 
          severity={snackbar.severity} 
          variant="filled" 
          sx={{ 
            width: "100%",
            borderRadius: 2,
            alignItems: "center",
          }}
          iconMapping={{
            success: <CheckCircle fontSize="inherit" />,
            error: <CheckCircle fontSize="inherit" />,
            info: <CheckCircle fontSize="inherit" />,
            warning: <CheckCircle fontSize="inherit" />,
          }}
        >
          <Typography variant="body2">
            {snackbar.message}
          </Typography>
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default BecomeSellerFormStep1;