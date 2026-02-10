import React, { useState, useEffect } from 'react';
import {
  TextField,
  Button,
  CircularProgress,
  Snackbar,
  Alert,
  IconButton,
  MenuItem,
  InputAdornment,
  Select,
  Box,
  Typography,
  Paper,
  Avatar,
  Chip,
  Fade,
  Zoom,
  alpha,
  Tooltip,
  Card,
  CardContent,
  Grid,
  Slide,
  Grow,
  useTheme,
  useMediaQuery,
  Container,
  LinearProgress,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Switch,
  FormControlLabel,
  SelectChangeEvent,
  AlertColor
} from '@mui/material';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import OTPInput from '../../components/OtpFild/OTPInput';
import { useAppDispatch, useAppSelector } from '../../../Redux Toolkit/Store';
import { loginWithPassword, sendLoginOtp, verifyLoginOtp,loginWithGoogle } from '../../../Redux Toolkit/Seller/sellerAuthenticationSlice';
import { useNavigate } from 'react-router-dom';
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  onAuthStateChanged, 
  User,
  signOut 
} from 'firebase/auth';
import { initializeApp } from 'firebase/app';
import { 
  ArrowForward, 
  EmailRounded,  
  Visibility, 
  VisibilityOff,
  CheckCircle,
  Smartphone,
  Mail,
  Lock,
  Refresh,
  Timer,
  Send,
  VerifiedUser,
  Security,
  Key,
  Login as LoginIcon,
  Google,
  ArrowBack,
  RememberMe,
  DarkMode,
  LightMode,
  Store,
  Help,
  PrivacyTip,

  History,
  Devices,
  Verified,
  Error,
  Warning,
  Info,

  Psychology,

} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';

// Define countries interface instead of importing
interface Country {
  code: string;
  name: string;
  phone: string;
}

const firebaseConfig = {
  apiKey: "AIzaSyBPej7mTDCjYoMJSU_Yb-jtBrKJjjHMf6g",
  authDomain: "akhsh-bazar.firebaseapp.com",
  projectId: "akhsh-bazar",
  storageBucket: "akhsh-bazar.appspot.com",
  messagingSenderId: "890899307559",
  appId: "1:890899307559:web:176184bbdaa1bacde94202",
};

// Initialize Firebase only if not already initialized
try {
  initializeApp(firebaseConfig);
} catch (error) {
  console.log('Firebase already initialized');
}

const auth = getAuth();

const validationSchema = Yup.object({
  email: Yup.string().email('Invalid email address').required('Required'),
  password: Yup.string().min(8, 'Password must be at least 8 characters').required('Required'),
  mobile: Yup.string().matches(/^[0-9]{10}$/, 'Mobile number must be 10 digits')
});

type OptionWithClick = {
  value: string;
  label: string;
  icon: React.ReactNode;
  description: string;
  color: string;
  gradient: string;
  onClick?: () => void;
  securityLevel?: string;
  features?: string[];
};

type LoginStepType = {
  step: 'method' | 'credentials' | 'verification' | 'emailVerification';
  label: string;
  description: string;
  icon: React.ReactNode;
};

// Sample countries data
const countryList: Country[] = [
  { code: 'US', name: 'United States', phone: '1' },
  { code: 'IN', name: 'India', phone: '91' },
  { code: 'GB', name: 'United Kingdom', phone: '44' },
  { code: 'CA', name: 'Canada', phone: '1' },
  { code: 'AU', name: 'Australia', phone: '61' },
];

