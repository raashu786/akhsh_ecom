// SellerRegistrationStepper.tsx
import { Box, Step, StepLabel, Stepper, Paper, Alert, Typography } from "@mui/material";
import { useAppSelector } from "../Redux Toolkit/Store";
import Step1MobileOtp from "./steps/Step1MobileOtp";
import Step2Email from "./steps/Step2Email";
import Step3BusinessDetails from "./steps/Step3BusinessDetails";
import Step4Location from "./steps/Step4Location";
import Step5BankDetails from "./steps/Step5BankDetails";
import Step6Success from "./steps/Step6Success";

const steps = [
  "Mobile Verification",
  "Email",
  "Business",
  "Location",
  "Bank",
  "Complete",
];

export default function SellerRegistrationStepper() {
  const { currentStep, mobile } = useAppSelector((s) => s.sellerRegistration);

  const stepIndex = {
    MOBILE: 0,
    MOBILE_VERIFIED: 1,
    EMAIL_VERIFIED: 2,
    BUSINESS_DETAILS: 3,
    LOCATION_DETAILS: 4,
    BANK_DETAILS: 5,
    SUBMITTED: 6,
  }[currentStep];

  // Determine which steps are completed
  const isMobileVerified = stepIndex > 0;

  return (
    <Box sx={{ maxWidth: 800, mx: "auto", mt: 2, p: { xs: 2, md: 4 } }}>
      {/* Header */}
      <Typography 
        variant="h4" 
        component="h1" 
        gutterBottom 
        sx={{ 
          fontWeight: 600,
          color: 'primary.main',
          textAlign: 'center',
          mb: 4
        }}
      >
        Seller Registration
      </Typography>

      <Paper 
        elevation={0} 
        sx={{ 
          p: 3, 
          borderRadius: 3,
          border: '1px solid',
          borderColor: 'divider',
          mb: 4,
          backgroundColor: 'background.paper'
        }}
      >
        {/* Progress Indicator */}
        <Box sx={{ mb: 3 }}>
          <Typography variant="subtitle2" color="text.secondary" gutterBottom>
            Progress: {stepIndex + 1} of {steps.length}
          </Typography>
          <Box sx={{ width: '100%', height: 6, bgcolor: 'grey.200', borderRadius: 3, overflow: 'hidden' }}>
            <Box 
              sx={{ 
                width: `${((stepIndex + 1) / steps.length) * 100}%`, 
                height: '100%', 
                bgcolor: 'primary.main',
                transition: 'width 0.3s ease-in-out'
              }} 
            />
          </Box>
        </Box>

        {/* Enhanced Stepper */}
        <Stepper 
          activeStep={stepIndex} 
          alternativeLabel
          sx={{ 
            mb: 4,
            '& .MuiStepLabel-root .Mui-completed': {
              color: 'success.main',
            },
            '& .MuiStepLabel-root .Mui-active': {
              color: 'primary.main',
              fontWeight: 600,
            },
          }}
        >
          {steps.map((label, index) => (
            <Step key={label}>
              <StepLabel 
                StepIconProps={{
                  sx: {
                    width: 36,
                    height: 36,
                    '&.Mui-completed': {
                      bgcolor: 'success.light',
                      color: 'success.contrastText',
                    },
                    '&.Mui-active': {
                      bgcolor: 'primary.main',
                      color: 'primary.contrastText',
                      boxShadow: '0 0 0 8px rgba(25, 118, 210, 0.16)',
                    },
                  }
                }}
              >
                <Typography variant="body2" fontWeight={stepIndex === index ? 600 : 400}>
                  {label}
                </Typography>
              </StepLabel>
            </Step>
          ))}
        </Stepper>

        {/* Current Step Content */}
        <Box 
          sx={{ 
            p: 3, 
            borderRadius: 2,
            border: '1px solid',
            borderColor: 'divider',
            backgroundColor: 'grey.50'
          }}
        >
          {/* Show mobile verification status when going back */}
          {isMobileVerified && stepIndex === 0 && (
            <Alert 
              severity="success" 
              sx={{ mb: 3 }}
              action={
                <Typography 
                  variant="body2" 
                  sx={{ 
                    color: 'success.dark',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                  onClick={() => window.location.reload()}
                >
                  Continue →
                </Typography>
              }
            >
              <Typography variant="body2">
                <strong>Mobile {mobile}</strong> is already verified. 
                You can proceed to the next step.
              </Typography>
            </Alert>
          )}

          <Box mt={2}>
            {currentStep === "MOBILE" && <Step1MobileOtp />}
            {currentStep === "MOBILE_VERIFIED" && <Step2Email />}
            {currentStep === "EMAIL_VERIFIED" && <Step3BusinessDetails />}
            {currentStep === "BUSINESS_DETAILS" && <Step4Location />}
            {currentStep === "LOCATION_DETAILS" && <Step5BankDetails />}
            {currentStep === "SUBMITTED" && <Step6Success />}
          </Box>
        </Box>
      </Paper>

      {/* Help Text */}
      <Typography 
        variant="caption" 
        color="text.secondary" 
        sx={{ 
          display: 'block', 
          textAlign: 'center',
          mt: 2
        }}
      >
        Need help? Contact support at support@example.com
      </Typography>
    </Box>
  );
}