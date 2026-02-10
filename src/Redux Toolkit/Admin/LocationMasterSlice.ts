// LocationMasterSlice.tsx - FIXED VERSION
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { api } from '../../Config/Api';

export interface Location {
  id: number;
  name: string;
  slug: string;
  level: number;
  parentId?: number | null;
  isActive: boolean;
  sortOrder: number;
  latitude?: number;
  longitude?: number;
}

export interface LocationInput {
  name: string;
  slug: string;
  level: number;
  parentId?: number | null;
  isActive: boolean;
  sortOrder: number;
  latitude?: number;
  longitude?: number;
}

const API_URL = '/api/locations';

// Helper function to handle API errors
const handleApiError = (error: any) => {
  return error.response?.data?.message || 'An error occurred';
};

// Helper to safely extract locations array from API response
const getLocationsArray = (data: any): Location[] => {
  // If data is already an array, return it
  if (Array.isArray(data)) {
    return data;
  }
  
  // If data is an object with a nested array property
  if (data && typeof data === 'object') {
    // Check common API response formats
    if (Array.isArray(data.data)) {
      return data.data;
    }
    if (Array.isArray(data.items)) {
      return data.items;
    }
    if (Array.isArray(data.results)) {
      return data.results;
    }
    if (Array.isArray(data.locations)) {
      return data.locations;
    }
    if (Array.isArray(data.content)) {
      return data.content;
    }
    
    // If it's a single location object, wrap it in array
    if (data.id !== undefined) {
      return [data];
    }
  }
  
  // If we can't find an array, return empty array
  console.warn('Unexpected API response format:', data);
  return [];
};

// Thunks
export const fetchAdminLocations = createAsyncThunk<Location[], { level?: number; parentId?: number }>(
  'location/fetchAdminLocations',
  async ({ level, parentId }, { rejectWithValue }) => {
    try {
      const endpoint = parentId 
        ? `${API_URL}/admin/parent/${parentId}`
        : `${API_URL}/admin/level/${level}`;
      const response = await api.get(endpoint);
      return getLocationsArray(response.data);
    } catch (error: any) {
      return rejectWithValue(handleApiError(error));
    }
  }
);

export const createLocation = createAsyncThunk<Location, LocationInput>(
  'location/createLocation',
  async (data, { rejectWithValue }) => {
    try {
      const response = await api.post(`${API_URL}/admin`, data);
      const locations = getLocationsArray(response.data);
      return locations[0] || response.data;
    } catch (error: any) {
      return rejectWithValue(handleApiError(error));
    }
  }
);

export const updateLocation = createAsyncThunk<Location, { id: number; data: Partial<LocationInput> }>(
  'location/updateLocation',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const response = await api.put(`${API_URL}/admin/${id}`, data);
      const locations = getLocationsArray(response.data);
      return locations[0] || response.data;
    } catch (error: any) {
      return rejectWithValue(handleApiError(error));
    }
  }
);

export const deleteLocation = createAsyncThunk<number, number>(
  'location/deleteLocation',
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`${API_URL}/admin/${id}`);
      return id;
    } catch (error: any) {
      return rejectWithValue(handleApiError(error));
    }
  }
);

export const activateDeactivateLocation = createAsyncThunk<
  Location,
  { id: number; isActive: boolean }
>(
  'location/activateDeactivateLocation',
  async ({ id, isActive }, { rejectWithValue }) => {
    try {
      const response = await api.patch(
        `${API_URL}/admin/${id}/status?active=${isActive}`
      );
      const locations = getLocationsArray(response.data);
      return locations[0] || response.data;
    } catch (error: any) {
      return rejectWithValue(handleApiError(error));
    }
  }
);

export const bulkCreateLocations = createAsyncThunk<Location[], LocationInput[]>(
  'location/bulkCreateLocations',
  async (data, { rejectWithValue }) => {
    try {
      const response = await api.post(`${API_URL}/admin/bulk`, data);
      return getLocationsArray(response.data);
    } catch (error: any) {
      return rejectWithValue(handleApiError(error));
    }
  }
);

