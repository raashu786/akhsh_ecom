// TopCategorySlice.ts - UPDATED WITH CORRECT ENDPOINTS
import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { api } from "../../Config/Api";

/* ===================== TYPES ===================== */

export interface TopCategory {
  id: number;
  title: string;
  menuCategoryId: number;
  menuCategoryName: string;
  menuCategoryLevel: number;
  sortOrder: number;
  isActive: boolean;
}

export interface TopCategoryInput {
  title: string;
  menuCategoryId: number;
}

/* ===================== API ===================== */

const API_URL = "/api/top-categories";

/* ===================== HELPERS ===================== */

const handleApiError = (error: any) => {
  return error.response?.data?.message || "An error occurred";
};

const getArray = (data: any): TopCategory[] => {
  if (Array.isArray(data)) return data;

  if (data && typeof data === "object") {
    if (Array.isArray(data.data)) return data.data;
    if (Array.isArray(data.items)) return data.items;
    if (Array.isArray(data.content)) return data.content;
    if (Array.isArray(data.topCategories)) return data.topCategories;
    
    // If it's a single object, wrap it in array
    if (data.id !== undefined) {
      const category: TopCategory = {
        id: data.id,
        title: data.title || "",
        menuCategoryId: data.menuCategoryId || 0,
        menuCategoryName: data.menuCategoryName || "",
        menuCategoryLevel: data.menuCategoryLevel || 1,
        sortOrder: data.sortOrder || 0,
        isActive: data.isActive !== undefined ? data.isActive : true,
      };
      return [category];
    }
  }

  console.warn("Unexpected API response format:", data);
  return [];
};

/* ===================== THUNKS ===================== */

/* ---- FETCH ---- */
export const fetchTopCategoryImage = createAsyncThunk<
  { id: number; imageUrl: string },
  number
>(
  "topCategory/fetchImage",
  async (id, { rejectWithValue }) => {
    try {
      const res = await api.get(`${API_URL}/${id}/image`, {
        responseType: "blob",
      });

      const imageUrl = URL.createObjectURL(res.data);
      return { id, imageUrl };
    } catch (err: any) {
      return rejectWithValue(handleApiError(err));
    }
  }
);

export const fetchAdminTopCategories = createAsyncThunk<TopCategory[]>(
  "topCategory/fetchAdmin",
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get(`${API_URL}/admin`);
      return getArray(res.data);
    } catch (err: any) {
      return rejectWithValue(handleApiError(err));
    }
  }
);

export const fetchUserTopCategories = createAsyncThunk<TopCategory[]>(
  "topCategory/fetchUser",
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get(`${API_URL}/user`);
      return getArray(res.data);
    } catch (err: any) {
      return rejectWithValue(handleApiError(err));
    }
  }
);

/* ---- CREATE ---- */
export const createTopCategory = createAsyncThunk<TopCategory, TopCategoryInput>(
  "topCategory/create",
  async (data, { rejectWithValue }) => {
    try {
      const res = await api.post(API_URL, data);
      return getArray(res.data)[0] || data;
    } catch (err: any) {
      return rejectWithValue(handleApiError(err));
    }
  }
);

export const bulkCreateTopCategories = createAsyncThunk<
  TopCategory[],
  TopCategoryInput[]
>("topCategory/bulkCreate", async (data, { rejectWithValue }) => {
  try {
    const res = await api.post(`${API_URL}/bulk`, data);
    return getArray(res.data);
  } catch (err: any) {
    return rejectWithValue(handleApiError(err));
  }
});

/* ---- UPDATE ---- */
export const updateTopCategory = createAsyncThunk<
  TopCategory,
  { id: number; data: Partial<TopCategoryInput & { isActive: boolean }> }
>("topCategory/update", async ({ id, data }, { rejectWithValue }) => {
  try {
    const res = await api.put(`${API_URL}/${id}`, data);
    return getArray(res.data)[0];
  } catch (err: any) {
    return rejectWithValue(handleApiError(err));
  }
});

/* ---- SINGLE ACTIVATE/DEACTIVATE ---- */
export const activateTopCategory = createAsyncThunk<number, number>(
  "topCategory/activate",
  async (id, { rejectWithValue }) => {
    try {
      await api.put(`${API_URL}/${id}/activate`);
      return id;
    } catch (err: any) {
      return rejectWithValue(handleApiError(err));
    }
  }
);

export const deactivateTopCategory = createAsyncThunk<number, number>(
  "topCategory/deactivate",
  async (id, { rejectWithValue }) => {
    try {
      await api.put(`${API_URL}/${id}/deactivate`);
      return id;
    } catch (err: any) {
      return rejectWithValue(handleApiError(err));
    }
  }
);

