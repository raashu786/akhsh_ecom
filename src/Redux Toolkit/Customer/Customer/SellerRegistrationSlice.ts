import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { api } from "../../../Config/Api";

/* -------------------- TYPES -------------------- */

export enum RegistrationStep {
  MOBILE = "MOBILE",
  MOBILE_VERIFIED = "MOBILE_VERIFIED",
  EMAIL_VERIFIED = "EMAIL_VERIFIED",
  BUSINESS_DETAILS = "BUSINESS_DETAILS",
  LOCATION_DETAILS = "LOCATION_DETAILS",
  BANK_DETAILS = "BANK_DETAILS",
  SUBMITTED = "SUBMITTED",
}

export interface SellerState {
  // Seller Info
  sellerId?: number;
  sellerName?: string;
  
  // Mobile Verification
  mobile?: string;
  mobileVerified: boolean;
  mobileVerifiedAt?: string;
  
  // OTP State
  otpSent: boolean;
  otpTimer: number;
  otpAttempts: number;
  otpLockedUntil?: string;
  
  // Email Verification
  email?: string;
  emailVerified: boolean;
  googleLogin: boolean;
  emailVerifiedAt?: string;
  
  // Business Details
  businessName?: string;
  businessType?: string;
  gstNumber?: string;
  
  // Location Details
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  country?: string;
  
  // Bank Details
  accountNumber?: string;
  ifscCode?: string;
  accountHolderName?: string;
  bankName?: string;
  
  // Registration Progress
  currentStep: RegistrationStep;
  completedSteps: RegistrationStep[];
  lastVisitedStep?: RegistrationStep;
  
  // UI State
  isLoading: boolean;
  saving: boolean;
  error?: string;
  success?: string;
  validationErrors?: Record<string, string>;
}

/* -------------------- INITIAL STATE -------------------- */

const initialState: SellerState = {
  mobileVerified: false,
  otpSent: false,
  otpTimer: 0,
  otpAttempts: 0,
  
  emailVerified: false,
  googleLogin: false,
  
  currentStep: RegistrationStep.MOBILE,
  completedSteps: [],
  
  isLoading: false,
  saving: false,
};

/* -------------------- HELPERS -------------------- */

const isMobileStillVerified = (verifiedAt?: string): boolean => {
  if (!verifiedAt) return false;
  try {
    const verifiedTime = new Date(verifiedAt).getTime();
    const twentyFourHours = 24 * 60 * 60 * 1000;
    return Date.now() - verifiedTime < twentyFourHours;
  } catch {
    return false;
  }
};

const isOtpLocked = (lockedUntil?: string): boolean => {
  if (!lockedUntil) return false;
  try {
    const lockTime = new Date(lockedUntil).getTime();
    return Date.now() < lockTime;
  } catch {
    return false;
  }
};

/* -------------------- ASYNC THUNKS -------------------- */

// STEP 1 — Send OTP
export const sendMobileOtp = createAsyncThunk(
  "seller/sendMobileOtp",
  async (mobile: string, { rejectWithValue }) => {
    try {
      await api.post("/api/seller/register/mobile/otp", null, {
        params: { mobile },
      });
      return { mobile, timestamp: new Date().toISOString() };
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to send OTP"
      );
    }
  }
);

// STEP 1 — Verify OTP
export const verifyMobileOtp = createAsyncThunk(
  "seller/verifyMobileOtp",
  async (
    { mobile, otp }: { mobile: string; otp: string },
    { rejectWithValue }
  ) => {
    try {
      const res = await api.post(
        "/api/seller/register/mobile/verify",
        null,
        { params: { mobile, otp } }
      );
      return res.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Invalid OTP. Please try again."
      );
    }
  }
);

// STEP 1 — Resend OTP
export const resendMobileOtp = createAsyncThunk(
  "seller/resendMobileOtp",
  async (mobile: string, { rejectWithValue }) => {
    try {
      await api.post("/api/seller/register/mobile/resend-otp", null, {
        params: { mobile },
      });
      return { mobile, timestamp: new Date().toISOString() };
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to resend OTP"
      );
    }
  }
);