const SellerLoginForm = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isTablet = useMediaQuery(theme.breakpoints.down('md'));

  const [loginMethod, setLoginMethod] = useState<'emailOtp' | 'mobileOtp' | 'password' | 'google' | 'emailVerification'>('mobileOtp');
  const [otp, setOtp] = useState('');
  const [timer, setTimer] = useState(30);
  const [isTimerActive, setIsTimerActive] = useState(false);
  const [snackbar, setSnackbar] = useState({ 
    open: false, 
    message: '', 
    severity: 'info' as AlertColor,
    title: '',
  });
  const [isEmailValid, setIsEmailValid] = useState<boolean | null>(null);
  const [emailVerified, setEmailVerified] = useState(false);
  const [countryCode, setCountryCode] = useState("+91");

  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loginStep, setLoginStep] = useState<'method' | 'credentials' | 'verification' | 'emailVerification'>('method');

  const [loginAnimation, setLoginAnimation] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState(true);
  const [securityDrawerOpen, setSecurityDrawerOpen] = useState(false);
  const [loginProgress, setLoginProgress] = useState(0);

  const [activeDevices, setActiveDevices] = useState<string[]>([]);

  const [emailVerificationStep, setEmailVerificationStep] = useState<'enterEmail' | 'verifyEmail' | 'setPassword'>('enterEmail');
  const [emailOtp, setEmailOtp] = useState('');
  const [isEmailOtpSent, setIsEmailOtpSent] = useState(false);
  const [isVerifyingEmailOtp, setIsVerifyingEmailOtp] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordStrength, setPasswordStrength] = useState(0);

  const loginSteps: LoginStepType[] = [
    {
      step: 'method',
      label: 'Method',
      description: 'Choose login method',
      icon: <Psychology />,
    },
    {
      step: 'credentials',
      label: 'Credentials',
      description: 'Enter your details',
      icon: loginMethod === 'mobileOtp' ? <Smartphone /> : 
            loginMethod === 'emailOtp' ? <Mail /> : 
            loginMethod === 'emailVerification' ? <Verified /> :
            loginMethod === 'password' ? <Key /> : <Google />,
    },
    {
      step: loginMethod === 'emailVerification' ? 'emailVerification' : 'verification',
      label: loginMethod === 'emailVerification' ? 'Email Verify' : 'Verify',
      description: loginMethod === 'emailVerification' ? 'Verify email' : 'Confirm identity',
      icon: <Verified />,
    },
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setConnectionStatus(Math.random() > 0.1);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (loginAnimation) {
      const interval = setInterval(() => {
        setLoginProgress((prev) => {
          if (prev >= 100) {
            clearInterval(interval);
            return 100;
          }
          return prev + 10;
        });
      }, 100);
      return () => clearInterval(interval);
    } else {
      setLoginProgress(0);
    }
  }, [loginAnimation]);

  const validatePhone = (phone: string) => /^[0-9]{10}$/.test(phone);
  const validateEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      if (user) {
        setLoginMethod('google');
        formik.setFieldValue('email', user.email || '');
      }
    });
    return () => unsubscribe();
  }, []);

  const formik = useFormik({
    initialValues: {
      email: '',
      mobile: '',
      password: '',
      rememberSession: false,
    },
    validationSchema,
    onSubmit: async (values) => {
      setLoginAnimation(true);
      setLoginProgress(0);

      if (loginMethod === 'emailOtp' || loginMethod === 'mobileOtp') {
        setIsVerifyingOtp(true);
        try {
          await dispatch(
            verifyLoginOtp({
              email: values.email || "",
              mobile: values.mobile || "",
              otp,
              navigate,
            })
          ).unwrap();
          showSnackbar("Login successful!", "Welcome back!", "success");
          trackLogin('otp');
        } catch (error: any) {
          showSnackbar("Verification failed", error?.message || "Invalid OTP", "error");
        } finally {
          setIsVerifyingOtp(false);
          setLoginAnimation(false);
        }
      }

      if (loginMethod === 'password') {
  setLoginAnimation(true);
  try {
    await dispatch(
      loginWithPassword({
        email: values.email,
        password: values.password,
        navigate
      })
    ).unwrap();

    showSnackbar("Login successful!", "Welcome back!", "success");
    trackLogin('password');

  } catch (error: any) {
    showSnackbar(
      "Login failed",
      error || "Invalid email or password",
      "error"
    );
  } finally {
    setLoginAnimation(false);
  }
}

      if (loginMethod === 'emailVerification') {
        await handleEmailVerificationFlow(values);
      }
    },
  });

  const handleEmailVerificationFlow = async (values: any) => {
    if (emailVerificationStep === 'enterEmail') {
      setIsSendingOtp(true);
      try {
        await new Promise(resolve => setTimeout(resolve, 1000));
        setIsEmailOtpSent(true);
        setEmailVerificationStep('verifyEmail');
        showSnackbar("Verification Code Sent", "Check your email for the verification code", "success");
      } catch (error: any) {
        showSnackbar("Failed to send code", "Please try again", "error");
      } finally {
        setIsSendingOtp(false);
      }
    } else if (emailVerificationStep === 'verifyEmail') {
      setIsVerifyingEmailOtp(true);
      try {
        await new Promise(resolve => setTimeout(resolve, 1000));
        if (emailOtp === '123456') {
          setEmailVerified(true);
          setEmailVerificationStep('setPassword');
          showSnackbar("Email Verified", "Your email has been verified successfully", "success");
        } else {
          
        }
      } catch (error: any) {
        showSnackbar("Verification Failed", error?.message || "Invalid code", "error");
      } finally {
        setIsVerifyingEmailOtp(false);
      }
    } else if (emailVerificationStep === 'setPassword') {
      if (newPassword === confirmPassword && newPassword.length >= 8) {
        showSnackbar("Password Set", "Your account has been created successfully", "success");
        trackLogin('emailVerification');
        setTimeout(() => navigate('/dashboard'), 1500);
      } else {
        showSnackbar("Password Error", "Passwords don't match or are too short", "error");
      }
    }
  };

  useEffect(() => {
    if (formik.values.mobile) {
      const isValid = validatePhone(formik.values.mobile);
      setIsEmailValid(isValid);
    } else {
      setIsEmailValid(null);
    }
  }, [formik.values.mobile]);

  useEffect(() => {
    if (isTimerActive) {
      const interval = setInterval(() => {
        setTimer((prev) => {
          if (prev === 1) {
            clearInterval(interval);
            setIsTimerActive(false);
            return 30;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [isTimerActive]);

  const handleCountryChange = (event: SelectChangeEvent) => {
    setCountryCode(event.target.value);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (!/[0-9]/.test(e.key)) e.preventDefault();
    if (e.key === "Enter" && isEmailValid) handleSendOtp();
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.value.length <= 15) formik.handleChange(e);
  };

  const handleSendOtp = async () => {
    setIsSendingOtp(true);
    try {
      const payload =
        loginMethod === "emailOtp" || loginMethod === "emailVerification"
          ? { email: formik.values.email }
          : { mobile: formik.values.mobile };

      await dispatch(sendLoginOtp(payload)).unwrap();

      setIsOtpSent(true);
      setIsTimerActive(true);
      setTimer(30);
      setLoginStep(loginMethod === 'emailVerification' ? 'emailVerification' : 'verification');
      showSnackbar("OTP Sent", "Check your device for verification code", "success");
    } catch (error: any) {
      showSnackbar("Failed to send OTP", error?.message || "Please try again", "error");
    } finally {
      setIsSendingOtp(false);
    }
  };

  const showSnackbar = (title: string, message: string, severity: AlertColor) => {
    setSnackbar({ open: true, title, message, severity });
  };

  const handleResendOtp = async () => {
    await handleSendOtp();
  };

  const handleGoogleLogin = async () => {
  try {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });

    const result = await signInWithPopup(auth, provider);

    const email = result.user.email;

    if (!email) {
      showSnackbar("Google Login Failed", "Email not found from Google", "error");
      return;
    }

    // ✅ call backend login
    await dispatch(
      loginWithGoogle({
        email,
        navigate
      })
    ).unwrap();

    trackLogin("google");
    showSnackbar("Google Login", "Successfully authenticated", "success");

  } catch (err: any) {
    showSnackbar(
      "Google Login Failed",
      err?.message || "Login failed",
      "error"
    );
  }
};


  const handleGoogleLogout = async () => {
    try {
      await signOut(auth);
      showSnackbar("Logged Out", "Successfully signed out", "success");
    } catch (err: any) {
      showSnackbar("Logout Failed", err.message || "Logout failed", "error");
    }
  };

  const trackLogin = (method: string) => {
    console.log(`Login tracked: ${method}`);
  };

  const loginOptions: OptionWithClick[] = [
    { 
      value: "mobileOtp", 
      label: "Mobile OTP", 
      icon: <Smartphone />, 
      description: "OTP sent via SMS",
      color: "#4caf50",
      gradient: "linear-gradient(135deg, #4caf50 0%, #2e7d32 100%)",
      securityLevel: "High",
      features: ["SMS Verification", "OTP Based"]
    },
    { 
      value: "emailOtp", 
      label: "Email OTP", 
      icon: <Mail />, 
      description: "Verification code sent to email",
      color: "#2196f3",
      gradient: "linear-gradient(135deg, #2196f3 0%, #0d47a1 100%)",
      securityLevel: "Medium",
      features: ["Email Verification", "Secure Link"]
    },
    
    { 
      value: "password", 
      label: "Password", 
      icon: <Key />, 
      description: "Login with email & password",
      color: "#ff9800",
      gradient: "linear-gradient(135deg, #ff9800 0%, #e65100 100%)",
      securityLevel: "Standard",
      features: ["Traditional", "Secure Password"]
    },
    { 
      value: "google", 
      label: "Google", 
      icon: <Google />,
      description: "Google Authentication",
      color: "#f44336",
      gradient: "linear-gradient(135deg, #f44336 0%, #b71c1c 100%)",
      securityLevel: "Social",
      features: ["Social Login", "One Click"],
      onClick: handleGoogleLogin
    },
  ];

  const handleVerifyButtonClick = async () => {
    setIsVerifyingOtp(true);
    try {
      const payload =
        loginMethod === "emailOtp"
          ? { email: formik.values.email, otp, navigate }
          : { mobile: formik.values.mobile, otp, navigate };

      await dispatch(verifyLoginOtp(payload)).unwrap();

      showSnackbar("OTP Verified", "Authentication successful", "success");
    } catch (error: any) {
      showSnackbar("Verification Failed", error?.message || "Invalid code", "error");
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  const getCurrentLoginOption = () => {
    return loginOptions.find(option => option.value === loginMethod);
  };

  const calculatePasswordStrength = (password: string) => {
    let strength = 0;
    if (password.length >= 8) strength += 25;
    if (/[A-Z]/.test(password)) strength += 25;
    if (/[0-9]/.test(password)) strength += 25;
    if (/[^A-Za-z0-9]/.test(password)) strength += 25;
    return strength;
  };

  useEffect(() => {
    setPasswordStrength(calculatePasswordStrength(newPassword));
  }, [newPassword]);

  const renderDynamicHeader = () => {
    const currentStepIndex = loginSteps.findIndex(step => step.step === loginStep);
    const currentLoginOption = getCurrentLoginOption();
    
    return (
      <Box sx={{ mb: 4, borderRadius: 0 }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Box display="flex" alignItems="center" gap={2}>
            <Avatar
              sx={{
                bgcolor: alpha(theme.palette.primary.main, 0.1),
                color: theme.palette.primary.main,
                width: 56,
                height: 56,
                borderRadius: 0,
                border: `2px solid ${alpha(theme.palette.primary.main, 0.3)}`,
              }}
            >
              <Store />
            </Avatar>
            <Box>
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                Seller Portal Login
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {loginStep === 'method' ? 'Choose your preferred login method' :
                 loginStep === 'credentials' ? `Enter your ${loginMethod === 'password' ? 'credentials' : 'details'}` :
                 loginStep === 'emailVerification' ? 'Verify your email and set password' :
                 'Verify your identity to continue'}
              </Typography>
            </Box>
          </Box>
          
          {currentUser ? (
            <Avatar
              src={currentUser.photoURL || undefined}
              sx={{
                width: 48,
                height: 48,
                border: `2px solid ${alpha('#4285F4', 0.3)}`,
                cursor: 'pointer',
                borderRadius: 0,
              }}
              onClick={() => setSecurityDrawerOpen(true)}
            />
          ) : (
            <Tooltip title={darkMode ? "Light mode" : "Dark mode"} arrow>
              <IconButton
                onClick={() => setDarkMode(!darkMode)}
                sx={{
                  border: `1px solid ${alpha('#000', 0.1)}`,
                  borderRadius: 0,
                }}
              >
                {darkMode ? <LightMode /> : <DarkMode />}
              </IconButton>
            </Tooltip>
          )}
        </Box>

        <Paper
          elevation={0}
          sx={{
            p: 2,
            mb: 3,
            border: `1px solid ${alpha('#000', 0.1)}`,
            borderRadius: 0,
            bgcolor: alpha('#f5f5f5', 0.5),
          }}
        >
          <Grid container spacing={2} alignItems="center" justifyContent="center">
            {loginSteps.map((step, index) => {
              const isActive = loginStep === step.step;
              const isCompleted = index < currentStepIndex;
              const isFuture = index > currentStepIndex;
              const stepColor = currentLoginOption?.color || theme.palette.primary.main;
              
              return (
                <Grid item xs={4} key={step.step}>
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 1,
                      position: 'relative',
                      '&:not(:last-child)::after': {
                        content: '""',
                        position: 'absolute',
                        top: '24px',
                        right: '-50%',
                        width: '100%',
                        height: '2px',
                        bgcolor: isCompleted ? stepColor : alpha('#e0e0e0', 0.5),
                        zIndex: 1,
                      },
                    }}
                  >
                    <Avatar
                      sx={{
                        borderRadius: 0,
                        boxShadow: `0 2px 6px ${alpha(stepColor, 0.18)}`,
                        width: 48,
                        height: 48,
                        bgcolor: isActive ? alpha(stepColor, 1) : 
                                isCompleted ? alpha("#4caf50", 0.1) : 
                                alpha("#e0e0e0", 0.3),
                        color: isActive ? "white" : 
                              isCompleted ? "#4caf50" : 
                              "text.secondary",
                        border: isActive ? `1px solid ${stepColor}` : 
                                isCompleted ? "1px solid #4caf50" : 
                                "1px solid transparent",
                        transition: "all 0.3s ease",
                        position: "relative",
                        overflow: "visible",
                        cursor: isCompleted ? 'pointer' : 'default',
                        '&:hover': isCompleted ? {
                          transform: 'scale(1.05)',
                          boxShadow: `0 4px 12px ${alpha(stepColor, 0.25)}`,
                        } : {},
                      }}
                      onClick={() => {
                        if (isCompleted) {
                          setLoginStep(step.step);
                        }
                      }}
                    >
                      {isCompleted ? (
                        <CheckCircle sx={{ fontSize: 24, borderRadius: 1 }} />
                      ) : (
                        step.icon
                      )}
                      
                      <Box
                        sx={{
                          position: "absolute",
                          top: -4,
                          right: -4,
                          width: 20,
                          height: 20,
                          borderRadius: "0",
                          bgcolor: isActive ? alpha(stepColor, 0.1) : 
                                  isCompleted ? "#4caf50" : 
                                  "grey.400",
                          color: "white",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "0.7rem",
                          fontWeight: "bold",
                          border: "2px solid white",
                        }}
                      >
                        {index + 1}
                      </Box>
                    </Avatar>

                    <Box textAlign="center">
                      <Typography
                        variant="caption"
                        fontWeight={isActive ? "bold" : "normal"}
                        color={isActive ? stepColor : "text.secondary"}
                        sx={{
                          display: 'block',
                          mb: 0.5,
                        }}
                      >
                        {step.label}
                      </Typography>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{
                          fontSize: '0.7rem',
                          opacity: isActive ? 1 : 0.7,
                        }}
                      >
                        {step.description}
                      </Typography>
                    </Box>
                  </Box>
                </Grid>
              );
            })}
          </Grid>

          <Box sx={{ mt: 2 }}>
            <LinearProgress
              variant="determinate"
              value={((currentStepIndex + 1) / loginSteps.length) * 100}
              sx={{
                height: 4,
                borderRadius: 2,
                bgcolor: alpha('#e0e0e0', 0.3),
                '& .MuiLinearProgress-bar': {
                  borderRadius: 2,
                  background: currentLoginOption?.gradient || 'linear-gradient(90deg, #4caf50, #2196f3, #ff9800, #9c27b0)',
                },
              }}
            />
            <Box display="flex" justifyContent="space-between" alignItems="center" mt={1}>
              <Typography variant="caption" color="text.secondary">
                Step {currentStepIndex + 1} of {loginSteps.length}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {Math.round(((currentStepIndex + 1) / loginSteps.length) * 100)}% complete
              </Typography>
            </Box>
          </Box>
        </Paper>

        {loginStep !== 'method' && currentLoginOption && (
          <Paper
            elevation={0}
            sx={{
              p: 1.5,
              mb: 2,
              border: `1px solid ${alpha(currentLoginOption.color, 0.2)}`,
              borderRadius: 0,
              bgcolor: alpha(currentLoginOption.color, 0.05),
              display: 'flex',
              alignItems: 'center',
              gap: 2,
            }}
          >
            <Avatar
              sx={{
                bgcolor: alpha(currentLoginOption.color, 0.1),
                color: currentLoginOption.color,
                width: 40,
                height: 40,
                borderRadius: 0,
              }}
            >
              {currentLoginOption.icon}
            </Avatar>
            <Box flex={1}>
              <Typography variant="body2" fontWeight="medium">
                Selected: {currentLoginOption.label}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {currentLoginOption.description}
              </Typography>
            </Box>
            <IconButton
              size="small"
              onClick={() => setLoginStep('method')}
              sx={{
                color: currentLoginOption.color,
                borderRadius: 0,
              }}
            >
              <ArrowBack />
            </IconButton>
          </Paper>
        )}
      </Box>
    );
  };

  const renderMethodSelection = () => (
    <Grow in={loginStep === 'method'} timeout={500}>
      <Box>
        <Grid container spacing={2} sx={{ mt: 1, borderRadius: 0 }}>
          {loginOptions.map((option) => (
            <Grid item xs={12} sm={6} key={option.value} sx={{  borderRadius: 0 }}>
              <Card
                sx={{
                  cursor: "pointer",
                  borderRadius: 0,
                  border: loginMethod === option.value 
                    ? `1px solid ${option.color}`
                    : "1px solid #e0e0e0",
                  backgroundColor: loginMethod === option.value 
                    ? alpha(option.color, 0.08)
                    : "white",
                  transition: "all 0.2s ease",
                  "&:hover": {
                    transform: "translateY(-2px)",
                    boxShadow: 2,
                    borderColor: alpha(option.color, 0.5),
                    borderRadius: 0,
                  },
                }}
                onClick={() => {
                  setLoginMethod(option.value as any);
                  if (option.onClick) {
                    option.onClick();
                  } else {
                    setLoginStep('credentials');
                  }
                }}
              >
                <CardContent sx={{ p: 2 ,borderRadius: 0 }}>
                  <Box display="flex" alignItems="flex-start" gap={2}>
                    <Avatar sx={{ 
                      bgcolor: alpha(option.color, 0.1), 
                      color: option.color, 
                      width: 48, 
                      height: 48,
                      mt: 0.5,
                      borderRadius: 0,
                    }}>
                      {option.icon}
                    </Avatar>
                    
                    <Box flex={1}>
                      <Box display="flex" alignItems="center" justifyContent="space-between">
                        <Typography variant="subtitle2" fontWeight="bold">
                          {option.label}
                        </Typography>
                        {loginMethod === option.value && (
                          <CheckCircle sx={{ color: option.color, fontSize: 20 }} />
                        )}
                      </Box>
                      
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                        {option.description}
                      </Typography>
                      
                      <Box display="flex" flexWrap="wrap" gap={0.5} mt={1}>
                        {option.features?.map((feature, index) => (
                          <Chip
                            key={index}
                            label={feature}
                            size="small"
                            sx={{ 
                              bgcolor: alpha(option.color, 0.1), 
                              color: option.color,
                              fontSize: '0.7rem',
                              height: 20,
                              borderRadius: 0,
                            }}
                          />
                        ))}
                      </Box>
                      
                      <Box sx={{ mt: 1.5 }}>
                        <Chip
                          label={option.securityLevel || "Standard"}
                          size="small"
                          variant="outlined"
                          sx={{
                            borderRadius: 0,
                            bgcolor: loginMethod === option.value
                              ? alpha(option.color, 0.1) 
                              : 'transparent',
                            borderColor: option.color,
                            color: option.color,
                            fontSize: '0.75rem',
                            '&:hover': {
                              bgcolor: alpha(option.color, 0.15),
                            },
                          }}
                        />
                      </Box>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>
    </Grow>
  );

  const renderCredentialsInput = () => (
   <Fade in={loginStep === 'credentials'} timeout={500}>
  <Box
    component="form"
    onSubmit={formik.handleSubmit}
    noValidate
  >

        <Box display="flex" alignItems="center" gap={2} mb={3}>
          <IconButton 
            onClick={() => setLoginStep('method')} 
            size="small"
            sx={{
              border: `1px solid ${alpha('#000', 0.1)}`,
              '&:hover': {
                bgcolor: alpha(theme.palette.primary.main, 0.1),
              },
              borderRadius: 0,
            }}
          >
            <ArrowBack />
          </IconButton>
          <Box>
            <Typography variant="h6" fontWeight="bold">
              {loginMethod === 'mobileOtp' ? 'Mobile Verification' : 
               loginMethod === 'emailOtp' ? 'Email Verification' : 
               loginMethod === 'emailVerification' ? 'Email Registration' :
               'Secure Login'}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Enter your credentials to continue
            </Typography>
          </Box>
        </Box>

        {loginMethod === 'mobileOtp' && (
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
                name="mobile"
                label="Mobile Number"
                placeholder="10-digit mobile number"
                value={formik.values.mobile || ""}
                onChange={handlePhoneChange}
                onBlur={formik.handleBlur}
                onKeyPress={handleKeyPress}
                disabled={isOtpSent}
                error={formik.touched.mobile && Boolean(formik.errors.mobile)}
                helperText={
                  formik.touched.mobile && formik.errors.mobile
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
                        disabled={isOtpSent}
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
                              <Typography variant="body2">+{country.phone}</Typography>
                            </Box>
                          </MenuItem>
                        ))}
                      </Select>
                    </InputAdornment>
                  ),
                  endAdornment: isOtpSent && (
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
                whileHover={{ scale: isEmailValid ? 1.05 : 1 }}
                whileTap={{ scale: isEmailValid ? 0.95 : 1 }}
              >
                <Tooltip title={isEmailValid ? "Send OTP" : "Enter valid mobile number"}>
                  <IconButton
                    onClick={handleSendOtp}
                    disabled={!isEmailValid || isSendingOtp || isOtpSent}
                    sx={{
                      width: 50,
                      height: 50,
                      mb: 2,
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
        )}

        {loginMethod === 'emailOtp' && (
          <Box>
           <Paper
            elevation={2}
            sx={{
              p: 3,
              mb: 3,
              borderRadius: 0,
            }}
          > 
            <Typography variant="subtitle1" fontWeight="600" gutterBottom>
              Email Address (required)
            </Typography>
            <Box className="flex gap-4 items-end" gap={2}>
              <TextField
                fullWidth
                size='small'
                label="Enter email address"
                name="email"
                value={formik.values.email}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.email && Boolean(formik.errors.email)}
                helperText={formik.touched.email && formik.errors.email}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <EmailRounded color="action" />
                    </InputAdornment>
                  ),
                  endAdornment: formik.values.email && (
                    <InputAdornment position="end">
                      {formik.errors.email ? (
                        <Error color="error" />
                      ) : (
                        <CheckCircle color="success" />
                      )}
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
                whileHover={{ scale: formik.values.email && !formik.errors.email ? 1.05 : 1 }}
                whileTap={{ scale: formik.values.email && !formik.errors.email ? 0.95 : 1 }}
              >
                <Tooltip title="Send verification code" arrow>
                  <IconButton
                    onClick={handleSendOtp}
                    disabled={!formik.values.email || !!formik.errors.email || isSendingOtp}
                    sx={{
                      height: 45,
                      width: 45,
                      border: "2px solid",
                      borderColor: formik.values.email && !formik.errors.email ? "#00927E" : 'divider',
                      borderRadius: 0,
                      background: formik.values.email && !formik.errors.email 
                        ? "linear-gradient(135deg, #00927E 0%, #00695c 100%)"
                        : 'action.hover',
                      color: formik.values.email && !formik.errors.email ? "white" : 'text.disabled',
                      '&:hover': {
                        background: "linear-gradient(135deg, #00796b 0%, #004d40 100%)",
                        boxShadow: '0 8px 32px rgba(0, 146, 126, 0.3)',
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
          </Box>
        )}

        {loginMethod === 'emailVerification' && (
          <Box>
            <Paper
              elevation={2}
              sx={{
                p: 3,
                mb: 3,
                borderRadius: 0,
              }}
            >
              <Typography variant="subtitle1" fontWeight="600" gutterBottom>
                Email Registration
              </Typography>
              
              <TextField
                fullWidth
                label="Email Address"
                name="email"
                value={formik.values.email}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.email && Boolean(formik.errors.email)}
                helperText={formik.touched.email ? formik.errors.email : "Enter your email for verification"}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <EmailRounded color="action" />
                    </InputAdornment>
                  ),
                  endAdornment: formik.values.email && (
                    <InputAdornment position="end">
                      {formik.errors.email ? (
                        <Error color="error" />
                      ) : (
                        <CheckCircle color="success" />
                      )}
                    </InputAdornment>
                  ),
                }}
                sx={{
                  mb: 3,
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
              
              <Button
                fullWidth
                variant="contained"
                onClick={() => setLoginStep('emailVerification')}
                disabled={!formik.values.email || !!formik.errors.email}
                startIcon={<Send />}
                sx={{
                  py: 1.5,
                  borderRadius: 1,
                  background: "linear-gradient(135deg, #9c27b0 0%, #6a1b9a 100%)",
                  '&:hover': {
                    background: "linear-gradient(135deg, #7b1fa2 0%, #4a148c 100%)",
                  },
                }}
              >
                Send Verification Code
              </Button>
            </Paper>
          </Box>
        )}

        {loginMethod === 'password' && (
          <Box>
            <Paper
            elevation={2}
            sx={{
              p: 3,
              mb: 3,
              borderRadius: 0,
            }}
          >
            <Typography variant="subtitle1" fontWeight="600" gutterBottom>
              Account Credentials
            </Typography>
            <TextField
              fullWidth
              size='small'
              label="Email Address"
              name="email"
              value={formik.values.email}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.email && Boolean(formik.errors.email)}
              helperText={formik.touched.email && formik.errors.email}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <EmailRounded color="action" />
                  </InputAdornment>
                ),
                endAdornment: formik.values.email && (
                  <InputAdornment position="end">
                    {formik.errors.email ? (
                      <Error color="error" />
                    ) : (
                      <CheckCircle color="success" />
                    )}
                  </InputAdornment>
                ),
              }}
              sx={{
                mb: 3,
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
            <TextField
              fullWidth
              size='small'
              label="Password"
              name="password"
              type={showPassword ? "text" : "password"}
              value={formik.values.password}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.password && Boolean(formik.errors.password)}
              helperText={formik.touched.password && formik.errors.password}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Lock color="action" />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <Tooltip title={showPassword ? "Hide password" : "Show password"} arrow>
                      <IconButton
                        onClick={() => setShowPassword(!showPassword)}
                        edge="end"
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </Tooltip>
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
            
            <Box display="flex" justifyContent="space-between" alignItems="center" mt={2}>
              <FormControlLabel
                control={
                  <Switch
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    size="small"
                  />
                }
                label={
                  <Typography variant="caption" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <RememberMe fontSize="small" />
                    Remember me
                  </Typography>
                }
              />
              <Button
                variant="text"
                size="small"
                sx={{ textTransform: 'none', fontWeight: 'medium' }}
              >
                Forgot Password?
              </Button>
            </Box>
            
            <Box display="flex" justifyContent="center" mt={4}>
              <motion.div
                whileHover={{ scale: formik.isValid ? 1.05 : 1 }}
                whileTap={{ scale: formik.isValid ? 0.95 : 1 }}
              >
                <Button
                 fullWidth
                  type="submit"
                  disabled={!formik.isValid}
                  variant="outlined"
                  size="small"
                  startIcon={loginAnimation ? <CircularProgress size={20} color="inherit" /> : <LoginIcon />}
                 sx={{
                  color: formik.isValid ? "#ff9800" : "grey.500",
  px: 6,
  py: 1,
  border: `1px solid ${alpha("#ff9800", 0.5)}`,
  borderRadius: 0,
  backgroundColor: formik.isValid
    ? alpha("#ff9800", 0.1)
    : "grey.200",
  "&:hover": {
    backgroundColor: alpha("#ff9800", 0.8),
    boxShadow: "0 12px 40px rgba(237,108,1,0.1)",
  },
  fontWeight: "bold",
  fontSize: "1rem",
}}

                >
                  {loginAnimation ? 'Authenticating...' : 'Login Securely'}
                </Button>
              </motion.div>
            </Box>
            </Paper>
          </Box>
        )}
        
        {loginAnimation && (
          <Box mt={3}>
            <LinearProgress 
              variant="determinate" 
              value={loginProgress}
              sx={{
                height: 6,
                borderRadius: 3,
                bgcolor: alpha('#ff9800', 0.1),
                '& .MuiLinearProgress-bar': {
                  borderRadius: 3,
                  background: 'linear-gradient(90deg, #ff9800, #e65100)',
                }
              }}
            />
            <Typography variant="caption" color="text.secondary" align="center" display="block" mt={1}>
              Securing your session... {loginProgress}%
            </Typography>
          </Box>
        )}
      </Box>
    </Fade>
  );

  const renderEmailVerification = () => (
    <Zoom in={loginStep === 'emailVerification'} timeout={500}>
      <Box>
        <Box display="flex" alignItems="center" gap={2} mb={3}>
          <IconButton 
            onClick={() => {
              setLoginStep('credentials');
              setIsEmailOtpSent(false);
              setEmailVerificationStep('enterEmail');
            }} 
            size="small"
            sx={{
              border: `1px solid ${alpha('#000', 0.1)}`,
              '&:hover': {
                bgcolor: alpha(theme.palette.primary.main, 0.1),
              },
              borderRadius: 0,
            }}
          >
            <ArrowBack />
          </IconButton>
          <Box>
            <Typography variant="h6" fontWeight="bold">
              Email Verification
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {emailVerificationStep === 'enterEmail' ? 'Enter your email to get started' :
               emailVerificationStep === 'verifyEmail' ? 'Verify your email address' :
               'Set your account password'}
            </Typography>
          </Box>
        </Box>

        {emailVerificationStep === 'enterEmail' && (
          <Paper
            elevation={0}
            sx={{
              p: 4,
              mb: 4,
              bgcolor: alpha('#9c27b0', 0.05),
              border: `1px solid ${alpha('#9c27b0', 0.2)}`,
              borderRadius: 2,
              textAlign: 'center',
            }}
          >
            <Avatar
              sx={{
                width: 60,
                borderRadius: 0,
                height: 60,
                bgcolor: alpha('#9c27b0', 0.1),
                color: '#9c27b0',
                mb: 3,
                mx: 'auto',
              }}
            >
              <Mail />
            </Avatar>
            <Typography variant="h6" fontWeight="bold" gutterBottom>
              Enter Your Email
            </Typography>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              We'll send a verification code to your email address
            </Typography>
            
            <TextField
              fullWidth
              label="Email Address"
              value={formik.values.email}
              onChange={formik.handleChange('email')}
              error={formik.touched.email && Boolean(formik.errors.email)}
              helperText={formik.touched.email && formik.errors.email}
              sx={{ mt: 3, mb: 2 }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <EmailRounded />
                  </InputAdornment>
                ),
              }}
            />
            
            <Button
              fullWidth
              variant="contained"
              onClick={() => handleEmailVerificationFlow(formik.values)}
              disabled={!formik.values.email || !!formik.errors.email || isSendingOtp}
              startIcon={isSendingOtp ? <CircularProgress size={20} color="inherit" /> : <Send />}
              sx={{
                py: 1.5,
                background: "linear-gradient(135deg, #9c27b0 0%, #6a1b9a 100%)",
                '&:hover': {
                  background: "linear-gradient(135deg, #7b1fa2 0%, #4a148c 100%)",
                },
              }}
            >
              {isSendingOtp ? 'Sending Code...' : 'Send Verification Code'}
            </Button>
          </Paper>
        )}

        {emailVerificationStep === 'verifyEmail' && (
          <Paper
            elevation={0}
            sx={{
              p: 4,
              mb: 4,
              bgcolor: alpha('#2196f3', 0.05),
              border: `1px solid ${alpha('#2196f3', 0.2)}`,
              borderRadius: 2,
              textAlign: 'center',
            }}
          >
            <Avatar
              sx={{
                width: 60,
                borderRadius: 0,
                height: 60,
                bgcolor: alpha('#2196f3', 0.1),
                color: '#2196f3',
                mb: 3,
                mx: 'auto',
              }}
            >
              <Verified />
            </Avatar>
            <Typography variant="h6" fontWeight="bold" gutterBottom>
              Verify Email Address
            </Typography>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Enter the 6-digit code sent to:
            </Typography>
            <Typography variant="body1" fontWeight="bold" color="primary" gutterBottom>
              {formik.values.email}
            </Typography>
            
            <Box display="flex" alignItems="center" gap={2} justifyContent="center" my={3}>
              <Box>
                <OTPInput 
                  length={6} 
                  onChange={setEmailOtp} 
                  error={false}
                />
              </Box>
              <motion.div
                whileHover={{ scale: emailOtp.length === 6 ? 1.05 : 1 }}
                whileTap={{ scale: emailOtp.length === 6 ? 0.95 : 1 }}
              >
                <IconButton
                  onClick={() => handleEmailVerificationFlow(formik.values)}
                  disabled={emailOtp.length !== 6 || isVerifyingEmailOtp}
                  sx={{
                    width: 45,
                    height: 45,
                    mt: 3,
                    bgcolor: emailOtp.length === 6 ? "#4caf50" : "grey.200",
                    color: emailOtp.length === 6 ? "white" : "grey.500",
                    borderRadius: 0,
                  }}
                >
                  {isVerifyingEmailOtp ? (
                    <CircularProgress size={24} color="inherit" />
                  ) : (
                    <Send />
                  )}
                </IconButton>
              </motion.div>
            </Box>
            
            <Box textAlign="center">
              {isTimerActive ? (
                <Typography variant="body2" color="text.secondary">
                  Resend code in <strong>{timer}s</strong>
                </Typography>
              ) : (
                <Button
                  variant="outlined"
                  startIcon={<Refresh />}
                  onClick={handleResendOtp}
                  disabled={isSendingOtp}
                  sx={{ borderRadius: 0 }}
                >
                  Resend Code
                </Button>
              )}
            </Box>
          </Paper>
        )}

        {emailVerificationStep === 'setPassword' && (
          <Paper
            elevation={0}
            sx={{
              p: 4,
              mb: 4,
              bgcolor: alpha('#4caf50', 0.05),
              border: `1px solid ${alpha('#4caf50', 0.2)}`,
              borderRadius: 2,
              textAlign: 'center',
            }}
          >
            <Avatar
              sx={{
                width: 60,
                borderRadius: 0,
                height: 60,
                bgcolor: alpha('#4caf50', 0.1),
                color: '#4caf50',
                mb: 3,
                mx: 'auto',
              }}
            >
              <Lock />
            </Avatar>
            <Typography variant="h6" fontWeight="bold" gutterBottom>
              Set Your Password
            </Typography>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Create a strong password for your account
            </Typography>
            
            <TextField
              fullWidth
              label="New Password"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              sx={{ mt: 3, mb: 2 }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Key />
                  </InputAdornment>
                ),
              }}
            />
            
            <Box sx={{ mb: 3 }}>
              <LinearProgress
                variant="determinate"
                value={passwordStrength}
                sx={{
                  height: 4,
                  borderRadius: 2,
                  mb: 1,
                  bgcolor: alpha('#e0e0e0', 0.3),
                  '& .MuiLinearProgress-bar': {
                    bgcolor: passwordStrength >= 75 ? '#4caf50' : 
                            passwordStrength >= 50 ? '#ff9800' : '#f44336',
                  },
                }}
              />
              <Typography variant="caption" color="text.secondary">
                Password Strength: {passwordStrength >= 75 ? 'Strong' : 
                                  passwordStrength >= 50 ? 'Medium' : 'Weak'}
              </Typography>
            </Box>
            
            <TextField
              fullWidth
              label="Confirm Password"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              error={confirmPassword !== '' && newPassword !== confirmPassword}
              helperText={confirmPassword !== '' && newPassword !== confirmPassword ? "Passwords don't match" : ''}
              sx={{ mb: 3 }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <VerifiedUser />
                  </InputAdornment>
                ),
              }}
            />
            
            <Button
              fullWidth
              variant="contained"
              onClick={() => handleEmailVerificationFlow(formik.values)}
              disabled={!newPassword || !confirmPassword || newPassword !== confirmPassword || newPassword.length < 8}
              startIcon={<CheckCircle />}
              sx={{
                py: 1.5,
                background: "linear-gradient(135deg, #4caf50 0%, #2e7d32 100%)",
                '&:hover': {
                  background: "linear-gradient(135deg, #388e3c 0%, #1b5e20 100%)",
                },
              }}
            >
              Complete Registration
            </Button>
          </Paper>
        )}
      </Box>
    </Zoom>
  );

  const renderOtpVerification = () => (
    <Zoom in={loginStep === 'verification'} timeout={500}>
      <Box>
        <Box display="flex" alignItems="center" gap={2} mb={3}>
          <IconButton 
            onClick={() => {
              setLoginStep('credentials');
              setIsOtpSent(false);
            }} 
            size="small"
            sx={{
              border: `1px solid ${alpha('#000', 0.1)}`,
              '&:hover': {
                bgcolor: alpha(theme.palette.primary.main, 0.1),
              },
              borderRadius: 0,
            }}
          >
            <ArrowBack />
          </IconButton>
          <Box>
            <Typography variant="h6" fontWeight="bold">
              Verify Identity
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Enter the 6-digit code we sent to your device
            </Typography>
          </Box>
        </Box>

        <Paper
          elevation={0}
          sx={{
            p: 4,
            mb: 4,
            bgcolor: alpha('#1976d2', 0.05),
            border: `1px solid ${alpha('#1976d2', 0.2)}`,
            borderRadius: 2,
            textAlign: 'center',
            position: 'relative',
            overflow: 'hidden',
            '&::before': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '4px',
              background: 'linear-gradient(90deg, #1976d2, #0d47a1)',
            }
          }}
        >
          <Avatar
            sx={{
              width: 50,
              borderRadius: 0,
              height: 50,
              bgcolor: alpha('#1976d2', 0.1),
              color: '#1976d2',
              mb: 3,
              mx: 'auto',
              border: `1px solid ${alpha('#1976d2', 0.3)}`,
            }}
          >
            <Security />
          </Avatar>
          <Typography variant="h6" fontWeight="bold" gutterBottom>
            Security Verification
          </Typography>
          <Typography variant="caption" color="text.secondary" gutterBottom>
            Enter the verification code sent to:
          </Typography>
          <Typography variant="caption" fontWeight="bold" sx={{ color: '#1976d2' }}>
            {loginMethod === 'mobileOtp' ? 
              `${countryCode} ${formik.values.mobile}` : 
              formik.values.email}
          </Typography>
          <Chip
            icon={<Timer />}
            label={`Code expires in ${timer}s`}
            size="small"
            color="primary"
            variant="outlined"
            sx={{ mt: 2, borderRadius: 0 }}
          />
        </Paper>

        <Box display="flex" alignItems="center" gap={2} justifyContent="center" mb={4}>
          <Box textAlign="center">
            <Typography variant="caption" color="text.secondary" gutterBottom>
              Enter 6-digit verification code
            </Typography>
            <OTPInput 
              length={6} 
              onChange={setOtp} 
              error={false}
            />
          </Box>
          <motion.div
            whileHover={{ scale: otp.length === 6 ? 1.05 : 1 }}
            whileTap={{ scale: otp.length === 6 ? 0.95 : 1 }}
          >
            <Tooltip title={otp.length === 6 ? "Verify OTP" : "Enter 6-digit OTP"}>
              <IconButton
                onClick={handleVerifyButtonClick}
                disabled={otp.length !== 6 || isVerifyingOtp}
                sx={{
                  width: 45,
                  height: 45,
                  mt: 3,
                  bgcolor: otp.length === 6 ? "success.main" : "grey.200",
                  color: otp.length === 6 ? "white" : "grey.500",
                  borderRadius: 0,
                }}
              >
                {isVerifyingOtp ? (
                  <CircularProgress size={24} color="inherit" />
                ) : (
                  <Send />
                )}
              </IconButton>
            </Tooltip>
          </motion.div>
        </Box>

        <Box textAlign="center">
          {isTimerActive ? (
            <Paper
              elevation={0}
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 2,
                px: 3,
                py: 1.5,
                bgcolor: alpha('#000', 0.02),
                border: `1px solid ${alpha('#000', 0.1)}`,
                borderRadius: 2,
              }}
            >
              <Timer sx={{ color: 'text.secondary' }} />
              <Typography variant="body2">
                Resend code in <strong>{timer}s</strong>
              </Typography>
            </Paper>
          ) : (
            <Button
              variant="outlined"
              startIcon={<Refresh />}
              onClick={handleResendOtp}
              disabled={isSendingOtp}
              sx={{
                borderRadius: 0,
                textTransform: 'none',
                px: 2,
                py: 1,
              }}
            >
              Resend Verification Code
            </Button>
          )}
        </Box>
      </Box>
    </Zoom>
  );

  const renderSecurityDrawer = () => (
    <Drawer
      anchor="right"
      open={securityDrawerOpen}
      onClose={() => setSecurityDrawerOpen(false)}
      PaperProps={{
        sx: {
          width: isMobile ? '100%' : 400,
          p: 3,
          bgcolor: 'background.paper',
          borderLeft: `1px solid ${alpha('#000', 0.1)}`,
        }
      }}
    >
      <Box display="flex" alignItems="center" justifyContent="space-between" mb={3}>
        <Typography variant="h6" fontWeight="bold">
          <Security sx={{ mr: 1, verticalAlign: 'middle' }} />
          Security Center
        </Typography>
        <IconButton onClick={() => setSecurityDrawerOpen(false)}>
          <ArrowForward sx={{ transform: 'rotate(180deg)' }} />
        </IconButton>
      </Box>
      
      <List>
        <ListItem>
          <ListItemIcon>
            <Devices />
          </ListItemIcon>
          <ListItemText 
            primary="Active Devices" 
            secondary={`${activeDevices.length} device(s) logged in`}
          />
        </ListItem>
        <ListItem>
          <ListItemIcon>
            <History />
          </ListItemIcon>
          <ListItemText 
            primary="Login History" 
            secondary="View recent login attempts"
          />
        </ListItem>
        <ListItem>
          <ListItemIcon>
            <PrivacyTip />
          </ListItemIcon>
          <ListItemText 
            primary="Privacy Settings" 
            secondary="Manage your data preferences"
          />
        </ListItem>
      </List>
      
      <Button
        fullWidth
        variant="outlined"
        startIcon={<Help />}
        sx={{ mt: 3 }}
      >
        Get Security Help
      </Button>
    </Drawer>
  );

  return (
    <Container maxWidth="md" sx={{ py: isMobile ? 2 : 4 }}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <Paper
          elevation={0}
          sx={{
            p: isMobile ? 3 : 4,
            bgcolor: 'background.paper',
            border: `1px solid ${alpha('#000', 0.1)}`,
            borderRadius: 2,
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {renderDynamicHeader()}

          <AnimatePresence mode="wait">
            <motion.div
              key={loginStep}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              {loginStep === 'method' && renderMethodSelection()}
              {loginStep === 'credentials' && renderCredentialsInput()}
              {loginStep === 'verification' && renderOtpVerification()}
              {loginStep === 'emailVerification' && renderEmailVerification()}
            </motion.div>
          </AnimatePresence>
        </Paper>
      </motion.div>

      {renderSecurityDrawer()}

      <Snackbar
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        TransitionComponent={Slide}
      >
        <Alert 
          severity={snackbar.severity}
          variant="filled"
          icon={false}
          sx={{
            borderRadius: 2,
            backdropFilter: 'blur(10px)',
            minWidth: 300,
          }}
        >
          <Box display="flex" alignItems="flex-start" gap={2}>
            <Avatar
              sx={{
                bgcolor: alpha(
                  snackbar.severity === 'success' ? '#4caf50' :
                  snackbar.severity === 'error' ? '#f44336' :
                  snackbar.severity === 'warning' ? '#ff9800' : '#2196f3',
                  0.2
                ),
                color: 
                  snackbar.severity === 'success' ? '#4caf50' :
                  snackbar.severity === 'error' ? '#f44336' :
                  snackbar.severity === 'warning' ? '#ff9800' : '#2196f3',
                width: 40,
                height: 40,
              }}
            >
              {snackbar.severity === 'success' ? <CheckCircle /> :
               snackbar.severity === 'error' ? <Error /> :
               snackbar.severity === 'warning' ? <Warning /> : <Info />}
            </Avatar>
            <Box>
              <Typography variant="subtitle2" fontWeight="bold">
                {snackbar.title}
              </Typography>
              <Typography variant="body2">
                {snackbar.message}
              </Typography>
            </Box>
          </Box>
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default SellerLoginForm;