/* ---- BULK ACTIVATE/DEACTIVATE ---- */
export const bulkActivateTopCategories = createAsyncThunk<number[], number[]>(
  "topCategory/bulkActivate",
  async (ids, { rejectWithValue }) => {
    try {
      await api.post(`${API_URL}/bulk-activate`, ids);
      return ids;
    } catch (err: any) {
      return rejectWithValue(handleApiError(err));
    }
  }
);

export const bulkDeactivateTopCategories = createAsyncThunk<number[], number[]>(
  "topCategory/bulkDeactivate",
  async (ids, { rejectWithValue }) => {
    try {
      await api.post(`${API_URL}/bulk-deactivate`, ids);
      return ids;
    } catch (err: any) {
      return rejectWithValue(handleApiError(err));
    }
  }
);

/* ---- IMAGE ---- */
export const uploadTopCategoryImage = createAsyncThunk<
  void,
  { id: number; file: File }
>("topCategory/uploadImage", async ({ id, file }, { rejectWithValue }) => {
  try {
    const formData = new FormData();
    formData.append("file", file);

    await api.post(`${API_URL}/${id}/image`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return;
  } catch (err: any) {
    return rejectWithValue(handleApiError(err));
  }
});

/* ---- DELETE ---- */
export const deleteTopCategory = createAsyncThunk<number, number>(
  "topCategory/delete",
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`${API_URL}/${id}`);
      return id;
    } catch (err: any) {
      return rejectWithValue(handleApiError(err));
    }
  }
);

export const bulkDeleteTopCategories = createAsyncThunk<number[], number[]>(
  "topCategory/bulkDelete",
  async (ids, { rejectWithValue }) => {
    try {
      // Note: Your API uses POST /bulk-delete, not DELETE /bulk
      await api.post(`${API_URL}/bulk-delete`, ids);
      return ids;
    } catch (err: any) {
      return rejectWithValue(handleApiError(err));
    }
  }
);

/* ---- REORDER ---- */
export const reorderTopCategories = createAsyncThunk<number[], number[]>(
  "topCategory/reorder",
  async (ids, { rejectWithValue }) => {
    try {
      await api.post(`${API_URL}/reorder`, ids);
      return ids;
    } catch (err: any) {
      return rejectWithValue(handleApiError(err));
    }
  }
);

/* ===================== SLICE ===================== */

interface TopCategoryState {
  categories: TopCategory[];        // Admin / all categories
  userTopCategories: TopCategory[]; // ✅ User homepage categories
  loading: boolean;
  error: string | null;
  images: Record<number, string>;
}


const initialState: TopCategoryState = {
  categories: [],
  userTopCategories: [], // ✅ IMPORTANT
  images: {},
  loading: false,
  error: null,
};