// STEP 2 — Email + Password
export const saveEmailPassword = createAsyncThunk(
  "seller/saveEmailPassword",
  async (
    {
      sellerId,
      email,
      password,
    }: {
      sellerId: number;
      email: string;
      password: string;
    },
    { rejectWithValue }
  ) => {
    try {
      const res = await api.post(`/api/seller/register/${sellerId}/email`, {
        email,
        password,
      });
      return res.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to save email"
      );
    }
  }
);

// STEP 3 — Save Business Details
export const saveBusinessDetails = createAsyncThunk(
  "seller/saveBusinessDetails",
  async (
    {
      sellerId,
      businessName,
      businessType,
      gstNumber,
    }: {
      sellerId: number;
      businessName: string;
      businessType: string;
      gstNumber?: string;
    },
    { rejectWithValue }
  ) => {
    try {
      const res = await api.post(`/api/seller/register/${sellerId}/business`, {
        businessName,
        businessType,
        gstNumber,
      });
      return res.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to save business details"
      );
    }
  }
);

// STEP 4 — Save Location Details
export const saveLocationDetails = createAsyncThunk(
  "seller/saveLocationDetails",
  async (
    {
      sellerId,
      address,
      city,
      state,
      pincode,
      country,
    }: {
      sellerId: number;
      address: string;
      city: string;
      state: string;
      pincode: string;
      country: string;
    },
    { rejectWithValue }
  ) => {
    try {
      const res = await api.post(`/api/seller/register/${sellerId}/location`, {
        address,
        city,
        state,
        pincode,
        country,
      });
      return res.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to save location details"
      );
    }
  }
);

// STEP 5 — Save Bank Details
export const saveBankDetails = createAsyncThunk(
  "seller/saveBankDetails",
  async (
    {
      sellerId,
      accountNumber,
      ifscCode,
      accountHolderName,
      bankName,
    }: {
      sellerId: number;
      accountNumber: string;
      ifscCode: string;
      accountHolderName: string;
      bankName: string;
    },
    { rejectWithValue }
  ) => {
    try {
      const res = await api.post(`/api/seller/register/${sellerId}/bank`, {
        accountNumber,
        ifscCode,
        accountHolderName,
        bankName,
      });
      return res.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to save bank details"
      );
    }
  }
);

// STEP 6 — Submit Registration
export const submitSeller = createAsyncThunk(
  "seller/submit",
  async (sellerId: number, { rejectWithValue }) => {
    try {
      const res = await api.post(`/api/seller/register/${sellerId}/submit`);
      return res.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to submit registration"
      );
    }
  }
);

// Validate Registration Data
export const validateRegistrationData = createAsyncThunk(
  "seller/validateData",
  async (sellerId: number, { rejectWithValue }) => {
    try {
      const res = await api.get(`/api/seller/register/${sellerId}/validate`);
      return res.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Validation failed"
      );
    }
  }
);

/* -------------------- SLICE -------------------- */

