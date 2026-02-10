import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { api } from "../../Config/Api";
import { isRejectedWithValue } from "@reduxjs/toolkit";
export interface LocationItem {
  id: number;
  name: string;
  parentId?: number | null;
  latitude?: number;
  longitude?: number;
}

interface UserLocationState {
  countries: LocationItem[];
  states: LocationItem[];
  districts: LocationItem[];
  cities: LocationItem[];
  loading: boolean;
  error: string | null;
  requestSuccess: boolean;
}

const initialState: UserLocationState = {
  countries: [],
  states: [],
  districts: [],
  cities: [],
  loading: false,
  error: null,
  requestSuccess: false,
};

// ---------- THUNKS ----------
export const fetchCountries = createAsyncThunk(
  "userLocation/fetchCountries",
  async () => {
    const res = await api.get("/api/locations/user/level/1");
    return res.data;
  }
);

export const fetchStates = createAsyncThunk(
  "userLocation/fetchStates",
  async (countryId: number) => {
    const res = await api.get(`/api/locations/user/parent/${countryId}`);
    return res.data;
  }
);

export const fetchDistricts = createAsyncThunk(
  "userLocation/fetchDistricts",
  async (stateId: number) => {
    const res = await api.get(`/api/locations/user/parent/${stateId}`);
    return res.data;
  }
);

export const fetchCities = createAsyncThunk(
  "userLocation/fetchCities",
  async (districtId: number) => {
    const res = await api.get(`/api/locations/user/parent/${districtId}`);
    return res.data;
  }
);

export const requestNewLocation = createAsyncThunk(
  "userLocation/requestNewLocation",
  async (payload: {
    name: string;
    level: number;
    parentId: number;
    latitude: number;
    longitude: number;
  }) => {
    const res = await api.post("/api/user/location-request", payload);
    return res.data;
  }
);

// ---------- SLICE ----------
const userBusinessLocationSlice = createSlice({
  name: "userBusinessLocation",
  initialState,
  reducers: {
    resetRequestSuccess(state) {
      state.requestSuccess = false;
    },
    clearUserLocation(state) {
      state.states = [];
      state.districts = [];
      state.cities = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCountries.fulfilled, (state, action) => {
        state.countries = action.payload;
      })
      .addCase(fetchStates.fulfilled, (state, action) => {
        state.states = action.payload;
        state.districts = [];
        state.cities = [];
      })
      .addCase(fetchDistricts.fulfilled, (state, action) => {
        state.districts = action.payload;
        state.cities = [];
      })
      .addCase(fetchCities.fulfilled, (state, action) => {
        state.cities = action.payload;
      })
      .addCase(requestNewLocation.fulfilled, (state) => {
        state.requestSuccess = true;
      })
      .addMatcher(
        (action) => action.type.endsWith("/pending"),
        (state) => {
          state.loading = true;
          state.error = null;
        }
      )
      .addMatcher(
        (action) => action.type.endsWith("/fulfilled"),
        (state) => {
          state.loading = false;
        }
      )
      .addMatcher(
  isRejectedWithValue,
  (state, action) => {
    state.loading = false;
    state.error =
      (action.payload as any)?.message ||
      action.error?.message ||
      "Something went wrong";
  }
);
  },
});

export const {
  resetRequestSuccess,
  clearUserLocation,
} = userBusinessLocationSlice.actions;

export default userBusinessLocationSlice.reducer;