export const bulkDeleteLocations = createAsyncThunk<number[], number[]>(
  'location/bulkDeleteLocations',
  async (ids, { rejectWithValue }) => {
    try {
      await api.delete(`${API_URL}/admin/bulk`, { data: ids });
      return ids;
    } catch (error: any) {
      return rejectWithValue(handleApiError(error));
    }
  }
);

export const bulkActivateDeactivateLocations = createAsyncThunk(
  "locations/bulkActivateDeactivate",
  async (
    { ids, active }: { ids: number[]; active: boolean },
    { rejectWithValue }
  ) => {
    try {
      const response = await api.patch(
        `${API_URL}/admin/status/bulk?active=${active}`,
        ids
      );
      const locations = getLocationsArray(response.data);
      return { ids, active, updatedLocations: locations };
    } catch (err: any) {
      return rejectWithValue(err.response?.data);
    }
  }
);

export const reorderLocations = createAsyncThunk<
  number[],        // return type
  number[]         // input ids
>(
  'location/reorderLocations',
  async (ids, { rejectWithValue }) => {
    try {
      await api.patch(`${API_URL}/admin/reorder`, ids);
      return ids; // return ordered ids
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to reorder locations'
      );
    }
  }
);

// ADD THIS NEW THUNK FOR FETCHING ALL LOCATIONS
export const fetchAllAdminLocations = createAsyncThunk<Location[]>(
  'location/fetchAllAdminLocations',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get(`${API_URL}/admin/all`);
      return getLocationsArray(response.data);
    } catch (error: any) {
      return rejectWithValue(handleApiError(error));
    }
  }
);
export const changeLocationParent = createAsyncThunk<
  Location,
  { id: number; parentId: number | null }
>(
  'location/changeLocationParent',
  async ({ id, parentId }, { rejectWithValue }) => {
    try {
      const response = await api.patch(
        `${API_URL}/admin/${id}/parent${parentId !== null ? `?parentId=${parentId}` : ''}`
      );
      const locations = getLocationsArray(response.data);
      return locations[0] || response.data;
    } catch (error: any) {
      return rejectWithValue(handleApiError(error));
    }
  }
);


// Slice
interface LocationState {
  locations: Location[];
  loading: boolean;
  error: string | null;
}

const initialState: LocationState = {
  locations: [],
  loading: false,
  error: null,
};