const sellerRegistrationSlice = createSlice({
  name: "sellerRegistration",
  initialState,
  reducers: {
    // Restore state from localStorage
    restoreState(state, action: PayloadAction<SellerState>) {
      return { 
        ...state, 
        ...action.payload,
        // Reset loading states when restoring
        loading: false,
        saving: false,
        error: undefined,
        success: undefined,
      };
    },

    // Navigation actions
    goToStep(state, action: PayloadAction<RegistrationStep>) {
      // Only allow going to steps that have been completed or are next in sequence
      const currentIndex = Object.values(RegistrationStep).indexOf(state.currentStep);
      const targetIndex = Object.values(RegistrationStep).indexOf(action.payload);
      
      if (targetIndex <= currentIndex + 1 || 
          state.completedSteps.includes(action.payload)) {
        state.lastVisitedStep = state.currentStep;
        state.currentStep = action.payload;
        state.error = undefined;
      }
    },

    goToPreviousStep(state) {
      const currentIndex = Object.values(RegistrationStep).indexOf(state.currentStep);
      if (currentIndex > 0) {
        const previousStep = Object.values(RegistrationStep)[currentIndex - 1];
        state.lastVisitedStep = state.currentStep;
        state.currentStep = previousStep;
        state.error = undefined;
      }
    },

    goToNextStep(state) {
      const currentIndex = Object.values(RegistrationStep).indexOf(state.currentStep);
      if (currentIndex < Object.values(RegistrationStep).length - 1) {
        const nextStep = Object.values(RegistrationStep)[currentIndex + 1];
        state.lastVisitedStep = state.currentStep;
        state.currentStep = nextStep;
        
        // Mark current step as completed
        if (!state.completedSteps.includes(state.lastVisitedStep)) {
          state.completedSteps.push(state.lastVisitedStep);
        }
        state.error = undefined;
      }
    },

    // OTP Timer actions
    startOtpTimer(state) {
      state.otpTimer = 60;
    },

    tickOtpTimer(state) {
      if (state.otpTimer > 0) state.otpTimer--;
      
      // Reset OTP lock if time has passed
      if (state.otpLockedUntil && !isOtpLocked(state.otpLockedUntil)) {
        state.otpLockedUntil = undefined;
        state.otpAttempts = 0;
      }
    },

    // Google Login
    setGoogleLogin(state, action: PayloadAction<{ email: string }>) {
      state.email = action.payload.email;
      state.googleLogin = true;
      state.emailVerified = true;
      state.emailVerifiedAt = new Date().toISOString();
      state.currentStep = RegistrationStep.EMAIL_VERIFIED;
      
      // Mark previous steps as completed
      if (!state.completedSteps.includes(RegistrationStep.MOBILE)) {
        state.completedSteps.push(RegistrationStep.MOBILE);
      }
      if (!state.completedSteps.includes(RegistrationStep.MOBILE_VERIFIED)) {
        state.completedSteps.push(RegistrationStep.MOBILE_VERIFIED);
      }
    },

    // Verification checks
    checkMobileVerification(state) {
      if (isMobileStillVerified(state.mobileVerifiedAt)) {
        state.mobileVerified = true;
        state.currentStep = RegistrationStep.MOBILE_VERIFIED;
      }
    },

    // Update form data
    updateFormData(state, action: PayloadAction<Partial<SellerState>>) {
      return { ...state, ...action.payload, error: undefined };
    },

    // Clear errors
    clearError(state) {
      state.error = undefined;
      state.validationErrors = undefined;
    },

    // Clear success message
    clearSuccess(state) {
      state.success = undefined;
    },

    // Reset to initial state
    logoutSeller() {
      return initialState;
    },

    // Reset specific step
    resetStep(state, action: PayloadAction<RegistrationStep>) {
      const step = action.payload;
      switch (step) {
        case RegistrationStep.MOBILE:
          state.otpSent = false;
          state.otpTimer = 0;
          state.mobileVerified = false;
          state.mobileVerifiedAt = undefined;
          break;
        case RegistrationStep.EMAIL_VERIFIED:
          state.emailVerified = false;
          state.emailVerifiedAt = undefined;
          break;
        // Add more cases as needed
      }
      
      // Remove from completed steps
      state.completedSteps = state.completedSteps.filter(s => s !== step);
    },
  },

  extraReducers: (builder) => {
    builder
      /* SEND OTP */
      .addCase(sendMobileOtp.pending, (state) => {
        state.isLoading = true;
        state.error = undefined;
      })
      .addCase(sendMobileOtp.fulfilled, (state, action) => {
        state.isLoading = false;
        state.otpSent = true;
        state.mobile = action.payload.mobile;
        state.otpTimer = 60;
        state.success = "OTP sent successfully to " + action.payload.mobile;
      })
      .addCase(sendMobileOtp.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
        state.otpSent = false;
      })

      /* VERIFY OTP */
      .addCase(verifyMobileOtp.pending, (state) => {
        state.isLoading = true;
        state.error = undefined;
      })
      .addCase(verifyMobileOtp.fulfilled, (state, action) => {
        state.isLoading = false;
        state.sellerId = action.payload.id;
        state.mobileVerified = true;
        state.mobileVerifiedAt = action.payload.mobileVerifiedAt || new Date().toISOString();
        state.currentStep = RegistrationStep.MOBILE_VERIFIED;
        state.otpSent = false;
        state.otpAttempts = 0;
        state.success = "Mobile number verified successfully!";
        
        // Mark step as completed
        if (!state.completedSteps.includes(RegistrationStep.MOBILE)) {
          state.completedSteps.push(RegistrationStep.MOBILE);
        }
      })
      .addCase(verifyMobileOtp.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
        state.otpAttempts += 1;
        
        // Lock OTP after 3 failed attempts for 15 minutes
        if (state.otpAttempts >= 3) {
          const lockTime = new Date();
          lockTime.setMinutes(lockTime.getMinutes() + 15);
          state.otpLockedUntil = lockTime.toISOString();
          state.error = "Too many failed attempts. Please try again after 15 minutes.";
        }
      })

      /* RESEND OTP */
      .addCase(resendMobileOtp.fulfilled, (state) => {
        state.otpTimer = 60;
        state.otpSent = true;
        state.success = "New OTP sent successfully";
      })
      .addCase(resendMobileOtp.rejected, (state, action) => {
        state.error = action.payload as string;
      })

      /* EMAIL STEP */
      .addCase(saveEmailPassword.pending, (state) => {
        state.saving = true;
        state.error = undefined;
      })
      .addCase(saveEmailPassword.fulfilled, (state, action) => {
        state.saving = false;
        state.email = action.payload.email;
        state.emailVerified = true;
        state.emailVerifiedAt = new Date().toISOString();
        state.currentStep = RegistrationStep.EMAIL_VERIFIED;
        state.success = "Email saved successfully!";
        
        // Mark step as completed
        if (!state.completedSteps.includes(RegistrationStep.MOBILE_VERIFIED)) {
          state.completedSteps.push(RegistrationStep.MOBILE_VERIFIED);
        }
      })
      .addCase(saveEmailPassword.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload as string;
      })

      /* BUSINESS DETAILS */
      .addCase(saveBusinessDetails.pending, (state) => {
        state.saving = true;
        state.error = undefined;
      })
      .addCase(saveBusinessDetails.fulfilled, (state, action) => {
        state.saving = false;
        state.businessName = action.payload.businessName;
        state.businessType = action.payload.businessType;
        state.gstNumber = action.payload.gstNumber;
        state.currentStep = RegistrationStep.LOCATION_DETAILS;
        state.success = "Business details saved successfully!";
        
        if (!state.completedSteps.includes(RegistrationStep.EMAIL_VERIFIED)) {
          state.completedSteps.push(RegistrationStep.EMAIL_VERIFIED);
        }
      })

      /* LOCATION DETAILS */
      .addCase(saveLocationDetails.fulfilled, (state, action) => {
        state.address = action.payload.address;
        state.city = action.payload.city;
        state.state = action.payload.state;
        state.pincode = action.payload.pincode;
        state.country = action.payload.country;
        state.currentStep = RegistrationStep.BANK_DETAILS;
        state.success = "Location details saved successfully!";
        
        if (!state.completedSteps.includes(RegistrationStep.BUSINESS_DETAILS)) {
          state.completedSteps.push(RegistrationStep.BUSINESS_DETAILS);
        }
      })

      /* BANK DETAILS */
      .addCase(saveBankDetails.fulfilled, (state, action) => {
        state.accountNumber = action.payload.accountNumber;
        state.ifscCode = action.payload.ifscCode;
        state.accountHolderName = action.payload.accountHolderName;
        state.bankName = action.payload.bankName;
        state.currentStep = RegistrationStep.SUBMITTED;
        state.success = "Bank details saved successfully!";
        
        if (!state.completedSteps.includes(RegistrationStep.LOCATION_DETAILS)) {
          state.completedSteps.push(RegistrationStep.LOCATION_DETAILS);
        }
      })

      /* SUBMIT REGISTRATION */
      .addCase(submitSeller.pending, (state) => {
        state.saving = true;
        state.error = undefined;
      })
      .addCase(submitSeller.fulfilled, (state) => {
        state.saving = false;
        state.currentStep = RegistrationStep.SUBMITTED;
        state.success = "Registration submitted successfully! Your account will be activated shortly.";
        
        if (!state.completedSteps.includes(RegistrationStep.BANK_DETAILS)) {
          state.completedSteps.push(RegistrationStep.BANK_DETAILS);
        }
      })
      .addCase(submitSeller.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload as string;
      })

      /* VALIDATE DATA */
      .addCase(validateRegistrationData.fulfilled, (state, action) => {
        state.validationErrors = action.payload.errors;
        if (!action.payload.valid && action.payload.suggestedStep) {
          state.currentStep = action.payload.suggestedStep;
        }
      })

      /* GLOBAL ERROR HANDLER */
      .addMatcher(
        (action) => action.type.endsWith("/rejected"),
        (state, action: any) => {
          // Only set error if not already handled by specific reducer
          if (!state.error) {
            state.error = action.error?.message || "An unexpected error occurred";
          }
          state.isLoading = false;
          state.saving = false;
        }
      );
  },
});

