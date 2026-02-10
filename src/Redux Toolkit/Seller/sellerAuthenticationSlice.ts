// sellerAuthenticationSlice.ts - Updated
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { api } from '../../Config/Api';
import { Seller } from '../../types/sellerTypes';
import axios from 'axios';
import { AuthResponse } from '../../types/authTypes';

// Define interfaces based on your backend models
interface BusinessDetails {
  businessName: string;
  businessEmail: string;
  businessMobile: string;
  businessAddress: string;
  logo: string;
  banner: string;
  businessType: string;
  businessPan: string;
  gstin: string;
  ownerPan: string;
  ownerAadhaar: string;
}

interface BusinessLocation {
  countryId?: number;
  stateId?: number;
  districtId?: number;
  cityId?: number;
  latitude?: number | null;
  longitude?: number | null;
  serviceRadiusKm?: number;
  businessAddress: string;
  locality: string;
  pincode: string;
}


interface PickupAddress {
  name: string;
  mobile: string;
  email: string;
  address: string;
  locality: string;
  city: string;
  state: string;
  pinCode: string;
}

interface BankDetails {
  accountNumber: string;
  accountHolderName: string;
  ifscCode: string;
  // Add if your model has these
  // bankName?: string;
  // branchName?: string;
}

interface CreateSellerPayload {
  // Seller entity fields
  sellerName: string;
  mobile: string;
  email: string;
  password: string;
  signupMethod?: string;
  role?: string;
  isEmailVerified?: boolean;
  accountStatus?: string;
  mobileVerified?: boolean;
  
  // Embedded/Related entities
  businessDetails: BusinessDetails;
  businessLocation: BusinessLocation;
  pickupAddress: PickupAddress;
  bankDetails: BankDetails;
  
  // Additional fields
  businessDocumentType?: string;
}

interface SellerAuthState {
  otpSent: boolean;
  error: string | null;
  loading: boolean;
  jwt: string | null;
  sellerCreated: string | null;

  verifiedMobile?: string;
  verifiedEmail?: string;
  otpVerified: boolean;

  // ✅ STEP FLAGS
  mobileVerified: boolean;
  taxVerified: boolean;
  documentVerified: boolean;
  bankVerified: boolean;
  emailVerified: boolean;
}

const initialState: SellerAuthState = {
  otpSent: false,
  error: null,
  loading: false,
  jwt: null,
  sellerCreated: null,

  verifiedMobile: undefined,
  verifiedEmail: undefined,
  otpVerified: false,

  mobileVerified: false,
  taxVerified: false,
  documentVerified: false,
  bankVerified: false,
  emailVerified: false,
};

const API_URL = '/sellers';

// Send OTP (mobile or email)
export const sendLoginOtp = createAsyncThunk(
  'sellerAuth/sendLoginOtp',
  async (
    payload: { email?: string; mobile?: string },
    { rejectWithValue }
  ) => {
    try {
      const { data } = await api.post(
        `${API_URL}/login/send-otp`,
        {
          email: payload.email,
          mobile: payload.mobile
        }
      );

      return { ...payload, ...data };
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to send OTP'
      );
    }
  }
);




// Verify OTP
export const verifyLoginOtp = createAsyncThunk(
  'sellerAuth/verifyLoginOtp',
  async (
    data: {
      mobile?: string;
      email?: string;
      otp: string;
      navigate: (path: string) => void;
    },
    { rejectWithValue }
  ) => {
    try {

      const response = await api.post<AuthResponse>(
        `${API_URL}/verify-login-otp`,
        {
          email: data.email || null,
          mobile: data.mobile || null,
          otp: data.otp
        }
      );

      if (response.data.jwt) {

        localStorage.setItem('jwt', response.data.jwt);

        if (response.data.role) {
          localStorage.setItem('role', response.data.role);
        }

        if (response.data.role === 'ROLE_SELLER') {
          data.navigate('/seller');
        } else if (response.data.role === 'ROLE_ADMIN') {
          data.navigate('/admin');
        } else {
          data.navigate('/');
        }
      }

      return {
        jwt: response.data.jwt,
        role: response.data.role,
        verifiedMobile: data.mobile,
        verifiedEmail: data.email,
      };

    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to verify OTP'
      );
    }
  }
);


