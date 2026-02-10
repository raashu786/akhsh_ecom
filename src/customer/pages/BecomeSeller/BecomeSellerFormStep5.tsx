import React, { useState, useEffect } from "react";
import {
  Box,
  TextField,
  Typography,
  IconButton,
  InputAdornment,
  CircularProgress,
  Snackbar,
  Alert,
  Tooltip,
  Grid,
  Card,
  CardContent,
  Chip,
  Paper,
  Avatar,
  Collapse,
  LinearProgress,
  Fade,
  Zoom,
  alpha,
  Button,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
  Alert as MuiAlert,
  DialogContent,
  Dialog,
  DialogTitle,
  DialogActions,
  Menu,
  MenuItem,
  Badge,
} from "@mui/material";
import {
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  Google as GoogleIcon,
  AlternateEmail as AlternateEmailIcon,
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
  Lock as LockIcon,
  Timer as TimerIcon,
  Send as SendIcon,
  Info as InfoIcon,
  Security as SecurityIcon,
  Close as CloseIcon,
  SwapHoriz as SwapHorizIcon,
  Login as LoginIcon,
  ArrowBack as ArrowBackIcon,
  Person as PersonIcon,
  Key as KeyIcon,
  ExpandMore as ExpandMoreIcon,
  Email as EmailIcon,
  HelpOutline as HelpOutlineIcon,
  LockClock as LockClockIcon,
  Verified as VerifiedIcon,
  AccountCircle as AccountCircleIcon,
  Logout as LogoutIcon,
} from "@mui/icons-material";
import { motion } from "framer-motion";
import OTPInput from "../../components/OtpFild/OTPInput";
import PasswordCriteria from "./hooks/PasswordCriteria";
import {
  signInWithPopup,
  GoogleAuthProvider,
  getAuth,
  onAuthStateChanged,
  User,
  signOut,
} from "firebase/auth";
import { initializeApp } from "firebase/app";
import { useAppDispatch } from "../../../Redux Toolkit/Store";
import {
  existsByEmail,
  sendEmailOtp,
  verifyEmailOtp,
} from "../../../Redux Toolkit/Seller/sellerSlice";

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBPej7mTDCjYoMJSU_Yb-jtBrKJjjHMf6g",
  authDomain: "akhsh-bazar.firebaseapp.com",
  projectId: "akhsh-bazar",
  storageBucket: "akhsh-bazar.appspot.com",
  messagingSenderId: "890899307559",
  appId: "1:890899307559:web:176184bbdaa1bacde94202",
};

initializeApp(firebaseConfig);
const auth = getAuth();

interface BecomeSellerFormStep5Props {
  formik: any;
  setEmailVerifiedGlobal: (value: boolean) => void;
}

