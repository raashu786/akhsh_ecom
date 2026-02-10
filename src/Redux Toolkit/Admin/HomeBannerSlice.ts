// HomeBannerSlice.ts - FIXED TYPE ERRORS

import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { api } from "../../Config/Api";

/* ===================== TYPES ===================== */

export interface HomeBanner {
  id: number;
  categoryId: string;
  categoryName: string;
  position: number;
  active: boolean;
  section: string; // "GRID", "SLIDER", "FEATURED"
  images: number[]; // image IDs
}

export interface HomeBannerInput {
  categoryId: string;
  categoryName: string;
  position?: number;
  section?: string;
  active?: boolean; // ADDED: Include active in input type
}

export interface HomeBannerWithImages extends HomeBanner {
  imageUrls?: string[];
  imageFiles?: File[];
}

export interface GridPositionStatus {
  [key: number]: boolean;
}

/* ===================== API ===================== */

const API_URL = "/api/home-banners";

/* ===================== HELPERS ===================== */

const handleApiError = (error: any) => {
  return error.response?.data?.message || error.message || "An error occurred";
};

const getArray = (data: any): HomeBanner[] => {
  if (Array.isArray(data)) {
    return data.map(d => ({
      ...d,
      images: d.images ?? d.imageIds ?? [],
      section: d.section || "GRID",
    }));
  }

  if (data && typeof data === "object") {
    if (Array.isArray(data.data)) return getArray(data.data);
    if (Array.isArray(data.items)) return getArray(data.items);
    if (Array.isArray(data.content)) return getArray(data.content);
    if (Array.isArray(data.homeBanners)) return getArray(data.homeBanners);

    if (data.id !== undefined) {
      return [
        {
          id: data.id,
          categoryId: data.categoryId || "",
          categoryName: data.categoryName || "",
          position: data.position || 0,
          active: data.active ?? true,
          section: data.section || "GRID",
          images: data.images ?? data.imageIds ?? [],
        },
      ];
    }
  }

  console.warn("Unexpected API response format:", data);
  return [];
};

/* ===================== THUNKS ===================== */

/* ---- FETCH IMAGE ---- */
export const fetchHomeBannerImage = createAsyncThunk<
  { id: number; imageUrl: string },
  number
>("homeBanner/fetchImage", async (id, { rejectWithValue }) => {
  try {
    const res = await api.get(`${API_URL}/image/${id}`, {
      responseType: "blob",
    });

    const imageUrl = URL.createObjectURL(res.data);
    return { id, imageUrl };
  } catch (err: any) {
    return rejectWithValue(handleApiError(err));
  }
});

/* ---- FETCH ALL BANNERS ---- */
export const fetchAdminHomeBanners = createAsyncThunk<HomeBanner[]>(
  "homeBanner/fetchAdmin",
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get(`${API_URL}/admin`);
      return getArray(res.data);
    } catch (err: any) {
      return rejectWithValue(handleApiError(err));
    }
  }
);

export const fetchUserHomeBanners = createAsyncThunk<HomeBanner[]>(
  "homeBanner/fetchUser",
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get(API_URL);
      return getArray(res.data);
    } catch (err: any) {
      return rejectWithValue(handleApiError(err));
    }
  }
);

/* ---- FETCH GRID BANNERS ---- */
export const fetchGridBanners = createAsyncThunk<HomeBanner[]>(
  "homeBanner/fetchGrid",
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get(`${API_URL}/grid`);
      return getArray(res.data);
    } catch (err: any) {
      return rejectWithValue(handleApiError(err));
    }
  }
);

/* ---- FETCH BANNERS BY SECTION ---- */
export const fetchBannersBySection = createAsyncThunk<
  { section: string; banners: HomeBanner[] },
  string
>("homeBanner/fetchBySection", async (section, { rejectWithValue }) => {
  try {
    const res = await api.get(`${API_URL}/section/${section}`);
    return {
      section,
      banners: getArray(res.data)
    };
  } catch (err: any) {
    return rejectWithValue(handleApiError(err));
  }
});

/* ---- GET GRID POSITIONS STATUS ---- */
export const fetchGridPositionsStatus = createAsyncThunk<GridPositionStatus>(
  "homeBanner/fetchGridStatus",
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get(`${API_URL}/admin/grid/status`);
      return res.data;
    } catch (err: any) {
      return rejectWithValue(handleApiError(err));
    }
  }
);

