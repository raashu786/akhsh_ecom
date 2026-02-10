import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { api } from "../../Config/Api";

export const fetchMenuTree = createAsyncThunk(
  "menu/fetchTree",
  async () => {
    const res = await api.get("/api/menu-categories/tree");
    return res.data;
  }
);

const menuSlice = createSlice({
  name: "menu",
  initialState: {
    tree: [],
    loading: false,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchMenuTree.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchMenuTree.fulfilled, (state, action) => {
        state.tree = action.payload;
        state.loading = false;
      });
  },
});

export default menuSlice.reducer;