export const loginWithPassword = createAsyncThunk(
  'sellerAuth/loginWithPassword',
  async (
    data: {
      email: string;
      password: string;
      navigate: (path: string) => void;
    },
    { rejectWithValue }
  ) => {
    try {

      const response = await api.post<AuthResponse>(
        `${API_URL}/login/password`,
        {
          email: data.email,
          password: data.password
        }
      );

      if (response.data.jwt) {

        localStorage.setItem('jwt', response.data.jwt);

        if (response.data.role) {
          localStorage.setItem('role', response.data.role);
        }

        if (response.data.role === 'ROLE_SELLER') {
          data.navigate('/seller');
        } else if (response.data.role === 'ROLE_ADMIN') {
          data.navigate('/admin');
        } else {
          data.navigate('/');
        }
      }

      return {
        jwt: response.data.jwt,
        role: response.data.role
      };

    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Login failed'
      );
    }
  }
);

export const loginWithGoogle = createAsyncThunk(
  'sellerAuth/loginWithGoogle',
  async (
    data: {
      email: string;
      navigate: (path: string) => void;
    },
    { rejectWithValue }
  ) => {
    try {

      const response = await api.post<AuthResponse>(
        `${API_URL}/login/google`,
        {
          email: data.email
        }
      );

      if (response.data.jwt) {

        localStorage.setItem('jwt', response.data.jwt);

        if (response.data.role) {
          localStorage.setItem('role', response.data.role);
        }

        if (response.data.role === 'ROLE_SELLER') {
          data.navigate('/seller');
        } else if (response.data.role === 'ROLE_ADMIN') {
          data.navigate('/admin');
        } else {
          data.navigate('/');
        }
      }

      return {
        jwt: response.data.jwt,
        role: response.data.role
      };

    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Google login failed'
      );
    }
  }
);



// Create seller - Updated to match new payload structure
export const createSeller = createAsyncThunk<Seller, CreateSellerPayload>(
  'sellerAuth/createSeller',
  async (sellerData: CreateSellerPayload, { rejectWithValue }) => {
    try {
      const payload = {
        // Seller entity
        sellerName: sellerData.sellerName,
        mobile: sellerData.mobile,
        email: sellerData.email,
        password: sellerData.password,
        role: sellerData.role || 'SELLER',
        isEmailVerified: sellerData.isEmailVerified || false,
        accountStatus: sellerData.accountStatus || 'PENDING_VERIFICATION',
        mobileVerified: sellerData.mobileVerified || true,
        
        // Embedded entities
        businessDetails: sellerData.businessDetails,
        businessLocation: sellerData.businessLocation,
        pickupAddress: sellerData.pickupAddress,
        bankDetails: sellerData.bankDetails,
        
        // Additional fields if your backend needs them
        businessDocumentType: sellerData.businessDocumentType,
        signupMethod: sellerData.signupMethod,
      };
      
      const response = await api.post<Seller>(API_URL, payload);
      
      return response.data;
    } catch (error: any) {
      
      if (axios.isAxiosError(error) && error.response) {
        const errorMsg = error.response.data?.message || 
                        error.response.data?.error || 
                        'Failed to create seller';
        return rejectWithValue(errorMsg);
      }
      return rejectWithValue('Failed to create seller');
    }
  }
);