/* ---- CREATE ---- */
export const createHomeBanner = createAsyncThunk<
  HomeBanner,
  { data: HomeBannerInput; images: File[] }
>("homeBanner/create", async ({ data, images }, { rejectWithValue }) => {
  try {
    console.log("Creating banner with data:", data);
    
    const formData = new FormData();

    const bannerData = {
      ...data,
      section: data.section || "GRID",
      active: data.active !== undefined ? data.active : true, // FIXED: Check if active is provided
    };

    formData.append(
      "data",
      new Blob([JSON.stringify(bannerData)], { type: "application/json" })
    );

    if (images && images.length > 0) {
      images.forEach((img) => {
        console.log("Appending image:", img.name);
        formData.append("images", img);
      });
    }

    const res = await api.post(`${API_URL}/admin`, formData);
    console.log("Create banner response:", res.data);
    
    return getArray(res.data)[0];
  } catch (err: any) {
    console.error("Create banner error:", err);
    return rejectWithValue(handleApiError(err));
  }
});

/* ---- UPDATE ---- */
export const updateHomeBanner = createAsyncThunk<
  HomeBanner,
  { 
    id: number; 
    data: Partial<HomeBannerInput> & { active?: boolean }; 
    images?: File[] 
  }
>("homeBanner/update", async ({ id, data, images }, { rejectWithValue }) => {
  try {
    const formData = new FormData();
    
    const updateData = {
      ...data,
      section: data.section || "GRID",
    };
    
    formData.append(
      "data",
      new Blob([JSON.stringify(updateData)], { type: "application/json" })
    );
    
    if (images && images.length > 0) {
      images.forEach((img) => formData.append("images", img));
    }

    const res = await api.put(`${API_URL}/admin/${id}`, formData);
    return getArray(res.data)[0];
  } catch (err: any) {
    return rejectWithValue(handleApiError(err));
  }
});

/* ---- UPDATE GRID POSITIONS ---- */
export const updateGridPositions = createAsyncThunk<
  Map<number, number>,
  Map<number, number>
>("homeBanner/updateGridPositions", async (gridPositions, { rejectWithValue }) => {
  try {
    const positionsObj = Object.fromEntries(gridPositions);
    
    await api.post(`${API_URL}/admin/grid/positions`, positionsObj);
    return gridPositions;
  } catch (err: any) {
    return rejectWithValue(handleApiError(err));
  }
});

/* ---- CLEAR GRID POSITION ---- */
export const clearGridPosition = createAsyncThunk<number, number>(
  "homeBanner/clearGridPosition",
  async (position, { rejectWithValue }) => {
    try {
      await api.delete(`${API_URL}/admin/grid/position/${position}`);
      return position;
    } catch (err: any) {
      return rejectWithValue(handleApiError(err));
    }
  }
);

/* ---- SINGLE ACTIVATE / DEACTIVATE ---- */
export const activateHomeBanner = createAsyncThunk<number, number>(
  "homeBanner/activate",
  async (id, { rejectWithValue }) => {
    try {
      await api.patch(`${API_URL}/admin/${id}/status/true`);
      return id;
    } catch (err: any) {
      return rejectWithValue(handleApiError(err));
    }
  }
);

export const deactivateHomeBanner = createAsyncThunk<number, number>(
  "homeBanner/deactivate",
  async (id, { rejectWithValue }) => {
    try {
      await api.patch(`${API_URL}/admin/${id}/status/false`);
      return id;
    } catch (err: any) {
      return rejectWithValue(handleApiError(err));
    }
  }
);

/* ---- BULK ACTIVATE / DEACTIVATE ---- */
export const bulkActivateHomeBanners = createAsyncThunk<number[], number[]>(
  "homeBanner/bulkActivate",
  async (ids, { rejectWithValue }) => {
    try {
      await api.post(`${API_URL}/admin/bulk-status/true`, ids);
      return ids;
    } catch (err: any) {
      return rejectWithValue(handleApiError(err));
    }
  }
);

