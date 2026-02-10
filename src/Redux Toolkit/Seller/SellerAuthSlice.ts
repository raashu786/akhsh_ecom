import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { RootState } from "../Store";

interface SellerAuthState {
  token: string | null;
  role: string | null;
  isAuthenticated: boolean;
}

const initialState: SellerAuthState = {
  token: localStorage.getItem("jwt"),
  role: localStorage.getItem("role"),
  isAuthenticated: !!localStorage.getItem("jwt"),
};

const sellerAuthSlice = createSlice({
  name: "sellerLoginAuth",
  initialState,
  reducers: {
    sellerLoginSuccess: (
      state,
      action: PayloadAction<{ token: string; role: string }>
    ) => {
      state.token = action.payload.token;
      state.role = action.payload.role;
      state.isAuthenticated = true;

      localStorage.setItem("jwt", action.payload.token);
      localStorage.setItem("role", action.payload.role);
    },

    sellerLogout: (state) => {
      state.token = null;
      state.role = null;
      state.isAuthenticated = false;

      localStorage.removeItem("jwt");
      localStorage.removeItem("role");
    },
  },
});

export const { sellerLoginSuccess, sellerLogout } =
  sellerAuthSlice.actions;

export const selectSellerAuth = (state: RootState) =>
  state.sellerLoginAuth;

export default sellerAuthSlice.reducer;
