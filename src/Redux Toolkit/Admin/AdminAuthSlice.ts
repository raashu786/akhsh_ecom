import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { RootState } from "../Store";

interface AdminAuthState {
  token: string | null;
  role: string | null;
  isAuthenticated: boolean;
}

const initialState: AdminAuthState = {
  token: localStorage.getItem("jwt"),
  role: localStorage.getItem("role"),
  isAuthenticated: !!localStorage.getItem("jwt"),
};

const adminAuthSlice = createSlice({
  name: "adminAuth",
  initialState,
  reducers: {
    adminLoginSuccess: (
      state,
      action: PayloadAction<{ token: string; role: string }>
    ) => {
      state.token = action.payload.token;
      state.role = action.payload.role;
      state.isAuthenticated = true;

      localStorage.setItem("jwt", action.payload.token);
      localStorage.setItem("role", action.payload.role);
    },

    adminLogout: (state) => {
      state.token = null;
      state.role = null;
      state.isAuthenticated = false;

      localStorage.removeItem("jwt");
      localStorage.removeItem("role");
    },
  },
});

export const { adminLoginSuccess, adminLogout } =
  adminAuthSlice.actions;

export const selectAdminAuth = (state: RootState) =>
  state.adminAuth;

export default adminAuthSlice.reducer;