export const bulkDeactivateHomeBanners = createAsyncThunk<number[], number[]>(
  "homeBanner/bulkDeactivate",
  async (ids, { rejectWithValue }) => {
    try {
      await api.post(`${API_URL}/admin/bulk-status/false`, ids);
      return ids;
    } catch (err: any) {
      return rejectWithValue(handleApiError(err));
    }
  }
);

/* ---- DELETE ---- */
export const deleteHomeBanner = createAsyncThunk<number, number>(
  "homeBanner/delete",
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`${API_URL}/admin/${id}`);
      return id;
    } catch (err: any) {
      return rejectWithValue(handleApiError(err));
    }
  }
);

export const bulkDeleteHomeBanners = createAsyncThunk<number[], number[]>(
  "homeBanner/bulkDelete",
  async (ids, { rejectWithValue }) => {
    try {
      await api.post(`${API_URL}/admin/bulk-delete`, ids);
      return ids;
    } catch (err: any) {
      return rejectWithValue(handleApiError(err));
    }
  }
);

/* ---- REORDER ---- */
export const reorderHomeBanners = createAsyncThunk<
  Record<number, number>,
  Record<number, number>
>("homeBanner/reorder", async (positions, { rejectWithValue }) => {
  try {
    await api.post(`${API_URL}/admin/reorder`, positions);
    return positions;
  } catch (err: any) {
    return rejectWithValue(handleApiError(err));
  }
});

/* ---- DELETE IMAGE ---- */
export const deleteHomeBannerImage = createAsyncThunk<number, number>(
  "homeBanner/deleteImage",
  async (imageId, { rejectWithValue }) => {
    try {
      await api.delete(`${API_URL}/admin/image/${imageId}`);
      return imageId;
    } catch (err: any) {
      return rejectWithValue(handleApiError(err));
    }
  }
);

/* ===================== SLICE ===================== */

interface HomeBannerState {
  banners: HomeBanner[];
  userBanners: HomeBanner[];
  gridBanners: HomeBanner[];
  bannersBySection: Record<string, HomeBanner[]>;
  images: Record<number, string>;
  gridPositionsStatus: GridPositionStatus;
  loading: boolean;
  error: string | null;
  success: boolean;
}

const initialState: HomeBannerState = {
  banners: [],
  userBanners: [],
  gridBanners: [],
  bannersBySection: {},
  images: {},
  gridPositionsStatus: {},
  loading: false,
  error: null,
  success: false,
};

