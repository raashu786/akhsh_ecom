// TopCategoryMaster.tsx - UPDATED WITH CORRECT FUNCTIONS
import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Button,
  Snackbar,
  Alert,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import { Add as AddIcon } from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import TopCategoryListTable from './TopCategoryListTable';
import TopCategoryDialog from './TopCategoryDialog';
import { 
  fetchAdminTopCategories, 
  createTopCategory, 
  updateTopCategory,
  deleteTopCategory,
  bulkDeleteTopCategories,
  bulkActivateTopCategories,    // NEW: separate bulk activate
  bulkDeactivateTopCategories,  // NEW: separate bulk deactivate
  activateTopCategory,          // NEW: single activate
  deactivateTopCategory,        // NEW: single deactivate
  reorderTopCategories,
  uploadTopCategoryImage,
  TopCategory,
  TopCategoryInput,
  fetchTopCategoryImage
} from '../../../../Redux Toolkit/Admin/TopCategorySlice';
import { getCategoriesByLevelAdmin, getChildrenAdmin, getTree } from '../../../../admin/pages/MenuCategory/categoryApi';

// Define RootState type
interface RootState {
  topCategory: {
    categories: TopCategory[];
    images: Record<number, string>;
    loading: boolean;
    error: string | null;
  };
}

// MenuCategory type
interface MenuCategory {
  id: number;
  name: string;
  level: number;
  isActive?: boolean;
}

