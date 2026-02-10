import { api } from "../../../Config/Api";
import { ApiResponse } from "../../../types/menuTypes";

export interface CategoryPayload {
  name: string;
  level: number;
  parentId?: number | null;
}
const handleApiCall = async <T>(apiCall: Promise<any>): Promise<ApiResponse<T>> => {
  try {
    const response = await apiCall;
    return {
      data: response.data,
      message: response.data?.message,
      success: true
    };
  } catch (error: any) {
    console.error('API Error:', error);
    return {
      data: null as T,
      message: error.response?.data?.message || 'An error occurred',
      success: false
    };
  }
};
export interface Menu {
  id: number;
  name: string;
  level: number;
  isActive: boolean;
  parentId?: number | null;
  position: number;
}
export const updateCategoryLevel = async (id: number, level: number, parentId?: number | null): Promise<Menu> => {
  try {
    // This might be the same as updateCategory, but we'll keep it separate for clarity
    const response = await api.put(`/menu-categories/${id}`, { 
      level, 
      parentId 
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};
export const getCategoriesByLevel = (level: number) =>
  api.get(`/api/menu-categories/level/${level}`);
export const undoDelete = async (id: number): Promise<ApiResponse<CategoryPayload>> => {
  return handleApiCall(api.post(`/api/menu-categories/${id}/undo`));
};

export const getCategoriesByLevelAdmin = (level: number) =>
  api.get(`/api/menu-categories/admin/level/${level}`);

export const reorderCategories = async (ids: number[]): Promise<ApiResponse<void>> => {
  return handleApiCall(api.post(`/api/menu-categories/reorder`, ids));
};

export const getChildren = (parentId: number) =>
  api.get(`/api/menu-categories/parent/${parentId}`);

export const getChildrenAdmin = (parentId: number) =>
  api.get(`/api/menu-categories/admin/parent/${parentId}`);

export const getTree = () =>
  api.get(`/api/menu-categories/tree`);

export const createCategory = (data: CategoryPayload) =>
  api.post(`/api/menu-categories`, data);

export const updateCategory = (id: number, data: Partial<CategoryPayload>) =>
  api.put(`/api/menu-categories/${id}`, data);

export const deleteCategory = (id: number) =>
  api.delete(`/api/menu-categories/${id}`);

// FIXED: Use the correct PATCH method with query parameter
export const toggleActive = (id: number, active: boolean) =>
  api.patch(`/api/menu-categories/${id}/active?active=${active}`);
export const bulkCreate = (data: CategoryPayload[]) =>
  api.post(`/api/menu-categories/bulk`, data);