const sellerAuthSlice = createSlice({
  name: 'sellerAuth',
  initialState,
  reducers: {
    resetSellerAuthState: (state) => {
      Object.assign(state, initialState);
    },
    setVerifiedPhone: (state, action: PayloadAction<string>) => {
      state.verifiedMobile = action.payload;
      state.mobileVerified = true;
    },
    setVerifiedEmail: (state, action: PayloadAction<string>) => {
      state.verifiedEmail = action.payload;
      state.emailVerified = true;
    },
    clearVerification: (state) => {
      state.verifiedMobile = undefined;
      state.verifiedEmail = undefined;
      state.otpVerified = false;
      state.mobileVerified = false;
      state.emailVerified = false;
    },
    setMobileVerified: (state, action: PayloadAction<boolean>) => {
      state.mobileVerified = action.payload;
    },
    setDocumentVerified: (state, action: PayloadAction<boolean>) => {
      state.documentVerified = action.payload;
    },
    setTaxVerified: (state, action: PayloadAction<boolean>) => {
      state.taxVerified = action.payload;
    },
    setBankVerified: (state, action: PayloadAction<boolean>) => {
      state.bankVerified = action.payload;
    },
    setEmailVerified: (state, action: PayloadAction<boolean>) => {
      state.emailVerified = action.payload;
    },
    resetStepVerifications: (state) => {
      state.mobileVerified = false;
      state.documentVerified = false;
      state.taxVerified = false;
      state.bankVerified = false;
      state.emailVerified = false;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(sendLoginOtp.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(sendLoginOtp.fulfilled, (state, action) => {
        state.loading = false;
        state.otpSent = true;
        state.error = null;
        if (action.payload.mobile) {
          state.verifiedMobile = action.payload.mobile;
        }
      })
      .addCase(sendLoginOtp.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(verifyLoginOtp.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginWithPassword.pending, (state) => {
  state.loading = true;
  state.error = null;
})
.addCase(loginWithPassword.fulfilled, (state, action) => {
  state.loading = false;
  state.jwt = action.payload.jwt || null;
  state.error = null;
})
.addCase(loginWithPassword.rejected, (state, action) => {
  state.loading = false;
  state.error = action.payload as string;
})

.addCase(loginWithGoogle.pending, (state) => {
  state.loading = true;
  state.error = null;
})
.addCase(loginWithGoogle.fulfilled, (state, action) => {
  state.loading = false;
  state.jwt = action.payload.jwt || null;
  state.error = null;
})
.addCase(loginWithGoogle.rejected, (state, action) => {
  state.loading = false;
  state.error = action.payload as string;
})

      .addCase(verifyLoginOtp.fulfilled, (state, action: PayloadAction<{
       jwt?: string;
    role?: string;
    verifiedMobile?: string;
    verifiedEmail?: string;
      }>) => {
        state.loading = false;
        state.jwt = action.payload.jwt || null;
        state.verifiedMobile = action.payload.verifiedMobile;
        state.verifiedEmail = action.payload.verifiedEmail;
        state.mobileVerified = true;
        state.otpVerified = true;
        state.error = null;
      })
      .addCase(verifyLoginOtp.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
        state.otpVerified = false;
      })
      .addCase(createSeller.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.sellerCreated = null;
      })
      .addCase(createSeller.fulfilled, (state, action) => {
        state.loading = false;
        state.sellerCreated = "Seller account created successfully! Verification email sent.";
        state.error = null;
        
        // Update verification flags based on created seller
        if (action.payload.mobile) {
          state.verifiedMobile = action.payload.mobile;
          state.mobileVerified = true;
        }
        
        if (action.payload.email) {
          state.verifiedEmail = action.payload.email;
          state.emailVerified = true;
        }
        
        // If backend returns verification status, use it
        if (action.payload.mobileVerified !== undefined) {
          state.mobileVerified = action.payload.mobileVerified;
        }
        
        if (action.payload.isEmailVerified !== undefined) {
          state.emailVerified = action.payload.isEmailVerified;
        }
        
        console.log('✅ Seller creation successful in Redux');
      })
      .addCase(createSeller.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string || 'Failed to create seller';
        state.sellerCreated = null;
        console.error('❌ Seller creation failed in Redux:', action.payload);
      });
  }
});

export const { 
  resetSellerAuthState, 
  setVerifiedPhone, 
  setVerifiedEmail,
  clearVerification,
  setMobileVerified,
  setDocumentVerified,
  setTaxVerified,
  setBankVerified,
  setEmailVerified,
  resetStepVerifications
} = sellerAuthSlice.actions;

export default sellerAuthSlice.reducer;