const locationSlice = createSlice({
  name: 'location',
  initialState,
  reducers: {
    setLocations: (state, action: { payload: Location[] }) => {
      state.locations = action.payload;
    },
    updateLocationInState: (state, action: { payload: Partial<Location> & { id: number } }) => {
      const index = state.locations.findIndex(l => l.id === action.payload.id);
      if (index !== -1) {
        state.locations[index] = { ...state.locations[index], ...action.payload };
      }
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Pending states
    const pendingHandler = (state: LocationState) => {
      state.loading = true;
      state.error = null;
    };

    builder.addCase(fetchAdminLocations.pending, pendingHandler);
    builder.addCase(fetchAllAdminLocations.pending, pendingHandler);
    builder.addCase(createLocation.pending, pendingHandler);
    builder.addCase(updateLocation.pending, pendingHandler);
    builder.addCase(deleteLocation.pending, pendingHandler);
    builder.addCase(activateDeactivateLocation.pending, pendingHandler);
    builder.addCase(bulkCreateLocations.pending, pendingHandler);
    builder.addCase(bulkDeleteLocations.pending, pendingHandler);
    builder.addCase(bulkActivateDeactivateLocations.pending, pendingHandler);
    builder.addCase(reorderLocations.pending, pendingHandler);

    // Fulfilled states
    builder.addCase(fetchAdminLocations.fulfilled, (state, action) => {
      state.loading = false;
      // FIX: Only sort if it's an array
      if (Array.isArray(action.payload)) {
        state.locations = action.payload.sort((a, b) => a.sortOrder - b.sortOrder);
      } else {
        console.error('fetchAdminLocations: payload is not an array', action.payload);
        state.locations = [];
      }
    });

    

    builder.addCase(fetchAllAdminLocations.fulfilled, (state, action) => {
      state.loading = false;
      if (Array.isArray(action.payload)) {
        state.locations = action.payload.sort((a, b) => a.sortOrder - b.sortOrder);
      } else {
        console.error('fetchAllAdminLocations: payload is not an array', action.payload);
        state.locations = [];
      }
    });

    builder.addCase(createLocation.fulfilled, (state, action) => {
      state.loading = false;
      state.locations.push(action.payload);
      state.locations.sort((a, b) => a.sortOrder - b.sortOrder);
    });

    builder.addCase(updateLocation.fulfilled, (state, action) => {
      state.loading = false;
      const index = state.locations.findIndex(l => l.id === action.payload.id);
      if (index !== -1) {
        state.locations[index] = action.payload;
        state.locations.sort((a, b) => a.sortOrder - b.sortOrder);
      }
    });

    builder.addCase(deleteLocation.fulfilled, (state, action) => {
      state.loading = false;
      const deletedId = action.payload;
      state.locations = state.locations.filter(l => l.id !== deletedId);
      // Update sortOrder for remaining items
      state.locations.forEach((location, index) => {
        location.sortOrder = index;
      });
    });

    builder.addCase(activateDeactivateLocation.fulfilled, (state, action) => {
      state.loading = false;
      const index = state.locations.findIndex(l => l.id === action.payload.id);
      if (index !== -1) {
        state.locations[index] = action.payload;
      }
    });

    builder.addCase(bulkCreateLocations.fulfilled, (state, action) => {
      state.loading = false;
      if (Array.isArray(action.payload)) {
        state.locations.push(...action.payload);
        state.locations.sort((a, b) => a.sortOrder - b.sortOrder);
      }
    });

    builder.addCase(bulkDeleteLocations.fulfilled, (state, action) => {
      state.loading = false;
      const deletedIds = action.payload;
      state.locations = state.locations.filter(l => !deletedIds.includes(l.id));
      // Update sortOrder for remaining items
      state.locations.forEach((location, index) => {
        location.sortOrder = index;
      });
    });

    builder.addCase(
      bulkActivateDeactivateLocations.fulfilled,
      (state, action) => {
        state.loading = false;
        const { ids, active, updatedLocations } = action.payload;
        
        // Update locations with new active status
        state.locations = state.locations.map(loc =>
          ids.includes(loc.id)
            ? { ...loc, isActive: active }
            : loc
        );
        
        // If we have updated locations from API, merge them
        if (updatedLocations && Array.isArray(updatedLocations)) {
          updatedLocations.forEach(updatedLoc => {
            const index = state.locations.findIndex(l => l.id === updatedLoc.id);
            if (index !== -1) {
              state.locations[index] = updatedLoc;
            }
          });
        }
      }
    );

    builder.addCase(reorderLocations.fulfilled, (state, action) => {
      state.loading = false;
      const orderedIds = action.payload;
      
      // Create a map of id to sort order
      const sortOrderMap = new Map();
      orderedIds.forEach((id, index) => {
        sortOrderMap.set(id, index);
      });
      
      // Update sortOrder for each location
      state.locations.forEach(location => {
        if (sortOrderMap.has(location.id)) {
          location.sortOrder = sortOrderMap.get(location.id);
        }
      });
      
      // Sort the array
      state.locations.sort((a, b) => a.sortOrder - b.sortOrder);
    });

    // Rejected states
    const rejectedHandler = (state: LocationState, action: any) => {
      state.loading = false;
      state.error = action.payload as string;
    };

    builder.addCase(fetchAdminLocations.rejected, rejectedHandler);
    builder.addCase(fetchAllAdminLocations.rejected, rejectedHandler);
    builder.addCase(createLocation.rejected, rejectedHandler);
    builder.addCase(updateLocation.rejected, rejectedHandler);
    builder.addCase(deleteLocation.rejected, rejectedHandler);
    builder.addCase(activateDeactivateLocation.rejected, rejectedHandler);
    builder.addCase(bulkCreateLocations.rejected, rejectedHandler);
    builder.addCase(bulkDeleteLocations.rejected, rejectedHandler);
    builder.addCase(bulkActivateDeactivateLocations.rejected, rejectedHandler);
    builder.addCase(reorderLocations.rejected, rejectedHandler);
    // Add this to your extraReducers builder:
builder.addCase(changeLocationParent.rejected, rejectedHandler);
  },
});

export const { 
  setLocations, 
  updateLocationInState,
  clearError 
} = locationSlice.actions;

export default locationSlice.reducer;