const topCategorySlice = createSlice({
  name: "topCategory",
  initialState,
  reducers: {
    setCategories: (state, action: PayloadAction<TopCategory[]>) => {
      state.categories = action.payload;
    },
    updateCategoryInState: (state, action: PayloadAction<Partial<TopCategory> & { id: number }>) => {
      const index = state.categories.findIndex(c => c.id === action.payload.id);
      if (index !== -1) {
        state.categories[index] = { ...state.categories[index], ...action.payload };
      }
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Pending handler
    const pendingHandler = (state: TopCategoryState) => {
      state.loading = true;
      state.error = null;
    };

    // Rejected handler
    const rejectedHandler = (state: TopCategoryState, action: any) => {
      state.loading = false;
      state.error = action.payload as string;
    };

    // Add all pending cases
    builder
      .addCase(fetchAdminTopCategories.pending, pendingHandler)
      .addCase(fetchUserTopCategories.pending, pendingHandler)
      .addCase(createTopCategory.pending, pendingHandler)
      .addCase(updateTopCategory.pending, pendingHandler)
      .addCase(activateTopCategory.pending, pendingHandler)
      .addCase(deactivateTopCategory.pending, pendingHandler)
      .addCase(bulkActivateTopCategories.pending, pendingHandler)
      .addCase(bulkDeactivateTopCategories.pending, pendingHandler)
      .addCase(deleteTopCategory.pending, pendingHandler)
      .addCase(bulkCreateTopCategories.pending, pendingHandler)
      .addCase(bulkDeleteTopCategories.pending, pendingHandler)
      .addCase(reorderTopCategories.pending, pendingHandler)
      .addCase(uploadTopCategoryImage.pending, pendingHandler)
      .addCase(fetchTopCategoryImage.pending, pendingHandler)

    // Fulfilled cases
    builder
      .addCase(fetchAdminTopCategories.fulfilled, (state, action) => {
        state.loading = false;
        if (Array.isArray(action.payload)) {
          state.categories = action.payload.sort((a, b) => a.sortOrder - b.sortOrder);
        } else {
          console.error('fetchAdminTopCategories: payload is not an array', action.payload);
          state.categories = [];
        }
      })
      .addCase(fetchUserTopCategories.fulfilled, (state, action) => {
  state.loading = false;

  if (Array.isArray(action.payload)) {
    state.userTopCategories = action.payload
      .filter(cat => cat.isActive) // optional but recommended
      .sort((a, b) => a.sortOrder - b.sortOrder);
  } else {
    state.userTopCategories = [];
  }
})

      .addCase(fetchTopCategoryImage.fulfilled, (state, action) => {
        state.loading = false;
        const { id, imageUrl } = action.payload;

        // revoke old image if exists (prevent memory leak)
        if (state.images[id]) {
          URL.revokeObjectURL(state.images[id]);
        }

        state.images[id] = imageUrl;
      })
      .addCase(createTopCategory.fulfilled, (state, action) => {
        state.loading = false;
        const newCategory = {
          ...action.payload,
          id: action.payload.id || Date.now(),
          sortOrder: action.payload.sortOrder || state.categories.length,
          isActive: action.payload.isActive !== undefined ? action.payload.isActive : true,
        };
        state.categories.push(newCategory);
        state.categories.sort((a, b) => a.sortOrder - b.sortOrder);
      })
      .addCase(updateTopCategory.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.categories.findIndex(c => c.id === action.payload.id);
        if (index !== -1) {
          state.categories[index] = action.payload;
          state.categories.sort((a, b) => a.sortOrder - b.sortOrder);
        }
      })
      .addCase(activateTopCategory.fulfilled, (state, action) => {
        state.loading = false;
        const id = action.payload;
        const index = state.categories.findIndex(c => c.id === id);
        if (index !== -1) {
          state.categories[index].isActive = true;
        }
      })
      .addCase(deactivateTopCategory.fulfilled, (state, action) => {
        state.loading = false;
        const id = action.payload;
        const index = state.categories.findIndex(c => c.id === id);
        if (index !== -1) {
          state.categories[index].isActive = false;
        }
      })
      .addCase(bulkActivateTopCategories.fulfilled, (state, action) => {
        state.loading = false;
        const ids = action.payload;
        state.categories = state.categories.map(category =>
          ids.includes(category.id) ? { ...category, isActive: true } : category
        );
      })
      .addCase(bulkDeactivateTopCategories.fulfilled, (state, action) => {
        state.loading = false;
        const ids = action.payload;
        state.categories = state.categories.map(category =>
          ids.includes(category.id) ? { ...category, isActive: false } : category
        );
      })
      .addCase(deleteTopCategory.fulfilled, (state, action) => {
        state.loading = false;
        const deletedId = action.payload;
        state.categories = state.categories.filter(c => c.id !== deletedId);
        // Recalculate sort order
        state.categories.forEach((category, index) => {
          category.sortOrder = index;
        });
      })
      .addCase(bulkDeleteTopCategories.fulfilled, (state, action) => {
        state.loading = false;
        const deletedIds = action.payload;
        state.categories = state.categories.filter(c => !deletedIds.includes(c.id));
        // Recalculate sort order
        state.categories.forEach((category, index) => {
          category.sortOrder = index;
        });
      })
      .addCase(reorderTopCategories.fulfilled, (state, action) => {
        state.loading = false;
        const orderedIds = action.payload;
        
        const sortOrderMap = new Map<number, number>();
        orderedIds.forEach((id, index) => {
          sortOrderMap.set(id, index);
        });
        
        state.categories.forEach(category => {
          if (sortOrderMap.has(category.id)) {
            category.sortOrder = sortOrderMap.get(category.id)!;
          }
        });
        
        state.categories.sort((a, b) => a.sortOrder - b.sortOrder);
      })
      .addCase(uploadTopCategoryImage.fulfilled, (state) => {
        state.loading = false;
      });

    // Add all rejected cases
    builder
      .addCase(fetchAdminTopCategories.rejected, rejectedHandler)
      .addCase(fetchUserTopCategories.rejected, rejectedHandler)
      .addCase(createTopCategory.rejected, rejectedHandler)
      .addCase(updateTopCategory.rejected, rejectedHandler)
      .addCase(activateTopCategory.rejected, rejectedHandler)
      .addCase(deactivateTopCategory.rejected, rejectedHandler)
      .addCase(bulkActivateTopCategories.rejected, rejectedHandler)
      .addCase(bulkDeactivateTopCategories.rejected, rejectedHandler)
      .addCase(deleteTopCategory.rejected, rejectedHandler)
      .addCase(bulkCreateTopCategories.rejected, rejectedHandler)
      .addCase(bulkDeleteTopCategories.rejected, rejectedHandler)
      .addCase(reorderTopCategories.rejected, rejectedHandler)
      .addCase(uploadTopCategoryImage.rejected, rejectedHandler)
      .addCase(fetchTopCategoryImage.rejected, rejectedHandler);
  },
});

export const { 
  setCategories, 
  updateCategoryInState,
  clearError 
} = topCategorySlice.actions;

export default topCategorySlice.reducer;