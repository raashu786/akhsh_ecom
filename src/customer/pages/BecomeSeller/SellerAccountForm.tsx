import React, { useEffect, useState } from "react";
import {
  Stepper,
  Step,
  StepLabel,
  Button,
  CircularProgress,
  Box,
  Chip,
  Typography,
  Avatar,
  Paper,
  alpha,
  LinearProgress,
  useTheme,
} from "@mui/material";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useAppDispatch, useAppSelector } from "../../../Redux Toolkit/Store";
import { createSeller } from "../../../Redux Toolkit/Seller/sellerAuthenticationSlice";
import BecomeSellerFormStep1 from "./BecomeSellerFormStep1";
import BecomeSellerFormStep2 from "./BecomeSellerFormStep2";
import BecomeSellerFormStep3 from "./BecomeSellerFormStep3";
import BecomeSellerFormStep4 from "./BecomeSellerFormStep4";
import BecomeSellerFormStep5 from "./BecomeSellerFormStep5";
import { motion, AnimatePresence } from "framer-motion";
import {
  NavigateNext,
  NavigateBefore,
  CheckCircle,
  VerifiedUser,
  Business,
  LocationOn,
  AccountBalance,
  Security,
  Store,
  AppRegistrationOutlined,
} from "@mui/icons-material";

const steps = [
  {
    label: "Mobile Verification",
    icon: <VerifiedUser sx={{ fontSize: 30, color: "white" }}/>,
    description: "Verify your mobile number to continue registration",
    color: "#1976d2",
  },
  {
    label: "Business Details",
    icon: <Business sx={{ fontSize: 30, color: "white" }}/>,
    description: "Fill out your business information to become a seller.",
    color: "#2e7d32",
  },
  {
    label: "Location Details",
    icon: <LocationOn sx={{ fontSize: 30, color: "white" }}/>,
    description: "Provide the location details of your business to help customers find you easily.",
    color: "#ed6c02",
  },
  {
    label: "Banks Details",
    icon: <AccountBalance sx={{ fontSize: 30, color: "white" }}/>,
    description: "Add your bank details for secure payments and withdrawals",
    color: "#9c27b0",
  },
  {
    label: "Account Verification",
    icon: <Security sx={{ fontSize: 30, color: "white" }}/>,
    description: "Verify your email and set up account security measures",
    color: "#0288d1",
  },
];

interface Props {
  setIsLoginPage: React.Dispatch<React.SetStateAction<boolean>>;
}

// Define the type for step validations object
type StepValidationsType = {
  step0: boolean;
  step1: boolean;
  step2: boolean;
  step3: boolean;
  step4: boolean;
};

// Helper function to safely access stepValidations
const getStepValidation = (step: number, validations: StepValidationsType): boolean => {
  const key = `step${step}` as keyof StepValidationsType;
  return validations[key];
};