const homeBannerSlice = createSlice({
  name: "homeBanner",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearSuccess: (state) => {
      state.success = false;
    },
    // FIXED: Changed to setGridBannerByPosition to avoid type conflict
    setGridBannerByPosition: (state, action: PayloadAction<{ position: number; banner: HomeBanner }>) => {
      const { position, banner } = action.payload;
      const index = state.gridBanners.findIndex(b => b.position === position);
      if (index !== -1) {
        state.gridBanners[index] = banner;
      } else {
        state.gridBanners.push(banner);
        state.gridBanners.sort((a, b) => a.position - b.position);
      }
    },
    // Clear grid banners (for dialog reset)
    clearGridBanners: (state) => {
      state.gridBanners = [];
    },
    // Update grid banners manually (for local state management)
    updateGridBanners: (state, action: PayloadAction<HomeBanner[]>) => {
      state.gridBanners = action.payload;
    },
    // Selector helper - doesn't modify state, just returns value
    // Note: This should be a selector, not a reducer
    // Moved to separate selector file
  },
  extraReducers: (builder) => {
    const pendingHandler = (state: HomeBannerState) => {
      state.loading = true;
      state.error = null;
      state.success = false;
    };

    const rejectedHandler = (state: HomeBannerState, action: any) => {
      state.loading = false;
      state.error = action.payload as string;
      state.success = false;
    };

    builder
      // Pending handlers
      .addCase(fetchAdminHomeBanners.pending, pendingHandler)
      .addCase(fetchUserHomeBanners.pending, pendingHandler)
      .addCase(fetchGridBanners.pending, pendingHandler)
      .addCase(fetchBannersBySection.pending, pendingHandler)
      .addCase(fetchGridPositionsStatus.pending, pendingHandler)
      .addCase(createHomeBanner.pending, pendingHandler)
      .addCase(updateHomeBanner.pending, pendingHandler)
      .addCase(updateGridPositions.pending, pendingHandler)
      .addCase(clearGridPosition.pending, pendingHandler)
      .addCase(deleteHomeBanner.pending, pendingHandler)
      .addCase(bulkDeleteHomeBanners.pending, pendingHandler)
      .addCase(bulkActivateHomeBanners.pending, pendingHandler)
      .addCase(bulkDeactivateHomeBanners.pending, pendingHandler)
      .addCase(reorderHomeBanners.pending, pendingHandler)
      .addCase(fetchHomeBannerImage.pending, pendingHandler)

      // Fulfilled handlers
      .addCase(fetchAdminHomeBanners.fulfilled, (state, action) => {
        state.loading = false;
        const banners = action.payload.sort((a, b) => a.position - b.position);
        state.banners = banners;
        
        // Update grid banners
        state.gridBanners = banners.filter(b => 
          b.section === "GRID" && b.position >= 1 && b.position <= 6
        ).sort((a, b) => a.position - b.position);
        
        // Group banners by section
        state.bannersBySection = banners.reduce((acc, banner) => {
          const section = banner.section || "GRID";
          if (!acc[section]) acc[section] = [];
          acc[section].push(banner);
          return acc;
        }, {} as Record<string, HomeBanner[]>);
      })
      
      .addCase(fetchUserHomeBanners.fulfilled, (state, action) => {
        state.loading = false;
        state.userBanners = action.payload
          .filter(b => b.active)
          .sort((a, b) => a.position - b.position);
      })
      
      .addCase(fetchGridBanners.fulfilled, (state, action) => {
        state.loading = false;
        state.gridBanners = action.payload
          .filter(b => b.position >= 1 && b.position <= 6)
          .sort((a, b) => a.position - b.position);
      })
      
      .addCase(fetchBannersBySection.fulfilled, (state, action) => {
        state.loading = false;
        const { section, banners } = action.payload;
        state.bannersBySection[section] = banners;
      })
      
      .addCase(fetchGridPositionsStatus.fulfilled, (state, action) => {
        state.loading = false;
        state.gridPositionsStatus = action.payload;
      })
      
      .addCase(fetchHomeBannerImage.fulfilled, (state, action) => {
        state.loading = false;
        const { id, imageUrl } = action.payload;

        if (state.images[id]) {
          URL.revokeObjectURL(state.images[id]);
        }
        state.images[id] = imageUrl;
      })
      
      .addCase(createHomeBanner.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;

        if (action.payload) {
          state.banners.push(action.payload);
          state.banners.sort((a, b) => a.position - b.position);
          
          // If it's a grid banner, update gridBanners
          if (action.payload.section === "GRID" && action.payload.position >= 1 && action.payload.position <= 6) {
            const existingIndex = state.gridBanners.findIndex(b => b.position === action.payload.position);
            if (existingIndex !== -1) {
              state.gridBanners[existingIndex] = action.payload;
            } else {
              state.gridBanners.push(action.payload);
              state.gridBanners.sort((a, b) => a.position - b.position);
            }
          }
          
          // Update bannersBySection
          const section = action.payload.section || "GRID";
          if (!state.bannersBySection[section]) {
            state.bannersBySection[section] = [];
          }
          const sectionIndex = state.bannersBySection[section].findIndex(b => b.id === action.payload.id);
          if (sectionIndex !== -1) {
            state.bannersBySection[section][sectionIndex] = action.payload;
          } else {
            state.bannersBySection[section].push(action.payload);
            state.bannersBySection[section].sort((a, b) => a.position - b.position);
          }
        }
      })
      
      .addCase(updateHomeBanner.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        const updatedBanner = action.payload;
        
        // Update in banners array
        const index = state.banners.findIndex(b => b.id === updatedBanner.id);
        if (index !== -1) {
          state.banners[index] = updatedBanner;
          state.banners.sort((a, b) => a.position - b.position);
        }
        
        // Update in gridBanners if applicable
        if (updatedBanner.section === "GRID" && updatedBanner.position >= 1 && updatedBanner.position <= 6) {
          const gridIndex = state.gridBanners.findIndex(b => b.id === updatedBanner.id);
          if (gridIndex !== -1) {
            state.gridBanners[gridIndex] = updatedBanner;
          } else {
            state.gridBanners.push(updatedBanner);
          }
          state.gridBanners.sort((a, b) => a.position - b.position);
        } else {
          // Remove from gridBanners if no longer a grid banner
          state.gridBanners = state.gridBanners.filter(b => b.id !== updatedBanner.id);
        }
        
        // Update in bannersBySection
        const section = updatedBanner.section || "GRID";
        if (!state.bannersBySection[section]) {
          state.bannersBySection[section] = [];
        }
        const sectionIndex = state.bannersBySection[section].findIndex(b => b.id === updatedBanner.id);
        if (sectionIndex !== -1) {
          state.bannersBySection[section][sectionIndex] = updatedBanner;
        } else {
          state.bannersBySection[section].push(updatedBanner);
        }
        state.bannersBySection[section].sort((a, b) => a.position - b.position);
      })
      
      .addCase(updateGridPositions.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        // The actual update will be reflected when we refetch
      })
      
      .addCase(clearGridPosition.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        const position = action.payload;
        
        // Remove banner from gridBanners at this position
        state.gridBanners = state.gridBanners.filter(b => b.position !== position);
        
        // Update banners array
        const bannerIndex = state.banners.findIndex(b => b.section === "GRID" && b.position === position);
        if (bannerIndex !== -1) {
          state.banners[bannerIndex].position = 0; // Reset position
        }
      })
      
      .addCase(deleteHomeBanner.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        const deletedId = action.payload;
        
        state.banners = state.banners.filter(b => b.id !== deletedId);
        state.gridBanners = state.gridBanners.filter(b => b.id !== deletedId);
        state.userBanners = state.userBanners.filter(b => b.id !== deletedId);
        
        // Remove from bannersBySection
        Object.keys(state.bannersBySection).forEach(section => {
          state.bannersBySection[section] = state.bannersBySection[section]
            .filter(b => b.id !== deletedId);
        });
      })
      
      .addCase(bulkDeleteHomeBanners.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        const deletedIds = action.payload;
        
        state.banners = state.banners.filter(b => !deletedIds.includes(b.id));
        state.gridBanners = state.gridBanners.filter(b => !deletedIds.includes(b.id));
        state.userBanners = state.userBanners.filter(b => !deletedIds.includes(b.id));
        
        // Remove from bannersBySection
        Object.keys(state.bannersBySection).forEach(section => {
          state.bannersBySection[section] = state.bannersBySection[section]
            .filter(b => !deletedIds.includes(b.id));
        });
      })
      
      .addCase(activateHomeBanner.fulfilled, (state, action) => {
        const banner = state.banners.find(b => b.id === action.payload);
        if (banner) banner.active = true;

        state.userBanners = state.banners
          .filter(b => b.active)
          .sort((a, b) => a.position - b.position);
      })
      
      .addCase(deactivateHomeBanner.fulfilled, (state, action) => {
        const banner = state.banners.find(b => b.id === action.payload);
        if (banner) banner.active = false;

        state.userBanners = state.banners
          .filter(b => b.active)
          .sort((a, b) => a.position - b.position);
      })
      
      .addCase(reorderHomeBanners.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.banners.forEach(b => {
          if (action.payload[b.id] !== undefined) {
            b.position = action.payload[b.id];
          }
        });
        state.banners.sort((a, b) => a.position - b.position);
        
        // Also reorder grid banners
        state.gridBanners = state.gridBanners
          .filter(b => b.section === "GRID")
          .sort((a, b) => a.position - b.position);
      })
      
      .addCase(deleteHomeBannerImage.fulfilled, (state, action) => {
        state.loading = false;
        const imageId = action.payload;
        
        // Revoke object URL if it exists
        if (state.images[imageId]) {
          URL.revokeObjectURL(state.images[imageId]);
          delete state.images[imageId];
        }
      });

    builder
      .addMatcher(action => action.type.endsWith("rejected"), rejectedHandler);
  },
});

export const { 
  clearError, 
  clearSuccess, 
  setGridBannerByPosition,
  clearGridBanners,
  updateGridBanners 
} = homeBannerSlice.actions;

// Create selectors in a separate file or use inline
export const selectGridBannerByPosition = (position: number) => (state: { homeBanner: HomeBannerState }) => 
  state.homeBanner.gridBanners.find(b => b.position === position);

export default homeBannerSlice.reducer;