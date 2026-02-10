// Step1MobileOtp.tsx - Enhanced Version
import {
  Box,
  Button,
  TextField,
  Typography,
  Alert,
  InputAdornment,
  IconButton,
  CircularProgress
} from "@mui/material";
import { useEffect, useState } from "react";
import { 
  Phone as PhoneIcon, 
  Verified as VerifiedIcon,
  Send as SendIcon,
  CheckCircle as CheckCircleIcon
} from "@mui/icons-material";
import { useAppDispatch, useAppSelector } from "../../Redux Toolkit/Store";
import { 
  sendMobileOtp, 
  tickOtpTimer, 
  verifyMobileOtp 
} from "../../Redux Toolkit/Customer/Customer/SellerRegistrationSlice";

export default function Step1MobileOtp() {
  const dispatch = useAppDispatch();
  const { 
    otpSent, 
    otpTimer, 
    mobile, 
    mobileVerified,
    isLoading 
  } = useAppSelector((s) => s.sellerRegistration);

  const [mobileInput, setMobileInput] = useState(mobile || "");
  const [otp, setOtp] = useState("");
  const [errors, setErrors] = useState({ mobile: "", otp: "" });

  // Validate mobile number
  const validateMobile = (mobile: string) => {
    const mobileRegex = /^[0-9]{10}$/;
    if (!mobileRegex.test(mobile)) {
      return "Please enter a valid 10-digit mobile number";
    }
    return "";
  };

  // Handle mobile input change
  const handleMobileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, "");
    if (value.length <= 10) {
      setMobileInput(value);
      setErrors({ ...errors, mobile: "" });
    }
  };

  // Handle OTP input change
  const handleOtpChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, "");
    if (value.length <= 6) {
      setOtp(value);
      setErrors({ ...errors, otp: "" });
    }
  };

  // Handle Send OTP
  const handleSendOtp = () => {
    const mobileError = validateMobile(mobileInput);
    if (mobileError) {
      setErrors({ ...errors, mobile: mobileError });
      return;
    }
    dispatch(sendMobileOtp(mobileInput));
  };

  // Handle Verify OTP
  const handleVerifyOtp = () => {
    if (otp.length !== 6) {
      setErrors({ ...errors, otp: "Please enter 6-digit OTP" });
      return;
    }
    if (mobile) {
      dispatch(verifyMobileOtp({ mobile, otp }));
    }
  };

  useEffect(() => {
    if (otpTimer > 0) {
      const t = setInterval(() => dispatch(tickOtpTimer()), 1000);
      return () => clearInterval(t);
    }
  }, [otpTimer, dispatch]);

  return (
    <Box sx={{ maxWidth: 400, mx: "auto" }}>
      {/* Header */}
      <Box sx={{ textAlign: "center", mb: 3 }}>
        <Box
          sx={{
            width: 64,
            height: 64,
            borderRadius: "50%",
            bgcolor: "primary.light",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            mx: "auto",
            mb: 2,
          }}
        >
          <PhoneIcon sx={{ fontSize: 32, color: "primary.main" }} />
        </Box>
        <Typography variant="h5" gutterBottom sx={{ fontWeight: 600 }}>
          Mobile Verification
        </Typography>
        <Typography variant="body2" color="text.secondary">
          We'll send a verification code to your mobile number
        </Typography>
      </Box>

      {/* Mobile Input */}
      <Box sx={{ mb: 3 }}>
        <TextField
          fullWidth
          label="Mobile Number"
          value={mobileInput}
          onChange={handleMobileChange}
          disabled={otpSent || mobileVerified}
          error={!!errors.mobile}
          helperText={errors.mobile}
          placeholder="Enter 10-digit mobile number"
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <PhoneIcon color="action" />
              </InputAdornment>
            ),
            sx: { borderRadius: 2 },
          }}
          sx={{ mb: 2 }}
        />

        {!otpSent && !mobileVerified && (
          <Button
            fullWidth
            variant="contained"
            onClick={handleSendOtp}
            disabled={isLoading || mobileInput.length !== 10}
            startIcon={isLoading ? <CircularProgress size={20} /> : <SendIcon />}
            size="large"
            sx={{ borderRadius: 2, py: 1.5 }}
          >
            {isLoading ? "Sending..." : "Send Verification Code"}
          </Button>
        )}
      </Box>

      {/* OTP Section */}
      {otpSent && (
        <Box sx={{ animation: "fadeIn 0.3s ease-in" }}>
          <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 600 }}>
            Enter Verification Code
          </Typography>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Code sent to +91 {mobileInput}
          </Typography>

          <TextField
            fullWidth
            label="6-digit OTP"
            value={otp}
            onChange={handleOtpChange}
            error={!!errors.otp}
            helperText={errors.otp}
            placeholder="Enter OTP"
            InputProps={{
              sx: { 
                borderRadius: 2,
                fontSize: 18,
                letterSpacing: 4,
                textAlign: 'center'
              },
            }}
            sx={{ mb: 3 }}
          />

          <Box sx={{ display: "flex", gap: 2 }}>
            <Button
              fullWidth
              variant="outlined"
              onClick={handleSendOtp}
              disabled={otpTimer > 0 || isLoading}
              sx={{ borderRadius: 2, py: 1.5 }}
            >
              {otpTimer > 0 ? `Resend in ${otpTimer}s` : "Resend Code"}
            </Button>

            <Button
              fullWidth
              variant="contained"
              onClick={handleVerifyOtp}
              disabled={otp.length !== 6 || isLoading}
              startIcon={isLoading ? <CircularProgress size={20} /> : <VerifiedIcon />}
              size="large"
              sx={{ borderRadius: 2, py: 1.5 }}
            >
              {isLoading ? "Verifying..." : "Verify & Continue"}
            </Button>
          </Box>
        </Box>
      )}

      {/* Success State */}
      {mobileVerified && (
        <Alert
          severity="success"
          icon={<CheckCircleIcon fontSize="inherit" />}
          sx={{ borderRadius: 2 }}
        >
          <Typography variant="body2">
            <strong>Mobile Verified Successfully!</strong>
          </Typography>
          <Typography variant="body2">
            Your mobile number +91 {mobile} is now verified.
          </Typography>
        </Alert>
      )}

      {/* Help Text */}
      <Typography
        variant="caption"
        color="text.secondary"
        sx={{
          display: "block",
          textAlign: "center",
          mt: 3,
        }}
      >
        By continuing, you agree to receive SMS for verification.
      </Typography>

      {/* Add fadeIn animation */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </Box>
  );
}