const BecomeSellerFormStep5: React.FC<BecomeSellerFormStep5Props> = ({
  formik,
  setEmailVerifiedGlobal,
}) => {
  const [signupMode, setSignupMode] = useState<string>("");
  const [otpTimer, setOtpTimer] = useState<number>(0);
  const [otp, setOtp] = useState<string>("");
  const [otpSent, setOtpSent] = useState<boolean>(false);
  const [emailVerified, setEmailVerified] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [isEmailAlreadyRegistered, setIsEmailAlreadyRegistered] =
    useState<boolean>(false);
  const [checkingEmail, setCheckingEmail] = useState<boolean>(false);
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [passwordStrength, setPasswordStrength] = useState<number>(0);
  const [activeStep, setActiveStep] = useState<number>(0);
  const [confirmSwitchDialog, setConfirmSwitchDialog] =
    useState<boolean>(false);
  const [targetSignupMode, setTargetSignupMode] = useState<string>("");
  const [emailDisabled, setEmailDisabled] = useState<boolean>(false);
  const [expandedAccordion, setExpandedAccordion] = useState<string | false>(
    false
  );
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "info" as "success" | "error" | "info" | "warning",
  });

  const dispatch = useAppDispatch();

  const email = formik.values.businessDetails.businessEmail;
  const emailTouched = formik.touched.businessDetails?.businessEmail;
  const emailError = formik.errors.businessDetails?.businessEmail;
  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const shouldShowError = emailTouched && !!emailError && !emailVerified;
  const shouldShowSuccess =
    isEmailValid && !emailError && !shouldShowError && !emailVerified;

  const validateEmail = (email: string) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  // Listen to Firebase auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      if (user && signupMode !== "google") {
        setSignupMode("google");
        formik.setFieldValue("businessDetails.businessEmail", user.email);
        formik.setFieldValue("signupMethod", "google");
        formik.setFieldValue("password", user.uid);
        setEmailVerified(true);
        setEmailVerifiedGlobal(true);
        setEmailDisabled(true);
        setActiveStep(2);
      }
    });

    return () => unsubscribe();
  }, []);

  // Steps for signup process
  const steps = [
    { label: "Choose Method", icon: <SecurityIcon /> },
    { label: "Verify Email", icon: <AlternateEmailIcon /> },
    { label: "Set Password", icon: <LockIcon /> },
  ];

  // Automatically check if email exists when it changes
  useEffect(() => {
    const checkEmail = async () => {
      const email = formik.values.businessDetails.businessEmail;
      if (validateEmail(email)) {
        setCheckingEmail(true);
        try {
          const resultAction = await dispatch(existsByEmail(email));
          if (existsByEmail.fulfilled.match(resultAction)) {
            setIsEmailAlreadyRegistered(resultAction.payload);
          } else {
            setIsEmailAlreadyRegistered(false);
          }
        } catch (err) {
          setIsEmailAlreadyRegistered(false);
        } finally {
          setCheckingEmail(false);
        }
      } else {
        setIsEmailAlreadyRegistered(false);
      }
    };

    checkEmail();
  }, [formik.values.businessDetails.businessEmail, dispatch]);

  // Update active step based on progress
  useEffect(() => {
    if (signupMode === "google" && emailVerified) {
      setActiveStep(2);
    } else if (emailVerified) {
      setActiveStep(2);
    } else if (otpSent) {
      setActiveStep(1);
    } else if (signupMode) {
      setActiveStep(0);
    }
  }, [signupMode, otpSent, emailVerified]);

  // OTP timer effect
  useEffect(() => {
    if (otpTimer > 0) {
      const timer = setInterval(() => setOtpTimer((prev) => prev - 1), 1000);
      return () => clearInterval(timer);
    } else {
      setOtpSent(false);
      setOtp("");
    }
  }, [otpTimer]);

  // Calculate password strength
  useEffect(() => {
    const password = formik.values.password || "";
    let strength = 0;
    if (password.length >= 8) strength += 20;
    if (/[A-Z]/.test(password)) strength += 20;
    if (/[a-z]/.test(password)) strength += 20;
    if (/[0-9]/.test(password)) strength += 20;
    if (/[!@#$%^&*]/.test(password)) strength += 20;
    setPasswordStrength(strength);
  }, [formik.values.password]);

  const handleGoogleSignup = async () => {
    try {
      setLoading(true);
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);

      const email = result.user.email;
      const name = result.user.displayName;
      const photo = result.user.photoURL;
      const uid = result.user.uid;

      formik.setFieldValue("businessDetails.businessEmail", email);
      formik.setFieldValue("signupMethod", "google");
      formik.setFieldValue("password", uid);
      setEmailVerified(true);
      setEmailVerifiedGlobal(true);
      setSignupMode("google");
      setOtpSent(false);
      setOtp("");
      setEmailDisabled(true);

      showSnackbar("Google authentication successful!", "success");
    } catch (err: any) {
      showSnackbar(`Google login failed: ${err.message}`, "error");
    } finally {
      setLoading(false);
    }
  };

  const sendOtp = async () => {
    if (!isEmailValid || isEmailAlreadyRegistered) return;
    setLoading(true);
    const result = await dispatch(sendEmailOtp(email));
    if (sendEmailOtp.fulfilled.match(result)) {
      setOtpTimer(120);
      setOtpSent(true);
      setEmailDisabled(true);
      showSnackbar("OTP sent successfully! Check your inbox.", "success");
    } else {
      showSnackbar("Failed to send OTP. Please try again.", "error");
    }
    setLoading(false);
  };

  const verifyOtp = async () => {
    if (otp.length !== 6) return;
    setLoading(true);
    const result = await dispatch(
      verifyEmailOtp({
        email: formik.values.businessDetails.businessEmail,
        otp,
      })
    );
    if (verifyEmailOtp.fulfilled.match(result)) {
      setEmailVerified(true);
      setEmailVerifiedGlobal(true);
      setOtp("");
      setEmailDisabled(true);
      showSnackbar("Email verified successfully!", "success");
    } else {
      showSnackbar("Invalid OTP. Please try again.", "error");
    }
    setLoading(false);
  };

  const showSnackbar = (
    message: string,
    severity: typeof snackbar.severity
  ) => {
    setSnackbar({ open: true, message, severity });
  };

  const handleGoogleLogout = async () => {
    try {
      await signOut(auth);
      setSignupMode("");
      setEmailVerified(false);
      setEmailVerifiedGlobal(false);
      formik.setFieldValue("businessDetails.businessEmail", "");
      formik.setFieldValue("password", "");
      formik.setFieldValue("signupMethod", "");
      setOtpSent(false);
      setOtp("");
      setEmailDisabled(false);
      setActiveStep(0);
      showSnackbar("Logged out successfully", "success");
      handleCloseMenu();
    } catch (err: any) {
      showSnackbar(`Logout failed: ${err.message}`, "error");
    }
  };

  const handleOpenMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleCloseMenu = () => {
    setAnchorEl(null);
  };

  const handleSwitchSignupMode = (targetMode: string) => {
    if (signupMode === "manual" && (otpSent || email || formik.values.password)) {
      setTargetSignupMode(targetMode);
      setConfirmSwitchDialog(true);
    } else {
      performModeSwitch(targetMode);
    }
  };

  const performModeSwitch = (targetMode: string) => {
    if (signupMode === "manual") {
      formik.setFieldValue("businessDetails.businessEmail", "");
      formik.setFieldValue("password", "");
      setOtpSent(false);
      setOtp("");
      setEmailVerified(false);
      setEmailVerifiedGlobal(false);
      setOtpTimer(0);
      setEmailDisabled(false);
    }

    setSignupMode(targetMode);
    setActiveStep(0);

    if (targetMode === "google") {
      handleGoogleSignup();
    }
  };

  const resetToMethodSelection = () => {
    formik.setFieldValue("businessDetails.businessEmail", "");
    formik.setFieldValue("password", "");
    formik.setFieldValue("signupMethod", "");
    setSignupMode("");
    setEmailVerified(false);
    setEmailVerifiedGlobal(false);
    setOtpSent(false);
    setOtp("");
    setOtpTimer(0);
    setEmailDisabled(false);
    setActiveStep(0);
  };

  const password = formik.values.password;
  const criteria = {
    length: password?.length >= 8 || false,
    uppercase: /[A-Z]/.test(password || ""),
    lowercase: /[a-z]/.test(password || ""),
    digit: /[0-9]/.test(password || ""),
    special: /[!@#$%^&*]/.test(password || ""),
  };

  const handleClickShowPassword = () => setShowPassword((prev) => !prev);

  const handleAccordionChange =
    (panel: string) => (event: React.SyntheticEvent, isExpanded: boolean) => {
      setExpandedAccordion(isExpanded ? panel : false);
    };

  const renderUserProfile = () => {
    if (!currentUser) return null;

    return (
      <Box sx={{ mb: 3 }}>
        <Paper
          elevation={0}
          sx={{
            p: 2,
            bgcolor: alpha("#4285F4", 0.05),
            border: `1px solid ${alpha("#4285F4", 0.2)}`,
            borderRadius: 2,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Box display="flex" alignItems="center" gap={2}>
            <Badge
              overlap="circular"
              anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
              badgeContent={
                <Avatar
                  sx={{
                    width: 20,
                    height: 20,
                    bgcolor: "#4caf50",
                    color: "white",
                  }}
                >
                  <CheckCircleIcon sx={{ fontSize: 14 }} />
                </Avatar>
              }
            >
              <Avatar
                src={currentUser.photoURL || undefined}
                sx={{ width: 56, height: 56, borderRadius: 0 }}
              >
                {!currentUser.photoURL && <PersonIcon />}
              </Avatar>
            </Badge>

            <Box>
              <Typography variant="subtitle1" fontWeight="bold">
                {currentUser.displayName || currentUser.email?.split("@")[0]}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {currentUser.email}
              </Typography>
              <Box display="flex" alignItems="center" gap={0.5} mt={0.5}>
                <Chip
                  icon={<GoogleIcon />}
                  label="Google Account"
                  size="small"
                  sx={{
                    bgcolor: alpha("#4285F4", 0.1),
                    color: "#4285F4",
                    fontSize: "0.7rem",
                    height: 20,
                    borderRadius: 0,
                  }}
                />
                <Chip
                  icon={<VerifiedIcon />}
                  label="Verified"
                  size="small"
                  color="success"
                  sx={{
                    fontSize: "0.7rem",
                    height: 20,
                    borderRadius: 0,
                  }}
                />
              </Box>
            </Box>
          </Box>

          <Box>
            <Tooltip title="Account options" arrow>
              <IconButton
                onClick={handleOpenMenu}
                sx={{
                  border: `1px solid ${alpha("#4285F4", 0.2)}`,
                  borderRadius: 0,
                  width: 40,
                  height: 40,
                }}
              >
                <AccountCircleIcon />
              </IconButton>
            </Tooltip>

            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleCloseMenu}
              anchorOrigin={{
                vertical: "bottom",
                horizontal: "right",
              }}
              transformOrigin={{
                vertical: "top",
                horizontal: "right",
              }}
            >
              <MenuItem disabled>
                <ListItemIcon>
                  <PersonIcon fontSize="small" />
                </ListItemIcon>
                <ListItemText
                  primary="Signed in as"
                  secondary={currentUser.email}
                />
              </MenuItem>
              <Divider />
              <MenuItem onClick={handleGoogleLogout}>
                <ListItemIcon>
                  <LogoutIcon fontSize="small" />
                </ListItemIcon>
                <ListItemText primary="Logout" />
              </MenuItem>
            </Menu>
          </Box>
        </Paper>
      </Box>
    );
  };

  const renderGoogleInstructionsAccordion = () => (
    <Accordion
      expanded={expandedAccordion === "googleInstructions"}
      onChange={handleAccordionChange("googleInstructions")}
      sx={{
        mt: 3,
        "&:before": { display: "none" },
        boxShadow: "none",
        border: "1px solid",
        borderColor: "divider",
        borderRadius: 1,
        bgcolor: alpha("#4285F4", 0.02),
      }}
    >
      <AccordionSummary
        expandIcon={<ExpandMoreIcon />}
        sx={{
          minHeight: 48,
          "& .MuiAccordionSummary-content": {
            alignItems: "center",
            gap: 1,
          },
        }}
      >
        <GoogleIcon sx={{ color: "#4285F4" }} />
        <Typography variant="subtitle2" fontWeight="medium">
          How Google Signup Works
        </Typography>
        <Chip
          label={currentUser ? "Logged In" : "Recommended"}
          size="small"
          sx={{
            ml: 2,
            bgcolor: currentUser
              ? alpha("#4caf50", 0.1)
              : alpha("#4285F4", 0.1),
            color: currentUser ? "#4caf50" : "#4285F4",
            height: 20,
            fontSize: "0.7rem",
            borderRadius: 0,
          }}
        />
      </AccordionSummary>
      <AccordionDetails sx={{ pt: 0, pb: 2 }}>
        {currentUser && (
          <Paper
            sx={{
              p: 1.5,
              mb: 2,
              bgcolor: alpha("#4caf50", 0.05),
              borderLeft: `3px solid ${alpha("#4caf50", 0.3)}`,
              display: "flex",
              alignItems: "center",
              gap: 1,
            }}
          >
            <CheckCircleIcon sx={{ color: "#4caf50", fontSize: 18 }} />
            <Typography variant="caption" fontWeight="medium">
              You're already signed in as{" "}
              <strong>{currentUser.displayName || currentUser.email}</strong>
            </Typography>
          </Paper>
        )}

        <List dense sx={{ py: 0 }}>
          <ListItem sx={{ px: 0, py: 0.5 }}>
            <ListItemIcon sx={{ minWidth: 36 }}>
              <LoginIcon sx={{ color: "#4285F4", fontSize: 18 }} />
            </ListItemIcon>
            <ListItemText
              primary="One-Click Signup"
              secondary="Click 'Sign up with Google' to instantly connect your account"
            />
          </ListItem>
          <Divider sx={{ my: 1 }} />
          <ListItem sx={{ px: 0, py: 0.5 }}>
            <ListItemIcon sx={{ minWidth: 36 }}>
              <PersonIcon sx={{ color: "#4285F4", fontSize: 18 }} />
            </ListItemIcon>
            <ListItemText
              primary="Automatic Profile Import"
              secondary="Your Google profile details (email, name, photo) will be automatically imported"
            />
          </ListItem>
          <Divider sx={{ my: 1 }} />
          <ListItem sx={{ px: 0, py: 0.5 }}>
            <ListItemIcon sx={{ minWidth: 36 }}>
              <KeyIcon sx={{ color: "#4285F4", fontSize: 18 }} />
            </ListItemIcon>
            <ListItemText
              primary="Secure Authentication"
              secondary="No password needed - Google handles all security"
            />
          </ListItem>
        </List>
      </AccordionDetails>
    </Accordion>
  );

  const renderEmailInstructionsAccordion = () => (
    <Accordion
      expanded={expandedAccordion === "emailInstructions"}
      onChange={handleAccordionChange("emailInstructions")}
      sx={{
        mt: 3,
        "&:before": { display: "none" },
        boxShadow: "none",
        border: "1px solid",
        borderColor: "divider",
        borderRadius: 1,
        bgcolor: alpha("#00927E", 0.02),
      }}
    >
      <AccordionSummary
        expandIcon={<ExpandMoreIcon />}
        sx={{
          minHeight: 48,
          "& .MuiAccordionSummary-content": {
            alignItems: "center",
            gap: 1,
          },
        }}
      >
        <AlternateEmailIcon sx={{ color: "#00927E" }} />
        <Typography variant="subtitle2" fontWeight="medium">
          How Email Signup Works
        </Typography>
        <Chip
          label="Traditional"
          size="small"
          sx={{
            ml: 2,
            bgcolor: alpha("#00927E", 0.1),
            color: "#00927E",
            height: 20,
            fontSize: "0.7rem",
            borderRadius: 0,
          }}
        />
      </AccordionSummary>
      <AccordionDetails sx={{ pt: 0, pb: 2 }}>
        <List dense sx={{ py: 0 }}>
          <ListItem sx={{ px: 0, py: 0.5 }}>
            <ListItemIcon sx={{ minWidth: 36 }}>
              <EmailIcon sx={{ color: "#00927E", fontSize: 18 }} />
            </ListItemIcon>
            <ListItemText
              primary="Email Verification"
              secondary="Enter your business email to receive a 6-digit OTP"
            />
          </ListItem>
          <Divider sx={{ my: 1 }} />
          <ListItem sx={{ px: 0, py: 0.5 }}>
            <ListItemIcon sx={{ minWidth: 36 }}>
              <LockClockIcon sx={{ color: "#00927E", fontSize: 18 }} />
            </ListItemIcon>
            <ListItemText
              primary="Secure Password Setup"
              secondary="Create a strong password following our security guidelines"
            />
          </ListItem>
          <Divider sx={{ my: 1 }} />
          <ListItem sx={{ px: 0, py: 0.5 }}>
            <ListItemIcon sx={{ minWidth: 36 }}>
              <VerifiedIcon sx={{ color: "#00927E", fontSize: 18 }} />
            </ListItemIcon>
            <ListItemText
              primary="Full Control"
              secondary="Complete control over your account with traditional email/password login"
            />
          </ListItem>
        </List>

        <Paper
          sx={{
            p: 1.5,
            mt: 1,
            bgcolor: alpha("#00927E", 0.05),
            borderLeft: `3px solid ${alpha("#00927E", 0.3)}`,
          }}
        >
          <Box display="flex" alignItems="center" gap={1}>
            <InfoIcon sx={{ color: "#00927E", fontSize: 16 }} />
            <Typography variant="caption" color="text.secondary">
              <strong>Tip:</strong> Check your spam folder if you don't receive
              the OTP within 2 minutes.
            </Typography>
          </Box>
        </Paper>
      </AccordionDetails>
    </Accordion>
  );

  const renderGoogleSignupCard = () => (
    <Card
      sx={{
        cursor: currentUser ? "default" : "pointer",
        border: currentUser
          ? "2px solid #4caf50"
          : signupMode === "google"
          ? "2px solid #4285F4"
          : "1px solid #e0e0e0",
        backgroundColor: currentUser
          ? alpha("#4caf50", 0.08)
          : signupMode === "google"
          ? alpha("#4285F4", 0.08)
          : "transparent",
        transition: "all 0.2s ease",
        "&:hover": {
          transform: currentUser ? "none" : "translateY(-2px)",
          boxShadow: currentUser ? 1 : 3,
          borderColor: currentUser ? "#4caf50" : "#4285F4",
        },
        position: "relative",
      }}
      onClick={
        currentUser
          ? undefined
          : () => {
              setSignupMode("google");
              handleGoogleSignup();
            }
      }
    >
      <CardContent sx={{ p: 3 }}>
        <Box display="flex" alignItems="center" gap={2}>
          <Avatar
            src={currentUser?.photoURL || undefined}
            sx={{
              bgcolor: currentUser
                ? alpha("#4caf50", 0.1)
                : alpha("#4285F4", 0.1),
              color: currentUser ? "#4caf50" : "#4285F4",
              width: 48,
              height: 48,
              borderRadius: 0,
            }}
          >
            {currentUser ? (
              currentUser.displayName?.charAt(0).toUpperCase() || <GoogleIcon />
            ) : (
              <GoogleIcon />
            )}
          </Avatar>
          <Box flex={1}>
            <Typography variant="body1" fontWeight="bold" fontSize={15}>
              {currentUser ? "Google Account Connected" : "Google Signup"}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {currentUser
                ? `Signed in as ${currentUser.email}`
                : "One-click signup with Google"}
            </Typography>
            <Box mt={1} display="flex" gap={0.5}>
              {currentUser ? (
                <>
                  <Chip
                    label="Logged In"
                    size="small"
                    sx={{
                      bgcolor: alpha("#4caf50", 0.1),
                      color: "#4caf50",
                      fontSize: "0.7rem",
                      borderRadius: 0,
                    }}
                  />
                  <Chip
                    label="Verified"
                    size="small"
                    sx={{
                      bgcolor: alpha("#4caf50", 0.1),
                      color: "#4caf50",
                      fontSize: "0.7rem",
                      borderRadius: 0,
                    }}
                  />
                </>
              ) : (
                <>
                  <Chip
                    label="Fast"
                    size="small"
                    sx={{
                      bgcolor: alpha("#4285F4", 0.1),
                      color: "#4285F4",
                      fontSize: "0.7rem",
                      borderRadius: 0,
                    }}
                  />
                  <Chip
                    label="Secure"
                    size="small"
                    sx={{
                      bgcolor: alpha("#4285F4", 0.1),
                      color: "#4285F4",
                      fontSize: "0.7rem",
                      borderRadius: 0,
                    }}
                  />
                </>
              )}
            </Box>
          </Box>
        </Box>
        {currentUser && (
          <Box
            mt={2}
            display="flex"
            justifyContent="space-between"
            alignItems="center"
          >
            <Button
              startIcon={<LogoutIcon />}
              onClick={handleGoogleLogout}
              variant="outlined"
              size="small"
              sx={{
                borderRadius: 0,
                textTransform: "none",
                borderColor: alpha("#f44336", 0.3),
                color: "#f44336",
                "&:hover": {
                  borderColor: "#f44336",
                  bgcolor: alpha("#f44336", 0.05),
                },
              }}
            >
              Switch Account
            </Button>
            <Tooltip title="Account connected successfully" arrow>
              <CheckCircleIcon sx={{ color: "#4caf50" }} />
            </Tooltip>
          </Box>
        )}
      </CardContent>
    </Card>
  );

  const renderEmailSignupCard = () => (
    <Card
      sx={{
        cursor: "pointer",
        border:
          signupMode === "manual" ? "2px solid #00927E" : "1px solid #e0e0e0",
        backgroundColor:
          signupMode === "manual"
            ? alpha("#00927E", 0.08)
            : "transparent",
        transition: "all 0.2s ease",
        "&:hover": {
          transform: "translateY(-2px)",
          boxShadow: 3,
          borderColor: "#00927E",
        },
        position: "relative",
      }}
      onClick={() => {
        setSignupMode("manual");
        setActiveStep(0);
      }}
    >
      <CardContent sx={{ p: 3 }}>
        <Box display="flex" alignItems="center" gap={2}>
          <Avatar
            sx={{
              bgcolor: alpha("#00927E", 0.1),
              color: "#00927E",
              width: 48,
              height: 48,
              borderRadius: 0,
            }}
          >
            <AlternateEmailIcon />
          </Avatar>
          <Box flex={1}>
            <Typography variant="body1" fontWeight="bold" fontSize={15}>
              Email Signup
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Traditional email and password
            </Typography>
            <Box mt={1} display="flex" gap={0.5}>
              <Chip
                label="Control"
                size="small"
                sx={{
                  bgcolor: alpha("#00927E", 0.1),
                  color: "#00927E",
                  fontSize: "0.7rem",
                  borderRadius: 0,
                }}
              />
              <Chip
                label="Flexible"
                size="small"
                sx={{
                  bgcolor: alpha("#00927E", 0.1),
                  color: "#00927E",
                  fontSize: "0.7rem",
                  borderRadius: 0,
                }}
              />
            </Box>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );

  const renderConfirmSwitchDialog = () => (
    <Dialog
      open={confirmSwitchDialog}
      onClose={() => setConfirmSwitchDialog(false)}
      maxWidth="xs"
    >
      <DialogTitle>Switch to Google Signup?</DialogTitle>
      <DialogContent>
        <Typography variant="body2" color="text.secondary">
          Switching to Google signup will clear your current email and OTP
          verification progress. This action cannot be undone.
        </Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={() => setConfirmSwitchDialog(false)}>Cancel</Button>
        <Button
          onClick={() => {
            performModeSwitch(targetSignupMode);
            setConfirmSwitchDialog(false);
          }}
          color="primary"
          variant="contained"
        >
          Switch Anyway
        </Button>
      </DialogActions>
    </Dialog>
  );

  const renderModeSwitchButton = () => {
    if (!signupMode) return null;

    const otherMode = signupMode === "google" ? "manual" : "google";
    const buttonText =
      signupMode === "google"
        ? "Switch to Email Signup"
        : "Switch to Google Signup";
    const buttonIcon =
      signupMode === "google" ? (
        <AlternateEmailIcon sx={{ mr: 1 }} />
      ) : (
        <GoogleIcon sx={{ mr: 1 }} />
      );

    return (
      <Box sx={{ mt: 2, display: "flex", justifyContent: "center" }}>
        <Button
          startIcon={<SwapHorizIcon />}
          endIcon={buttonIcon}
          onClick={() => handleSwitchSignupMode(otherMode)}
          variant="outlined"
          size="small"
          sx={{
            borderRadius: 0,
            textTransform: "none",
            borderColor: alpha(
              signupMode === "google" ? "#00927E" : "#4285F4",
              0.3
            ),
            color: signupMode === "google" ? "#00927E" : "#4285F4",
            "&:hover": {
              borderColor: signupMode === "google" ? "#00927E" : "#4285F4",
              bgcolor: alpha(
                signupMode === "google" ? "#00927E" : "#4285F4",
                0.05
              ),
            },
          }}
        >
          {buttonText}
        </Button>
      </Box>
    );
  };

  const renderSignupMethodSelection = () => (
    <Box>
      <Typography variant="caption" color="text.secondary" gutterBottom>
        Choose your signup method (required)
      </Typography>
      <Grid container spacing={2}>
        <Grid item xs={12} sm={6}>
          {renderGoogleSignupCard()}
        </Grid>

        <Grid item xs={12} sm={6}>
          {renderEmailSignupCard()}
        </Grid>
      </Grid>

      {renderGoogleInstructionsAccordion()}
      {renderEmailInstructionsAccordion()}

      {signupMode && (
        <Box sx={{ mt: 2, display: "flex", justifyContent: "center" }}>
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={resetToMethodSelection}
            variant="text"
            size="small"
            sx={{
              textTransform: "none",
              color: "text.secondary",
            }}
          >
            Change selection
          </Button>
        </Box>
      )}
    </Box>
  );

  const renderEmailVerification = () => (
    <Fade in={true} timeout={500}>
      <Box>
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          mb={2}
        >
          <Typography variant="subtitle1" fontWeight="bold">
            Email Verification
          </Typography>
          <Tooltip title="Reset verification" arrow>
            <IconButton
              size="small"
              onClick={resetToMethodSelection}
              sx={{
                border: "1px solid",
                borderColor: "divider",
                borderRadius: 0,
                width: 32,
                height: 32,
              }}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>

        {otpSent && (
          <MuiAlert
            severity="info"
            icon={<TimerIcon />}
            sx={{
              mb: 2,
              borderRadius: 1,
              "& .MuiAlert-message": {
                width: "100%",
              },
            }}
          >
            <Box
              display="flex"
              justifyContent="space-between"
              alignItems="center"
              width="100%"
            >
              <Typography variant="caption">
                OTP sent to <strong>{email}</strong>
              </Typography>
              <Typography variant="caption" fontWeight="medium">
                {Math.floor(otpTimer / 60)}:
                {(otpTimer % 60).toString().padStart(2, "0")}
              </Typography>
            </Box>
          </MuiAlert>
        )}

        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={emailVerified || otpSent ? 12 : 8}>
            <TextField
              fullWidth
              size="small"
              name="businessDetails.businessEmail"
              label="Business Email Address"
              value={email}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              disabled={emailDisabled || emailVerified}
              error={
                (emailTouched && Boolean(emailError)) ||
                isEmailAlreadyRegistered
              }
              helperText={
                isEmailAlreadyRegistered
                  ? "This email is already registered"
                  : emailTouched && emailError
                  ? emailError
                  : ""
              }
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <AlternateEmailIcon
                      color={
                        emailVerified
                          ? "success"
                          : emailTouched && emailError
                          ? "error"
                          : "action"
                      }
                      fontSize="small"
                    />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    {checkingEmail ? (
                      <CircularProgress size={20} />
                    ) : emailVerified ? (
                      <Tooltip title="Email Verified" arrow>
                        <CheckCircleIcon sx={{ color: "#4caf50" }} />
                      </Tooltip>
                    ) : emailTouched && emailError ? (
                      <ErrorIcon sx={{ color: "#f44336" }} />
                    ) : emailTouched && !emailError ? (
                      <CheckCircleIcon sx={{ color: "#4caf50" }} />
                    ) : null}
                  </InputAdornment>
                ),
              }}
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: 1,
                  "& fieldset": {
                    borderWidth: "0.5px",
                  },
                  "&:hover fieldset": {
                    borderWidth: "0.5px",
                  },
                  "&.Mui-focused fieldset": {
                    borderWidth: "0.5px",
                    boxShadow: "0 0 0 1px rgba(0, 146, 126, 0.08)",
                  },
                  "&.Mui-disabled": {
                    backgroundColor: alpha("#000", 0.02),
                  },
                },
              }}
            />
          </Grid>

          {!emailVerified && !otpSent && (
            <Grid item xs={12} sm={4}>
              <motion.div
                whileHover={{ scale: isEmailValid ? 1.05 : 1 }}
                whileTap={{ scale: isEmailValid ? 0.95 : 1 }}
              >
                <Tooltip
                  title={
                    isEmailAlreadyRegistered
                      ? "Email already registered"
                      : isEmailValid
                      ? "Send OTP"
                      : "Enter valid email"
                  }
                  arrow
                >
                  <span>
                    <IconButton
                      onClick={sendOtp}
                      disabled={
                        !isEmailValid ||
                        loading ||
                        isEmailAlreadyRegistered ||
                        checkingEmail
                      }
                      sx={{
                        width: 40,
                        height: 40,
                        bgcolor: isEmailValid ? "primary.main" : "grey.200",
                        color: isEmailValid ? "white" : "grey.500",
                        borderRadius: 0,
                        "&:hover": {
                          bgcolor: isEmailValid ? "primary.dark" : "grey.300",
                        },
                        "&.Mui-disabled": {
                          bgcolor: "grey.100",
                          color: "grey.400",
                        },
                      }}
                    >
                      {loading ? (
                        <CircularProgress size={20} color="inherit" />
                      ) : (
                        <SendIcon />
                      )}
                    </IconButton>
                  </span>
                </Tooltip>
              </motion.div>
            </Grid>
          )}
        </Grid>

        {otpSent && !emailVerified && (
          <Zoom in={otpSent} timeout={500}>
            <Box mt={3}>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Enter the 6-digit OTP sent to your email
              </Typography>
              <Grid container spacing={2} alignItems="center">
                <Grid item xs={12} sm={8}>
                  <OTPInput
                    length={6}
                    onChange={setOtp}
                    error={false}
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <motion.div
                    whileHover={{ scale: otp.length === 6 ? 1.05 : 1 }}
                    whileTap={{ scale: otp.length === 6 ? 0.95 : 1 }}
                  >
                    <Tooltip
                      title={
                        otp.length === 6 ? "Verify OTP" : "Enter complete OTP"
                      }
                      arrow
                    >
                      <span>
                        <IconButton
                          onClick={verifyOtp}
                          disabled={otp.length !== 6 || loading}
                          sx={{
                            width: 50,
                            height: 50,
                            bgcolor:
                              otp.length !== 6 || loading
                                ? "grey.200"
                                : "primary.main",
                            color:
                              otp.length !== 6 || loading
                                ? "grey.500"
                                : "white",
                            borderRadius: 0,
                            "&:hover": {
                              bgcolor:
                                otp.length === 6 && !loading
                                  ? "primary.dark"
                                  : "grey.300",
                            },
                            "&.Mui-disabled": {
                              bgcolor: "grey.100",
                              color: "grey.400",
                            },
                          }}
                        >
                          {loading ? (
                            <CircularProgress size={24} color="inherit" />
                          ) : (
                            <SendIcon />
                          )}
                        </IconButton>
                      </span>
                    </Tooltip>
                  </motion.div>
                </Grid>
              </Grid>

              <Box
                mt={2}
                display="flex"
                justifyContent="space-between"
                alignItems="center"
              >
                {otpTimer > 0 ? (
                  <Button
                    size="small"
                    disabled
                    startIcon={<TimerIcon />}
                    sx={{ textTransform: "none", color: "text.secondary" }}
                  >
                    Resend in {Math.floor(otpTimer / 60)}:
                    {(otpTimer % 60).toString().padStart(2, "0")}
                  </Button>
                ) : (
                  <Button
                    size="small"
                    startIcon={<SendIcon />}
                    onClick={sendOtp}
                    sx={{ textTransform: "none" }}
                  >
                    Resend OTP
                  </Button>
                )}

                <Button
                  size="small"
                  onClick={() => {
                    setOtpSent(false);
                    setEmailDisabled(false);
                    setOtpTimer(0);
                  }}
                  sx={{ textTransform: "none", color: "text.secondary" }}
                >
                  Use different email
                </Button>
              </Box>
            </Box>
          </Zoom>
        )}
      </Box>
    </Fade>
  );

  const renderPasswordSetup = () => (
    <Fade in={true} timeout={500}>
      <Box>
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          mb={2}
        >
          <Typography variant="subtitle1" fontWeight="bold">
            {signupMode === "google"
              ? "Google Account Connected"
              : "Set Password"}
          </Typography>
          {!emailVerified && (
            <Tooltip title="Reset verification" arrow>
              <IconButton
                size="small"
                onClick={resetToMethodSelection}
                sx={{
                  border: "1px solid",
                  borderColor: "divider",
                  borderRadius: 0.5,
                  width: 32,
                  height: 32,
                }}
              >
                <CloseIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          )}
        </Box>

        <Paper
          elevation={0}
          sx={{
            p: 2,
            mb: 3,
            bgcolor: alpha("#4caf50", 0.05),
            borderLeft: "3px solid #4caf50",
          }}
        >
          <Box display="flex" alignItems="center" gap={1}>
            <LockIcon sx={{ color: "#4caf50", fontSize: 18 }} />
            <Typography variant="caption" fontWeight="medium">
              {signupMode === "google"
                ? "Your Google account is now connected"
                : "Create a secure password for your account"}
            </Typography>
          </Box>
        </Paper>

        {signupMode === "manual" && (
          <>
            <TextField
              fullWidth
              size="small"
              name="password"
              label="Password"
              type={showPassword ? "text" : "password"}
              value={formik.values.password || ""}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.password && Boolean(formik.errors.password)}
              helperText={formik.touched.password && formik.errors.password}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <LockIcon
                      color={
                        formik.touched.password && formik.errors.password
                          ? "error"
                          : "action"
                      }
                      fontSize="small"
                    />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <Tooltip
                      title={showPassword ? "Hide password" : "Show password"}
                      arrow
                    >
                      <IconButton
                        onClick={handleClickShowPassword}
                        edge="end"
                        size="small"
                        aria-label="toggle password visibility"
                      >
                        {showPassword ? (
                          <VisibilityOffIcon />
                        ) : (
                          <VisibilityIcon />
                        )}
                      </IconButton>
                    </Tooltip>
                  </InputAdornment>
                ),
              }}
              sx={{
                mb: 2,
                "& .MuiOutlinedInput-root": {
                  borderRadius: 1,
                  "& fieldset": {
                    borderWidth: "0.5px",
                  },
                  "&:hover fieldset": {
                    borderWidth: "0.5px",
                  },
                  "&.Mui-focused fieldset": {
                    borderWidth: "0.5px",
                    boxShadow: "0 0 0 1px rgba(76, 175, 80, 0.08)",
                  },
                },
              }}
            />

            {/* Password Strength Indicator */}
            <Box mb={2}>
              <Box
                display="flex"
                justifyContent="space-between"
                alignItems="center"
                mb={0.5}
              >
                <Typography variant="caption" color="text.secondary">
                  Password Strength
                </Typography>
                <Typography
                  variant="caption"
                  color={
                    passwordStrength >= 80
                      ? "#4caf50"
                      : passwordStrength >= 60
                      ? "#ff9800"
                      : "#f44336"
                  }
                  fontWeight="medium"
                >
                  {passwordStrength >= 80
                    ? "Strong"
                    : passwordStrength >= 60
                    ? "Medium"
                    : "Weak"}
                </Typography>
              </Box>
              <LinearProgress
                variant="determinate"
                value={passwordStrength}
                sx={{
                  height: 4,
                  borderRadius: 2,
                  backgroundColor: alpha("#e0e0e0", 0.5),
                  "& .MuiLinearProgress-bar": {
                    backgroundColor:
                      passwordStrength >= 80
                        ? "#4caf50"
                        : passwordStrength >= 60
                        ? "#ff9800"
                        : "#f44336",
                  },
                }}
              />
            </Box>

            {/* Password Criteria */}
            <Grid container spacing={1}>
              <Grid item xs={12} sm={6}>
                <PasswordCriteria
                  label="At least 8 characters"
                  isValid={criteria.length}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <PasswordCriteria
                  label="At least one uppercase"
                  isValid={criteria.uppercase}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <PasswordCriteria
                  label="At least one lowercase"
                  isValid={criteria.lowercase}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <PasswordCriteria
                  label="At least one digit"
                  isValid={criteria.digit}
                />
              </Grid>
              <Grid item xs={12} sm={12}>
                <PasswordCriteria
                  label="At least one special character (!@#$%^&*)"
                  isValid={criteria.special}
                />
              </Grid>
            </Grid>
          </>
        )}

        {signupMode === "google" && (
          <Paper
            elevation={0}
            sx={{
              p: 3,
              textAlign: "center",
              bgcolor: alpha("#4285F4", 0.05),
              border: `1px solid ${alpha("#4285F4", 0.2)}`,
              borderRadius: 2,
            }}
          >
            <Avatar
              sx={{
                width: 60,
                height: 60,
                bgcolor: alpha("#4285F4", 0.1),
                color: "#4285F4",
                mb: 2,
                mx: "auto",
              }}
            >
              <GoogleIcon />
            </Avatar>
            <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
              Google Account Connected
            </Typography>
            <Typography variant="caption" color="text.secondary" gutterBottom>
              Your Google account (
              <Typography
                component="span"
                variant="caption"
                sx={{ fontWeight: 600, color: "primary.main" }}
              >
                {email}
              </Typography>
              ) is now linked to your seller profile.
            </Typography>
            <Box mt={2}>
              <Chip
                icon={<CheckCircleIcon />}
                label="Email Verified"
                color="success"
                size="small"
                variant="outlined"
                sx={{ mr: 1 }}
              />
              <Chip
                icon={<SecurityIcon />}
                label="Secure Login"
                color="primary"
                size="small"
                variant="outlined"
              />
            </Box>
          </Paper>
        )}
      </Box>
    </Fade>
  );

  const renderVerificationStatus = () => (
    <Collapse in={emailVerified}>
      <Paper
        elevation={0}
        sx={{
          mt: 3,
          p: 2,
          bgcolor: alpha("#4caf50", 0.05),
          border: "1px solid",
          borderColor: alpha("#4caf50", 0.2),
          borderRadius: 2,
        }}
      >
        <Box display="flex" alignItems="center" gap={2}>
          <Avatar
            sx={{
              width: 40,
              height: 40,
              bgcolor: "#4caf50",
              color: "white",
            }}
          >
            <CheckCircleIcon />
          </Avatar>
          <Box flex={1}>
            <Typography variant="subtitle1" fontWeight="bold">
              {signupMode === "google"
                ? "Google Account Connected Successfully!"
                : "Email Verified Successfully!"}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {signupMode === "google"
                ? `Your Google account ${email} is now linked to your seller profile.`
                : `Your email ${email} has been verified and secured.`}
            </Typography>
          </Box>
          <Tooltip title="Change method" arrow>
            <IconButton
              size="small"
              onClick={resetToMethodSelection}
              sx={{
                border: "1px solid",
                borderColor: "divider",
                borderRadius: 0.5,
                width: 32,
                height: 32,
              }}
            >
              <SwapHorizIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      </Paper>
    </Collapse>
  );

  return (
    <Box sx={{ position: "relative" }}>
      {/* Progress Stepper */}
      <Box sx={{ mb: 4 }}>
        <Grid container spacing={1}>
          {steps.map((step, index) => (
            <Grid item xs={4} key={step.label}>
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  position: "relative",
                }}
              >
                {/* Connector Line */}
                {index > 0 && (
                  <Box
                    sx={{
                      position: "absolute",
                      top: 12,
                      left: "-50%",
                      right: "50%",
                      height: 2,
                      bgcolor:
                        index <= activeStep ? "primary.main" : "#e0e0e0",
                      zIndex: 1,
                    }}
                  />
                )}
                {/* Step Circle */}
                <Avatar
                  sx={{
                    width: 24,
                    height: 24,
                    bgcolor:
                      index <= activeStep
                        ? "primary.main"
                        : index === activeStep
                        ? alpha("primary.main", 0.1)
                        : "#e0e0e0",
                    color:
                      index <= activeStep
                        ? "white"
                        : index === activeStep
                        ? "primary.main"
                        : "white",
                    fontSize: 12,
                    zIndex: 2,
                    mb: 1,
                  }}
                >
                  {index < activeStep ? <CheckCircleIcon /> : step.icon}
                </Avatar>
                {/* Step Label */}
                <Typography
                  variant="caption"
                  color={
                    index <= activeStep ? "primary.main" : "text.secondary"
                  }
                  fontWeight={index === activeStep ? "bold" : "normal"}
                  sx={{ textAlign: "center" }}
                >
                  {step.label}
                </Typography>
              </Box>
            </Grid>
          ))}
        </Grid>
      </Box>

      {/* Show user profile if logged in */}
      {currentUser && renderUserProfile()}

      {/* Main Content */}
      <Box className="space-y-6">
        {/* Step 1: Signup Method Selection */}
        {!signupMode && renderSignupMethodSelection()}

        {/* Step 2: Email Verification (Manual Only) */}
        {signupMode === "manual" && !emailVerified && renderEmailVerification()}

        {/* Step 3: Password Setup */}
        {(emailVerified || signupMode === "google") && renderPasswordSetup()}

        {/* Verification Status */}
        {emailVerified && renderVerificationStatus()}

        {/* Mode Switch Button */}
        {renderModeSwitchButton()}
      </Box>

      {/* Dialogs */}
      {renderConfirmSwitchDialog()}

      {/* Snackbar */}
      <Snackbar
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert
          severity={snackbar.severity}
          variant="filled"
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          sx={{ width: "100%" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default BecomeSellerFormStep5;