const TopCategoryMaster: React.FC = () => {
  const dispatch = useDispatch<any>();
  const { categories, images, loading } = useSelector((state: RootState) => state.topCategory);
  
  const [selectedRows, setSelectedRows] = useState<number[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<TopCategory | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [bulkDeleteConfirmOpen, setBulkDeleteConfirmOpen] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState<TopCategory | null>(null);
  
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error' | 'info' | 'warning';
  }>({
    open: false,
    message: '',
    severity: 'success',
  });

  // Dynamic menu categories state
  const [menuCategories, setMenuCategories] = useState<MenuCategory[]>([]);

  useEffect(() => {
    loadCategories();
    loadMenuCategories();
  }, []);

  // Fetch images for categories that don't have them
  useEffect(() => {
    categories.forEach((category) => {
      if (!images[category.id]) {
        dispatch(fetchTopCategoryImage(category.id));
      }
    });
  }, [categories, images, dispatch]);

  const loadCategories = () => {
    dispatch(fetchAdminTopCategories());
  };

  // Load menu categories from your API
  const loadMenuCategories = async () => {
  try {
    // Load level 1 categories
    const level1Response = await getCategoriesByLevelAdmin(1);
    const level1Categories = level1Response.data;
    
    // For each level 1 category, load its children (level 2)
    const level1WithChildren = await Promise.all(
      level1Categories.map(async (category: MenuCategory) => {
        try {
          const childrenResponse = await getChildrenAdmin(category.id);
          const level2Children = childrenResponse.data;
          
          // For each level 2 category, load its children (level 3)
          const level2WithChildren = await Promise.all(
            level2Children.map(async (child: MenuCategory) => {
              try {
                const grandchildrenResponse = await getChildrenAdmin(child.id);
                return {
                  ...child,
                  children: grandchildrenResponse.data
                };
              } catch (error) {
                console.error(`Failed to load children for category ${child.id}:`, error);
                return { ...child, children: [] };
              }
            })
          );
          
          return {
            ...category,
            children: level2WithChildren
          };
        } catch (error) {
          console.error(`Failed to load children for category ${category.id}:`, error);
          return { ...category, children: [] };
        }
      })
    );
    
    setMenuCategories(level1WithChildren);
  } catch (error) {
    console.error('Failed to load menu categories:', error);
    showSnackbar('Failed to load menu categories', 'error');
  }
};

  const handleEdit = (category: TopCategory) => {
    setEditingCategory(category);
    setDialogOpen(true);
  };

  const handleDelete = (category: TopCategory) => {
    setCategoryToDelete(category);
    setDeleteConfirmOpen(true);
  };

  // FIXED: Single toggle active function
  const handleToggleActive = async (id: number, active: boolean) => {
    try {
      if (active) {
        // Activate the category
        await dispatch(activateTopCategory(id)).unwrap();
        showSnackbar('Category activated successfully', 'success');
      } else {
        // Deactivate the category
        await dispatch(deactivateTopCategory(id)).unwrap();
        showSnackbar('Category deactivated successfully', 'success');
      }
    } catch (error: any) {
      console.error('Toggle active error:', error);
      showSnackbar(error?.message || 'Failed to update status', 'error');
      // Reload to sync with server
      loadCategories();
    }
  };

  const handleReorder = async (newRows: TopCategory[]) => {
    try {
      const ids = newRows.map(row => row.id);
      await dispatch(reorderTopCategories(ids)).unwrap();
      showSnackbar('Order updated successfully', 'success');
    } catch (error: any) {
      showSnackbar(error?.message || 'Failed to reorder', 'error');
    }
  };

  const handleUploadImage = async (id: number, file: File) => {
    try {
      await dispatch(uploadTopCategoryImage({ id, file })).unwrap();
      showSnackbar('Image uploaded successfully', 'success');
      // Fetch the updated image
      dispatch(fetchTopCategoryImage(id));
    } catch (error: any) {
      showSnackbar(error?.message || 'Failed to upload image', 'error');
    }
  };

  const handleBulkDelete = async () => {
    if (selectedRows.length === 0) return;
    
    try {
      await dispatch(bulkDeleteTopCategories(selectedRows)).unwrap();
      setSelectedRows([]);
      setBulkDeleteConfirmOpen(false);
      showSnackbar(`${selectedRows.length} categories deleted`, 'success');
    } catch (error: any) {
      showSnackbar(error?.message || 'Failed to delete categories', 'error');
    }
  };

  // FIXED: Bulk activate/deactivate functions
  const handleBulkActivate = async () => {
    if (selectedRows.length === 0) return;
    
    try {
      await dispatch(bulkActivateTopCategories(selectedRows)).unwrap();
      showSnackbar(
        `${selectedRows.length} categories activated`,
        'success'
      );
    } catch (error: any) {
      showSnackbar(error?.message || 'Failed to activate categories', 'error');
    }
  };

  const handleBulkDeactivate = async () => {
    if (selectedRows.length === 0) return;
    
    try {
      await dispatch(bulkDeactivateTopCategories(selectedRows)).unwrap();
      showSnackbar(
        `${selectedRows.length} categories deactivated`,
        'success'
      );
    } catch (error: any) {
      showSnackbar(error?.message || 'Failed to deactivate categories', 'error');
    }
  };

  // Handle dialog submission
  const handleDialogSubmit = async (data: { 
    title: string; 
    menuCategoryId: number; 
    image?: File | null;
  }) => {
    try {
      if (editingCategory) {
        // Update existing category
        await dispatch(updateTopCategory({ 
          id: editingCategory.id, 
          data: { 
            title: data.title,
            menuCategoryId: data.menuCategoryId
          } 
        })).unwrap();
        
        // Upload image if provided
        if (data.image) {
          await handleUploadImage(editingCategory.id, data.image);
        }
        
        showSnackbar('Category updated successfully', 'success');
      } else {
        // Create new category
        const createResult = await dispatch(createTopCategory({
          title: data.title,
          menuCategoryId: data.menuCategoryId
        })).unwrap();
        
        // Upload image if provided
        if (data.image && createResult.id) {
          await handleUploadImage(createResult.id, data.image);
        }
        
        showSnackbar('Category created successfully', 'success');
      }
      
      loadCategories();
      return Promise.resolve();
    } catch (error: any) {
      showSnackbar(error?.message || 'Failed to save category', 'error');
      return Promise.reject(error);
    }
  };

  const confirmDelete = async () => {
    if (!categoryToDelete) return;
    
    try {
      await dispatch(deleteTopCategory(categoryToDelete.id)).unwrap();
      showSnackbar('Category deleted successfully', 'success');
      setDeleteConfirmOpen(false);
      setCategoryToDelete(null);
      loadCategories();
    } catch (error: any) {
      showSnackbar(error?.message || 'Failed to delete category', 'error');
    }
  };

  const showSnackbar = (message: string, severity: 'success' | 'error' | 'info' | 'warning') => {
    setSnackbar({ open: true, message, severity });
  };

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" gutterBottom>
          Top Categories
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Manage featured categories displayed at the top (Single Level)
        </Typography>
      </Box>

      {/* Action Buttons */}
      <Box sx={{ mb: 3, display: 'flex', gap: 2, flexWrap: 'wrap' }}>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => {
            setEditingCategory(null);
            setDialogOpen(true);
          }}
          disabled={loading}
        >
          Add New Top Category
        </Button>
        
        {selectedRows.length > 0 && (
          <>
            <Button
              variant="outlined"
              color="primary"
              onClick={handleBulkActivate}
              disabled={loading}
            >
              Activate Selected
            </Button>
            <Button
              variant="outlined"
              color="warning"
              onClick={handleBulkDeactivate}
              disabled={loading}
            >
              Deactivate Selected
            </Button>
            <Button
              variant="outlined"
              color="error"
              onClick={() => setBulkDeleteConfirmOpen(true)}
              disabled={loading}
            >
              Delete Selected ({selectedRows.length})
            </Button>
          </>
        )}
      </Box>

      {/* Main Table - Pass images prop */}
      <TopCategoryListTable
        rows={categories}
        images={images}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onToggleActive={handleToggleActive}
        onReorder={handleReorder}
        onUploadImage={handleUploadImage}
        selectedRows={selectedRows}
        onSelectedRowsChange={setSelectedRows}
        loading={loading}
        onAddNew={() => {
          setEditingCategory(null);
          setDialogOpen(true);
        }}
      />

      {/* Add/Edit Dialog */}
      <TopCategoryDialog
        open={dialogOpen}
        onClose={() => {
          setDialogOpen(false);
          setEditingCategory(null);
        }}
        onSubmit={handleDialogSubmit}
        editingCategory={editingCategory}
        menuCategories={menuCategories}
        loading={loading}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete category "{categoryToDelete?.title}"?
            This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteConfirmOpen(false)}>Cancel</Button>
          <Button 
            onClick={confirmDelete} 
            color="error" 
            variant="contained"
            disabled={loading}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Bulk Delete Confirmation Dialog */}
      <Dialog
        open={bulkDeleteConfirmOpen}
        onClose={() => setBulkDeleteConfirmOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Confirm Bulk Delete</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete {selectedRows.length} selected categories?
            This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setBulkDeleteConfirmOpen(false)}>Cancel</Button>
          <Button 
            onClick={handleBulkDelete} 
            color="error" 
            variant="contained"
            disabled={loading}
          >
            Delete Selected
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert 
          severity={snackbar.severity} 
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>

      {/* Loading Overlay */}
      {loading && (
        <Box
          sx={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            bgcolor: 'rgba(255, 255, 255, 0.7)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
          }}
        >
          <CircularProgress />
        </Box>
      )}
    </Container>
  );
};

export default TopCategoryMaster;