const SellerAccountForm: React.FC<Props> = ({ setIsLoginPage }) => {
  const [activeStep, setActiveStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [stepValidations, setStepValidations] = useState<StepValidationsType>({
    step0: false,
    step1: false,
    step2: false,
    step3: false,
    step4: false,
  });
  
  // Track auto-advance for each step individually
  const [autoAdvancedSteps, setAutoAdvancedSteps] = useState<number[]>([]);
  
  const dispatch = useAppDispatch();
  const { sellerAuth } = useAppSelector((store) => store);
  const theme = useTheme();
  const [mobileVerifiedGlobal, setMobileVerifiedGlobal] = useState(false);
  const [documentVerifiedGlobal, setDocumentVerifiedGlobal] = useState(false);
  const [addressVerifiedGlobal, setAddressVerifiedGlobal] = useState(false);
  const [bankVerifiedGlobal, setBankVerifiedGlobal] = useState(false);
  const [emailVerifiedGlobal, setEmailVerifiedGlobal] = useState(false);

  // Initialize from Redux store
 

  const formik = useFormik({
    enableReinitialize: false,
    initialValues: {
      // Basic info
      sellerName: "",
      mobile: "",
      email: "",
      password: "",
      signupMethod: "",
      
      // Business details (Step 2)
      businessName: "",
      businessType: "",
      businessDocumentType: "",
      businessPan: "",
      gstin: "",
      ownerPan: "",
      ownerAadhaar: "",
      
      // Business details nested
      businessDetails: {
        businessName: "",
        businessEmail: "",
        businessMobile: "",
        businessAddress: "",
        logo: "",
        banner: "",
        businessType: "",
        businessPan: "",
        gstin: "",
        ownerPan: "",
        ownerAadhaar: "",
      },
      
      // Business location (Step 3)
      businessLocation: {
        businessAddress: "",
        locality: "",
        pincode: "",
        city: "",
        state: "",
        country: "",
        
        // Location IDs (as numbers)
        countryId: 101,
        stateId: 0,
        districtId: 0,
        cityId: 0,
        
        latitude: null as number | null,
        longitude: null as number | null,
        serviceRadiusKm: 10,
      },
      
      // pickupAddress (Step 3)
      pickupAddress: {
        name: "",
        mobile: "",
        email: "",
        address: "",
        locality: "",
        city: "",
        state: "",
        pinCode: "",
      },
      
      // Bank details (Step 4)
      bankDetails: {
        accountNumber: "",
        ifscCode: "",
        accountHolderName: "",
      },
      
      // OTP (Step 1)
      otp: "",
      
      pancard: "",
    },
    
    validationSchema: Yup.object({
      // Step 1: Mobile validation
      mobile: Yup.string()
        .required("Mobile is required")
        .matches(/^[0-9]{10}$/, "Must be 10 digits"),
      
      otp: Yup.string().when([], {
        is: () => !mobileVerifiedGlobal,
        then: (schema) => schema.length(6, "OTP must be 6 digits").required("OTP is required"),
      }),
      
      // Step 2: Business details validation
      // Step 2: Business details (only validate when on step 2 or after)
  businessName: Yup.string().when([], {
    is: () => activeStep >= 1,
    then: (schema) => schema.required("Business name is required"),
    otherwise: (schema) => schema.notRequired(),
  }),
  
  businessType: Yup.string().when([], {
    is: () => activeStep >= 1,
    then: (schema) => schema.required("Business type is required"),
    otherwise: (schema) => schema.notRequired(),
  }),
      
      // Conditional document validation
      businessDocumentType: Yup.string().when([], {
    is: () => documentVerifiedGlobal && activeStep >= 1,
    then: (schema) => schema.required("Please select a document type"),
    otherwise: (schema) => schema.notRequired(),
  }),
  
  pancard: Yup.string().when(["businessDocumentType"], {
    is: (businessDocumentType: string) => businessDocumentType === "pancard",
    then: (schema) =>
      schema
        .required("PAN is required")
        .matches(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, "Invalid PAN format"),
    otherwise: (schema) => schema.notRequired(),
  }),
  
  gstin: Yup.string().when(["businessDocumentType"], {
    is: (businessDocumentType: string) => businessDocumentType === "gstin",
    then: (schema) =>
      schema
        .required("GSTIN is required")
        .matches(/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/, "Invalid GSTIN format"),
    otherwise: (schema) => schema.notRequired(),
  }),
  
  ownerPan: Yup.string().when(["businessType"], {
    is: (businessType: string) => ["HOUSEHOLD", "SMALL","MEDIUM","LARGE"].includes(businessType),
    then: (schema) =>
      schema
        .required("Owner PAN is required")
        .matches(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, "Invalid PAN format"),
    otherwise: (schema) => schema.notRequired(),
  }),
  
  ownerAadhaar: Yup.string().when(["businessType"], {
    is: (businessType: string) => ["HOUSEHOLD", "SMALL","MEDIUM","LARGE"].includes(businessType),
    then: (schema) =>
      schema
        .required("Owner Aadhaar is required")
        .matches(/^[2-9]{1}[0-9]{11}$/, "Invalid Aadhaar number"),
    otherwise: (schema) => schema.notRequired(),
  }),
      // Step 3: Location validation
       businessLocation: Yup.object().shape({
    businessAddress: Yup.string().when([], {
      is: () => activeStep >= 2,
      then: (schema) => schema.required("Address is required"),
      otherwise: (schema) => schema.notRequired(),
    }),
    locality: Yup.string().when([], {
      is: () => activeStep >= 2,
      then: (schema) => schema.required("Locality is required"),
      otherwise: (schema) => schema.notRequired(),
    }),
    pincode: Yup.string().when([], {
      is: () => activeStep >= 2,
      then: (schema) => 
        schema
          .required("Pincode is required")
          .matches(/^\d{6}$/, "Pincode must be 6 digits"),
      otherwise: (schema) => schema.notRequired(),
    }),
    city: Yup.string().when([], {
      is: () => activeStep >= 2,
      then: (schema) => schema.required("City is required"),
      otherwise: (schema) => schema.notRequired(),
    }),
    state: Yup.string().when([], {
      is: () => activeStep >= 2,
      then: (schema) => schema.required("State is required"),
      otherwise: (schema) => schema.notRequired(),
    }),
  }),
      
      // Step 4: Bank validation
      bankDetails: Yup.object().shape({
        accountNumber: Yup.string().when([], {
          is: () => bankVerifiedGlobal,
          then: (schema) => 
            schema
              .required("Account number is required")
              .matches(/^\d{9,18}$/, "Enter a valid account number"),
          otherwise: (schema) => schema.notRequired(),
        }),
        accountHolderName: Yup.string().when([], {
          is: () => bankVerifiedGlobal,
          then: (schema) => 
            schema
              .required("Account holder name is required")
              .matches(/^[A-Za-z\s]+$/, "Only letters and spaces are allowed"),
          otherwise: (schema) => schema.notRequired(),
        }),
        ifscCode: Yup.string().when([], {
          is: () => bankVerifiedGlobal,
          then: (schema) => 
            schema
              .required("IFSC code is required")
              .matches(/^[A-Z]{4}0[A-Z0-9]{6}$/, "Invalid IFSC format"),
          otherwise: (schema) => schema.notRequired(),
        }),
      }),
      
      // Step 5: Email/Password validation
      password: Yup.string().when(['signupMethod'], {
        is: (signupMethod: string) => signupMethod === 'manual',
        then: (schema) =>
          schema
            .required("Password is required")
            .min(8, "At least 8 characters")
            .matches(/[A-Z]/, "Must contain an uppercase letter")
            .matches(/[a-z]/, "Must contain a lowercase letter")
            .matches(/[0-9]/, "Must contain a number")
            .matches(/[!@#$%^&*]/, "Must contain at least one special character"),
        otherwise: (schema) => schema.notRequired(),
      }),
      
      businessDetails: Yup.object().shape({
        businessEmail: Yup.string().when([], {
          is: () => emailVerifiedGlobal,
          then: (schema) => 
            schema
              .required("Business email is required")
              .email("Invalid business email"),
          otherwise: (schema) => schema.notRequired(),
        }),
      }),
    }),
    
    onSubmit: async (values) => {

      // Check if all steps are verified
      const allStepsVerified = Object.values(stepValidations).every(v => v === true);
      if (!allStepsVerified) {
        alert("Please complete all steps before submitting.");
        return;
      }
      
      // Build the payload according to backend structure
      // Convert string IDs to numbers for backend
      const stateId = values.businessLocation?.stateId 
        ? parseInt(values.businessLocation.stateId.toString(), 10) || 0 
        : 0;
      const districtId = values.businessLocation?.districtId 
        ? parseInt(values.businessLocation.districtId.toString(), 10) || 0 
        : 0;
      const cityId = values.businessLocation?.cityId 
        ? parseInt(values.businessLocation.cityId.toString(), 10) || 0 
        : 0;
      
      const payload = {
        // Seller entity fields
        sellerName: values.businessName || values.businessDetails.businessName || "Seller",
        mobile: values.mobile,
        email: values.businessDetails.businessEmail,
        password: values.password || (values.signupMethod === "google" ? "google-auth-temp" : ""),
        role: "ROLE_SELLER",
        isEmailVerified: values.signupMethod === "google" ? true : false,
        accountStatus: "PENDING_VERIFICATION",
        mobileVerified: mobileVerifiedGlobal,
        
        // BusinessDetails embeddable
        businessDetails: {
          businessName: values.businessName || values.businessDetails.businessName || "",
          businessEmail: values.businessDetails.businessEmail,
          businessMobile: values.mobile,
          businessAddress: values.businessLocation?.businessAddress || "",
          businessType: values.businessType || "HOUSEHOLD",
          businessPan: values.businessPan || values.businessDetails.businessPan || "",
          gstin: values.gstin || values.businessDetails.gstin || "",
          ownerPan: values.ownerPan || values.businessDetails.ownerPan || "",
          ownerAadhaar: values.ownerAadhaar || values.businessDetails.ownerAadhaar || "",
          logo: values.businessDetails.logo || "",
          banner: values.businessDetails.banner || "",
        },
        
        // BusinessLocation embeddable
       businessLocation: {
  countryId: values.businessLocation?.countryId || 101,
  stateId: stateId,
  districtId: districtId,
  cityId: cityId,

  latitude: values.businessLocation?.latitude,
  longitude: values.businessLocation?.longitude,
  serviceRadiusKm: values.businessLocation?.serviceRadiusKm || 10,

  businessAddress: values.businessLocation?.businessAddress || "",
  locality: values.businessLocation?.locality || "",
  pincode: values.businessLocation?.pincode || ""
}
,
        
        // pickupAddress
        pickupAddress: {
          name: values.businessName || values.businessDetails.businessName || "Business",
          mobile: values.mobile,
          email: values.businessDetails.businessEmail,
          address: values.businessLocation?.businessAddress || "",
          locality: values.businessLocation?.locality || "",
          city: values.businessLocation?.city || "",
          state: values.businessLocation?.state || "",
          pinCode: values.businessLocation?.pincode || "",
        },
        
        // BankDetails
        bankDetails: {
          accountNumber: values.bankDetails.accountNumber,
          accountHolderName: values.bankDetails.accountHolderName,
          ifscCode: values.bankDetails.ifscCode,
        },
        
        // Additional fields
        signupMethod: values.signupMethod || "manual",
        businessDocumentType: values.businessDocumentType || 
                            (values.pancard ? "pancard" : 
                             values.gstin ? "gstin" : ""),
      };
      
      // Quick validation for absolutely required fields
      const requiredFields = [
        'mobile',
        'businessDetails.businessEmail',
        'bankDetails.accountNumber',
        'bankDetails.ifscCode',
        'bankDetails.accountHolderName'
      ];
      
      const missingFields = requiredFields.filter(field => {
        const value = field.split('.').reduce((obj: any, key) => obj?.[key], payload);
        return !value;
      });
      
      if (missingFields.length > 0) {
        alert(`Please complete: ${missingFields.map(f => f.replace('.', ' ')).join(', ')}`);
        return;
      }
      dispatch(createSeller(payload));
    },
  });

  // Check step validations
  useEffect(() => {
    const step0Valid = mobileVerifiedGlobal;
    const step1Valid = documentVerifiedGlobal;
    const step2Valid = addressVerifiedGlobal;
    const step3Valid = bankVerifiedGlobal;
    const step4Valid = emailVerifiedGlobal;

    setStepValidations({
      step0: step0Valid,
      step1: step1Valid,
      step2: step2Valid,
      step3: step3Valid,
      step4: step4Valid,
    });

    const newCompletedSteps: number[] = [];
    if (step0Valid) newCompletedSteps.push(0);
    if (step1Valid) newCompletedSteps.push(1);
    if (step2Valid) newCompletedSteps.push(2);
    if (step3Valid) newCompletedSteps.push(3);
    if (step4Valid) newCompletedSteps.push(4);
    setCompletedSteps(newCompletedSteps);
  }, [
    mobileVerifiedGlobal,
    documentVerifiedGlobal,
    addressVerifiedGlobal,
    bankVerifiedGlobal,
    emailVerifiedGlobal,
  ]);
 useEffect(() => {
    if (sellerAuth.verifiedMobile) {
      setMobileVerifiedGlobal(true);
      // Set mobile in formik if it's empty
      if (!formik.values.mobile) {
        formik.setFieldValue("mobile", sellerAuth.verifiedMobile);
        formik.setFieldValue("pickupAddress.mobile", sellerAuth.verifiedMobile);
        formik.setFieldValue("businessDetails.businessMobile", sellerAuth.verifiedMobile);
      }
    }
  }, [sellerAuth.verifiedMobile, formik]);
  // Auto-advance logic
  useEffect(() => {
    const currentStep = activeStep;
    const isStepCompleted = getStepValidation(currentStep, stepValidations);
    const hasStepAutoAdvanced = autoAdvancedSteps.includes(currentStep);
    
    if (isStepCompleted && 
        currentStep < steps.length - 1 && 
        !hasStepAutoAdvanced) {
      
      const timer = setTimeout(() => {
        setAutoAdvancedSteps(prev => [...prev, currentStep]);
        setActiveStep(prev => prev + 1);
      }, 800);
      
      return () => clearTimeout(timer);
    }
  }, [stepValidations, activeStep, autoAdvancedSteps]);

  const handleNext = () => {
    if (activeStep < steps.length - 1) {
      if (!autoAdvancedSteps.includes(activeStep)) {
        setAutoAdvancedSteps(prev => [...prev, activeStep]);
      }
      setActiveStep(prev => prev + 1);
    }
  };

  const handleBack = () => {
    if (activeStep > 0) {
      setActiveStep(prev => prev - 1);
    }
  };

  const handleStepClick = (stepIndex: number) => {
    if (stepIndex <= Math.max(...completedSteps) + 1) {
      setActiveStep(stepIndex);
      if (!autoAdvancedSteps.includes(stepIndex)) {
        setAutoAdvancedSteps(prev => [...prev, stepIndex]);
      }
    }
  };

  const handleMobileVerificationComplete = () => {
    setMobileVerifiedGlobal(true);
  };

  const handleResetMobileVerification = () => {
    setMobileVerifiedGlobal(false);
    formik.setFieldValue("mobile", "");
    formik.setFieldValue("pickupAddress.mobile", "");
    formik.setFieldValue("businessDetails.businessMobile", "");
    formik.setFieldValue("otp", "");
    setAutoAdvancedSteps(prev => prev.filter(step => step !== 0));
  };

  // Calculate overall progress
  const overallProgress = (completedSteps.length / steps.length) * 100;
  const isNextDisabled = sellerAuth.loading || !getStepValidation(activeStep, stepValidations);

  return (
    <Box sx={{ maxWidth: 900, margin: "0 auto", p: { xs: 1, sm: 2 } }}>
        <Box sx={{ mb: 4 }}>
                <Box display="flex" alignItems="center" mb={3}>
  <Avatar
    sx={{
      bgcolor: alpha(theme.palette.primary.main, 0.1),
      
      color: theme.palette.primary.main,
      width: 56,
      height: 56,
      borderRadius: 0,
      border: `1px solid ${alpha(theme.palette.primary.main, 0.3)}`,
      boxShadow: `0 2px 6px ${alpha(steps[activeStep].color, 0.18)}`,
      mr: 2,
    }}
  >
    <AppRegistrationOutlined
     />
  </Avatar>

  <Box
    display="flex"
    alignItems="center"
    justifyContent="space-between"
    flexGrow={1}     
  >
    <Typography variant="h6" fontWeight="bold" gutterBottom>
      Seller Registration Portal
      
    </Typography>
     

    <Chip
    
      label={`${completedSteps.length}/${steps.length} Steps Complete`}
      color="primary"
      variant="outlined"
      size="small"
      sx={{ borderRadius: 0, boxShadow: `0 2px 6px ${alpha(steps[activeStep].color, 0.18)}`,}}
    />
  </Box>
</Box>

        {/* Overall Progress Bar */}
        

        {/* Stepper */}

        <Box sx={{ position: "relative" }}>
          <Paper
                        elevation={0}
                        sx={{
                          p: 2,
                          mb: 3,
                          border: `1px solid ${alpha('#000', 0.1)}`,
                          borderRadius: 0,
                          bgcolor: alpha('#f5f5f5', 0.5),
                          boxShadow: `0 2px 6px ${alpha(steps[activeStep].color, 0.18)}`,
                        }}
                      >
          <Stepper 
            activeStep={activeStep} 
            alternativeLabel
            sx={{
              "& .MuiStepConnector-root": {
                top: 24,
                left: "calc(-50% + 20px)",
                right: "calc(50% + 20px)",
              },
              "& .MuiStepConnector-line": {
                borderColor: alpha("#e0e0e0", 0.5),
                borderWidth: 2,
              },
              "& .MuiStepConnector-active .MuiStepConnector-line": {
                borderColor: "primary.main",
              },
              "& .MuiStepConnector-completed .MuiStepConnector-line": {
                borderColor: "success.main",
              },
            }}
          >
            {steps.map((step, index) => (
              
              <Step 
                key={step.label} 
                completed={completedSteps.includes(index)}
                sx={{ 
                  cursor: index <= Math.max(...completedSteps) + 1 ? "pointer" : "default",
                  "&:hover": index <= Math.max(...completedSteps) + 1 ? {
                    "& .MuiStepLabel-root": {
                      transform: "translateY(-2px)",
                      transition: "transform 0.2s",
                    }
                  } : {}
                }}
                onClick={() => handleStepClick(index)}
              >
                <StepLabel
                  StepIconComponent={({ active, completed }) => (
                    <Avatar
                      sx={{
                        borderRadius: 0,
                        boxShadow: `0 2px 6px ${alpha(steps[activeStep].color, 0.18)}`,
                        width: 48,
                        height: 48,
                        bgcolor: active ? alpha(step.color, 1) : 
                                completed ? alpha("#4caf50", 0.1) : 
                                alpha("#e0e0e0", 0.3),
                        color: active ? step.color : 
                              completed ? "#4caf50" : 
                              "text.secondary",
                        border: active ? `1px solid ${step.color}` : 
                                completed ? "1px solid #4caf50" : 
                                "1px solid transparent",
                        transition: "all 0.3s ease",
                        position: "relative",
                        overflow: "visible",
                      }}
                    >
                      {completed ? (
                        <CheckCircle sx={{ fontSize: 24, borderRadius: 1 }} />
                      ) : (
                        step.icon
                      )}
                      
                      {/* Step number badge */}
                      <Box
                        sx={{
                          position: "absolute",
                          top: -4,
                          right: -4,
                          width: 20,
                          height: 20,
                          borderRadius: "0",
                          boxShadow: `0 2px 6px ${alpha(steps[activeStep].color, 0.18)}`,
                          bgcolor: active ? alpha(step.color, 0.1) : 
                                  completed ? "#4caf50" : 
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
                  )}
                >
                  <Box sx={{ textAlign: "center", mt: 1 }}>
                    <Typography 
                      variant="caption" 
                      fontWeight={activeStep === index ? 700 : 500}
                      color={activeStep === index ? step.color : "text.primary"}
                      sx={{ lineHeight: 1.2 }}
                    >
                      {step.label}
                    </Typography>
                    
                    <Box sx={{ mt: 0.5, minHeight: '20px' }}>
                      {completedSteps.includes(index) ? (
                        <Chip
                          icon={<CheckCircle fontSize="small" />}
                          label="Completed"
                          size="small"
                          color="success"
                          sx={{ 
                            borderRadius: 0,
                            boxShadow: `0 2px 6px ${alpha(steps[activeStep].color, 0.18)}`,
                            fontSize: "0.65rem",
                            height: 20,
                            "& .MuiChip-icon": { fontSize: 14 }
                          }}
                        />
                      ) : index === activeStep ? (
                        <Chip
                          label="In Progress"
                          size="small"
                          color="primary"
                          variant="outlined"
                          sx={{ 
                            borderRadius: 0,
                            boxShadow: `0 2px 6px ${alpha(steps[activeStep].color, 0.18)}`,
                            fontSize: "0.65rem",
                            height: 20,
                          }}
                        />
                      ) : (
                        <Box sx={{ height: 20 }} />
                      )}
                    </Box>
                  </Box>
                </StepLabel>
              </Step>
              
            ))}
          </Stepper>
          <Box sx={{ mt :2}}>
          <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.5 }}>
            <Typography variant="caption" color="text.secondary">
              Overall Progress
            </Typography>
            <Typography variant="caption" fontWeight="medium">
              {Math.round(overallProgress)}%
            </Typography>
          </Box>
          <LinearProgress
            variant="determinate"
            value={overallProgress}
            sx={{
              height: 6,
              borderRadius: 3,
              bgcolor: alpha("#e0e0e0", 0.3),
              "& .MuiLinearProgress-bar": {
                borderRadius: 3,
                background: "linear-gradient(90deg, #1976d2, #2e7d32, #ed6c02, #9c27b0, #0288d1)",
              },
            }}
          />
        </Box>
          </Paper>
        </Box>
      </Box>
      
      <form onSubmit={formik.handleSubmit}>
        {/* Form Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeStep}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            <Paper
              elevation={0}
              sx={{
                p: { xs: 2, sm: 3 },
                border: "1px solid",
                borderColor: "divider",
                borderRadius: 0,
                bgcolor: "background.paper",
                mb: 2,
                boxShadow: `0 2px 6px ${alpha(steps[activeStep].color, 0.18)}`
              }}
            >
              {/* Simple Header */}
              <Box sx={{ textAlign: "center", mb: 4 }}>
                <Avatar
                  sx={{
                    boxShadow: `0 2px 6px ${alpha(steps[activeStep].color, 0.18)}`,
                    width: 60,
                    height: 60,
                    borderRadius: 0,
                    bgcolor: completedSteps.includes(activeStep) ? "success.light" : alpha(steps[activeStep].color, 1),
                    color: completedSteps.includes(activeStep) ? "success.main" : "white",
                    mb: 2,
                    margin: "0 auto",
                  }}
                >
                  {completedSteps.includes(activeStep) ? 
                    <CheckCircle sx={{ fontSize: 30, color: "white" }} /> : 
                    steps[activeStep].icon
                  }
                </Avatar>
                <Typography variant="h6" fontWeight="bold" gutterBottom>
                  {steps[activeStep].label}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {completedSteps.includes(activeStep) 
                    ? `Your ${steps[activeStep].label.toLowerCase()} has been successfully verified` 
                    : steps[activeStep].description}
                </Typography>
              </Box>

              {/* Form content */}
              <Box>
                {activeStep === 0 && (
                  <BecomeSellerFormStep1
                    formik={formik}
                    mobileVerifiedGlobal={mobileVerifiedGlobal}
                    onMobileVerificationComplete={handleMobileVerificationComplete}
                    onResetMobileVerification={handleResetMobileVerification}
                  />
                )}
                {activeStep === 1 && (
                  <BecomeSellerFormStep2
                    formik={formik}
                    setDocumentVerifiedGlobal={setDocumentVerifiedGlobal}
                  />
                )}
                {activeStep === 2 && (
                  <BecomeSellerFormStep3
                    formik={formik}
                    setTaxVerifiedGlobal={setAddressVerifiedGlobal}
                  />
                )}
                {activeStep === 3 && (
                  <BecomeSellerFormStep4
                    formik={formik}
                    setBankVerifiedGlobal={setBankVerifiedGlobal}
                  />
                )}
                {activeStep === 4 && (
                  <BecomeSellerFormStep5 
                    formik={formik} 
                    setEmailVerifiedGlobal={setEmailVerifiedGlobal}
                  />
                )}
              </Box>
            </Paper>
          </motion.div>
        </AnimatePresence>

        {/* Navigation Buttons */}
        <Box sx={{ 
          display: "flex", 
          justifyContent: "space-between", 
          alignItems: "center", 
          mb: 2 
        }}>
<Button
  onClick={handleBack}
  disabled={activeStep === 0 || sellerAuth.loading}
  variant="contained"
  startIcon={<NavigateBefore />}
  sx={{
    borderRadius: 0,
    px: 3,
    py: 1,
    minWidth: 150,
    textTransform: "none",
    fontWeight: 600,
    fontSize: "0.95rem",
    bgcolor: "grey.100",
    color: "text.primary",
    border: "1px solid",
    borderColor: "grey.300",
    "&:hover": {
      bgcolor: "grey.200",
      borderColor: "grey.400",
      transform: "translateY(-1px)",
      boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
    },
    "&.Mui-disabled": {
      bgcolor: "grey.50",
      color: "grey.400",
      borderColor: "grey.200",
      transform: "none",
      boxShadow: "none",
    },
    transition: "all 0.2s ease-in-out",
    boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
  }}
>
  Back
</Button>

<Button
  type={activeStep === steps.length - 1 ? "submit" : "button"}
  onClick={(e) => {
    if (activeStep === steps.length - 1) {
      if (formik.isValid) {
        formik.handleSubmit();
      }
    } else {
      handleNext();
    }
  }}
  variant="contained"
  disabled={isNextDisabled}
  endIcon={activeStep !== steps.length - 1 ? <NavigateNext /> : null}
  sx={{
    borderRadius: 0,
    px: 3,
    py: 1,
    minWidth: 150,
    textTransform: "none",
    fontWeight: 600,
    fontSize: "0.95rem",
    bgcolor: isNextDisabled ? "grey.300" : "primary.main",
    color: "white",
    background: isNextDisabled 
      ? "linear-gradient(135deg, #e0e0e0 0%, #bdbdbd 100%)" 
      : "linear-gradient(135deg, #1976d2 0%, #0d47a1 100%)",
    "&:hover": {
      bgcolor: isNextDisabled ? "grey.300" : "primary.dark",
      background: isNextDisabled 
        ? "linear-gradient(135deg, #e0e0e0 0%, #bdbdbd 100%)" 
        : "linear-gradient(135deg, #1565c0 0%, #0a3d91 100%)",
      transform: "translateY(-1px)",
      boxShadow: "0 6px 20px rgba(25, 118, 210, 0.25)",
    },
    "&.Mui-disabled": {
      transform: "none",
      boxShadow: "none",
    },
    transition: "all 0.2s ease-in-out",
    boxShadow: "0 2px 8px rgba(25, 118, 210, 0.15)",
  }}
>
  {activeStep === steps.length - 1 ? (
    sellerAuth.loading ? (
      <CircularProgress size={24} color="inherit" />
    ) : (
      "Create Account"
    )
  ) : (
    "Next"
  )}
</Button>
        </Box>

        {/* Simple Step Progress Dots */}
        <Box sx={{ 
          display: "flex", 
          justifyContent: "center", 
          alignItems: "center"
        }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            {steps.map((_, index) => (
              <Box
                key={index}
                sx={{
                  width: activeStep === index ? 10 : 8,
                  height: activeStep === index ? 10 : 8,
                  borderRadius: "50%",
                  bgcolor: index === activeStep ? steps[index].color : 
                          completedSteps.includes(index) ? "#4caf50" : 
                          "grey.300",
                  transition: "all 0.3s ease",
                }}
              />
            ))}
          </Box>
          <Typography variant="caption" color="text.secondary" sx={{ ml: 2 }}>
            Step {activeStep + 1} of {steps.length}
          </Typography>
        </Box>
      </form>
    </Box>
  );
};

export default SellerAccountForm;