/* -------------------- EXPORTS -------------------- */

export const {
  restoreState,
  goToStep,
  goToPreviousStep,
  goToNextStep,
  startOtpTimer,
  tickOtpTimer,
  setGoogleLogin,
  checkMobileVerification,
  updateFormData,
  clearError,
  clearSuccess,
  logoutSeller,
  resetStep,
} = sellerRegistrationSlice.actions;

export default sellerRegistrationSlice.reducer;

/* -------------------- UTILITY FUNCTIONS -------------------- */

// Helper to persist state to localStorage
export const persistSellerState = (state: SellerState) => {
  try {
    const serializedState = JSON.stringify(state);
    localStorage.setItem('sellerRegistrationState', serializedState);
  } catch (error) {
    console.error('Failed to persist seller state:', error);
  }
};

// Helper to load state from localStorage
export const loadSellerState = (): SellerState | undefined => {
  try {
    const serializedState = localStorage.getItem('sellerRegistrationState');
    if (serializedState === null) return undefined;
    const parsedState = JSON.parse(serializedState);
    
    // Validate that mobile is still verified
    if (parsedState.mobileVerifiedAt && !isMobileStillVerified(parsedState.mobileVerifiedAt)) {
      parsedState.mobileVerified = false;
      parsedState.currentStep = RegistrationStep.MOBILE;
    }
    
    return parsedState;
  } catch (error) {
    console.error('Failed to load seller state:', error);
    return undefined;
  }
};

// Helper to clear persisted state
export const clearPersistedSellerState = () => {
  try {
    localStorage.removeItem('sellerRegistrationState');
  } catch (error) {
    console.error('Failed to clear seller state:', error);
  }
};

// Helper to check if step is accessible
export const canAccessStep = (state: SellerState, targetStep: RegistrationStep): boolean => {
  const stepOrder = Object.values(RegistrationStep);
  const currentIndex = stepOrder.indexOf(state.currentStep);
  const targetIndex = stepOrder.indexOf(targetStep);
  
  // Can access current step, previous steps, or next step if current is completed
  if (targetIndex <= currentIndex) return true;
  if (targetIndex === currentIndex + 1 && state.completedSteps.includes(state.currentStep)) {
    return true;
  }
  
  return false;
};