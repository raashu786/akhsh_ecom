export interface MenuCategory {
  id: number;
  name: string;
  categoryId: string; // unique identifier
  level: number;
  isActive: boolean;
  parent?: MenuCategory | null;
  parentId?: number | null;
  sortOrder: number;
  deleted: boolean;
  children?: MenuCategory[];
}

export interface CategoryPayload {
  name: string;
  categoryId?: string;
  level: number;
  parentId?: number | null;
  sortOrder?: number;
  isActive?: boolean;
}

export interface BulkCreatePayload {
  names: string[];
  level: number;
  parentId?: number | null;
}
export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

export interface ReorderPayload {
  id: number;
  sortOrder: number;
  parentId?: number | null;
}