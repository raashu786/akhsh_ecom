import React, { useEffect, useState } from "react";
import {
  Box,
  Paper,
  CircularProgress,
  Alert,
  Snackbar,
  Button,
  Fade,
} from "@mui/material";
import { NavigateBefore as BackIcon } from "@mui/icons-material";

// Import components
import BreadcrumbNavigation from "./BreadcrumbNavigation";
import SearchActionsBar from "./SearchActionsBar";
import MenuListTable from "./MenuListTable";
import CreateEditDialog from "./CreateEditDialog";
import MultipleMenuDialog from "./MultipleMenuDialog";
import DeleteConfirmDialog from "./DeleteConfirmDialog";

// Import API functions and types
import {
  getCategoriesByLevelAdmin,
  getChildrenAdmin,
  createCategory,
  updateCategory,
  deleteCategory,
  toggleActive,
  bulkCreate,
  undoDelete,
  reorderCategories,
  Menu,
  CategoryPayload,
} from "./categoryApi";

export default function MenuList() {
  const [level, setLevel] = useState(1);
  const [rows, setRows] = useState<Menu[]>([]);
  const [originalRows, setOriginalRows] = useState<Menu[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Add pagination state
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const [selectedL1, setSelectedL1] = useState<Menu | null>(null);
  const [selectedL2, setSelectedL2] = useState<Menu | null>(null);

  // State for dialogs
  const [openDialog, setOpenDialog] = useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [openMultipleDialog, setOpenMultipleDialog] = useState(false);
  const [dialogMode, setDialogMode] = useState<'create' | 'edit'>('create');
  const [currentMenu, setCurrentMenu] = useState<Menu | null>(null);
  const [menuName, setMenuName] = useState('');
  const [menuToDelete, setMenuToDelete] = useState<Menu | null>(null);
  const [isBulkDelete, setIsBulkDelete] = useState(false);
  
  // State for multiple menu creation
  const [multipleMenus, setMultipleMenus] = useState<string[]>([""]);
  const [undoMenuId, setUndoMenuId] = useState<number | null>(null);
 const [availableParents, setAvailableParents] = useState<{
  level1: Menu[];
  level2: Menu[];
}>({
  level1: [],
  level2: [],
});
const [allMenus, setAllMenus] = useState<Menu[]>([]);
  // State for notifications
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success' as 'success' | 'error'
  });
const loadAllMenus = async () => {
  try {
    // Load level 1
    const level1Response = await getCategoriesByLevelAdmin(1);
    const level1Menus = level1Response.data.map((menu: any) => ({
      ...menu,
      position: menu.position || 0
    }));
    
    // Load level 2
    let level2Menus: Menu[] = [];
    for (const level1Menu of level1Menus) {
      try {
        const response = await getChildrenAdmin(level1Menu.id);
        const children = response.data.map((menu: any) => ({
          ...menu,
          position: menu.position || 0
        }));
        level2Menus = [...level2Menus, ...children];
      } catch (error) {
        console.log(`Error loading children for menu ${level1Menu.id}:`, error);
      }
    }
    
    // Load level 3
    let level3Menus: Menu[] = [];
    for (const level2Menu of level2Menus) {
      try {
        const response = await getChildrenAdmin(level2Menu.id);
        const children = response.data.map((menu: any) => ({
          ...menu,
          position: menu.position || 0
        }));
        level3Menus = [...level3Menus, ...children];
      } catch (error) {
        console.log(`Error loading children for menu ${level2Menu.id}:`, error);
      }
    }
    
    // Combine all menus
    setAllMenus([...level1Menus, ...level2Menus, ...level3Menus]);
  } catch (error) {
    console.error('Error loading all menus:', error);
  }
};
  // State for bulk actions
  const [selectedRows, setSelectedRows] = useState<number[]>([]);
  const [bulkAction, setBulkAction] = useState('');

  const showSnackbar = (message: string, severity: 'success' | 'error') => {
    setSnackbar({ open: true, message, severity });
  };
  // Load all available parents
const loadAvailableParents = async () => {
  try {
    // Load level 1 parents
    const level1Response = await getCategoriesByLevelAdmin(1);
    const activeLevel1 = level1Response.data.filter((menu: Menu) => menu.isActive);
    
    // Load level 2 parents (you might need to load all or based on context)
    let activeLevel2: Menu[] = [];
    if (selectedL1) {
      const level2Response = await getChildrenAdmin(selectedL1.id);
      activeLevel2 = level2Response.data.filter((menu: Menu) => menu.isActive);
    }
    
    setAvailableParents({
      level1: activeLevel1,
      level2: activeLevel2,
    });
  } catch (error) {
    console.error('Error loading available parents:', error);
  }
};

// Call loadAvailableParents when needed


// Load parents on component mount and when data changes
useEffect(() => {
  loadAvailableParents();
}, [rows]);

const handleChangeParent = async (childId: number, parentId: number | null) => {
  setLoading(true);
  try {
    // Find the child menu
    const childMenu = rows.find(menu => menu.id === childId);
    if (!childMenu) throw new Error('Menu not found');
    
    // Prepare update payload
    const payload: any = {
      name: childMenu.name,
      // level will be calculated by backend based on parent
      parentId: parentId,
    };
    
    // Send update request to backend
    await updateCategory(childId, payload);
    showSnackbar(`Menu hierarchy updated successfully`, 'success');
    
    // Refresh data
    reload();
    loadAllMenus();
  } catch (error: any) {
    console.error('Error changing parent:', error);
    showSnackbar(error.response?.data?.message || 'Failed to update parent', 'error');
  } finally {
    setLoading(false);
  }
};

// Load all menus on component mount
useEffect(() => {
  loadAllMenus();
}, []);

  // Load data from API
  // Load data from API - FIXED VERSION
const loadLevel1 = async () => {
  setLoading(true);
  try {
    const response = await getCategoriesByLevelAdmin(1);
    
    // Sort by position from API - ADD TYPE ANNOTATIONS
    const sortedRows = response.data.sort((a: Menu, b: Menu) => 
      (a.position || 0) - (b.position || 0)
    );
    
    // Ensure all items have a position - ADD TYPE ANNOTATIONS
    const rowsWithPositions = sortedRows.map((row: Menu, index: number) => ({
      ...row,
      position: row.position !== undefined ? row.position : index
    }));
    
    setRows(rowsWithPositions);
    setOriginalRows(rowsWithPositions);
  } catch (error: any) {
    console.error('Error loading level 1:', error);
    showSnackbar(error.response?.data?.message || 'Failed to load menus', 'error');
  } finally {
    setLoading(false);
  }
};
  const loadLevel2 = async (parentId: number) => {
  setLoading(true);
  try {
    const response = await getChildrenAdmin(parentId);
    
    // Sort by position from API - ADD TYPE ANNOTATIONS
    const sortedRows = response.data.sort((a: Menu, b: Menu) => 
      (a.position || 0) - (b.position || 0)
    );
    
    // Ensure all items have a position - ADD TYPE ANNOTATIONS
    const rowsWithPositions = sortedRows.map((row: Menu, index: number) => ({
      ...row,
      position: row.position !== undefined ? row.position : index
    }));
    
    setRows(rowsWithPositions);
    setOriginalRows(rowsWithPositions);
  } catch (error: any) {
    console.error('Error loading level 2:', error);
    showSnackbar(error.response?.data?.message || 'Failed to load sub-menus', 'error');
  } finally {
    setLoading(false);
  }
};

 const loadLevel3 = async (parentId: number) => {
  setLoading(true);
  try {
    const response = await getChildrenAdmin(parentId);
    
    // Sort by position from API - ADD TYPE ANNOTATIONS
    const sortedRows = response.data.sort((a: Menu, b: Menu) => 
      (a.position || 0) - (b.position || 0)
    );
    
    // Ensure all items have a position - ADD TYPE ANNOTATIONS
    const rowsWithPositions = sortedRows.map((row: Menu, index: number) => ({
      ...row,
      position: row.position !== undefined ? row.position : index
    }));
    
    setRows(rowsWithPositions);
    setOriginalRows(rowsWithPositions);
  } catch (error: any) {
    console.error('Error loading level 3:', error);
    showSnackbar(error.response?.data?.message || 'Failed to load sub-menus', 'error');
  } finally {
    setLoading(false);
  }
};

  const reload = () => {
    // Reset page to 0 when reloading
    setPage(0);
    if (level === 1) loadLevel1();
    if (level === 2 && selectedL1) loadLevel2(selectedL1.id);
    if (level === 3 && selectedL2) loadLevel3(selectedL2.id);
  };

  useEffect(() => {
    loadLevel1();
  }, []);

  // Filter rows based on search query
  const filteredRows = rows.filter(menu =>
    menu.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Get paginated rows
  const paginatedRows = filteredRows.slice(
  page * rowsPerPage,
  page * rowsPerPage + rowsPerPage
);

  // Handle page change
  const handlePageChange = (newPage: number) => {
    setPage(newPage);
  };

  // Handle rows per page change
  const handleRowsPerPageChange = (newRowsPerPage: number) => {
    setRowsPerPage(newRowsPerPage);
    setPage(0); // Reset to first page when rows per page changes
  };

  // ADD THIS MISSING FUNCTION
  const handleRefresh = () => {
    reload();
    setSelectedRows([]);
    setBulkAction('');
  };

  const handleSave = async () => {
    if (!menuName.trim()) {
      showSnackbar('Please enter menu name', 'error');
      return;
    }

    setLoading(true);
    try {
      if (dialogMode === 'create') {
        const payload: CategoryPayload = {
          name: menuName,
          level,
          parentId: level === 1 ? null : level === 2 ? selectedL1?.id : selectedL2?.id,
        };
        await createCategory(payload);
        showSnackbar('Menu created successfully', 'success');
      } else if (currentMenu) {
        const payload: Partial<CategoryPayload> = {
          name: menuName,
          level: currentMenu.level,
          parentId: currentMenu.parentId,
        };
        await updateCategory(currentMenu.id, payload);
        showSnackbar('Menu updated successfully', 'success');
      }
      
      setOpenDialog(false);
      setMenuName('');
      reload();
    } catch (error: any) {
      console.error('Error saving menu:', error);
      showSnackbar(error.response?.data?.message || 'Failed to save menu', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveMultiple = async () => {
    const validMenus = multipleMenus.filter(menu => menu.trim() !== "");
    
    if (validMenus.length === 0) {
      showSnackbar('Please enter at least one menu name', 'error');
      return;
    }

    setLoading(true);
    try {
      const payloads: CategoryPayload[] = validMenus.map(menuName => ({
        name: menuName.trim(),
        level,
        parentId: level === 1 ? null : level === 2 ? selectedL1?.id : selectedL2?.id,
      }));

      await bulkCreate(payloads);
      showSnackbar(`${validMenus.length} menus created successfully`, 'success');
      setOpenMultipleDialog(false);
      setMultipleMenus([""]);
      reload();
    } catch (error: any) {
      console.error('Error creating multiple menus:', error);
      showSnackbar(error.response?.data?.message || 'Failed to create menus', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteConfirm = async () => {
  setLoading(true);
  try {
    if (isBulkDelete) {
      // Bulk delete - Use Promise.all for parallel deletion
      const deletePromises = selectedRows.map(id => deleteCategory(id));
      await Promise.all(deletePromises);
      showSnackbar(`${selectedRows.length} menus deleted successfully`, 'success');
      setUndoMenuId(null);
      
      // Clear selection and refresh
      setSelectedRows([]);
      reload();
    } else if (menuToDelete) {
      // Single delete
      await deleteCategory(menuToDelete.id);
      showSnackbar(`Menu "${menuToDelete.name}" deleted successfully`, 'success');
      setUndoMenuId(menuToDelete.id);
      
      // Refresh data
      reload();
    }
  } catch (error: any) {
    console.error('Error deleting menu(s):', error);
    showSnackbar(error.response?.data?.message || 'Failed to delete menu(s)', 'error');
  } finally {
    setLoading(false);
    setOpenDeleteDialog(false);
    setMenuToDelete(null);
    setIsBulkDelete(false);
  }
};



  const handleUndoDelete = async () => {
    if (!undoMenuId) return;
    
    setLoading(true);
    try {
      await undoDelete(undoMenuId);
      showSnackbar('Menu restored successfully', 'success');
      setUndoMenuId(null);
      reload();
    } catch (error: any) {
      console.error('Error undoing delete:', error);
      showSnackbar(error.response?.data?.message || 'Failed to restore menu', 'error');
    } finally {
      setLoading(false);
    }
  };

  // ========== EXISTING HANDLERS ==========

  const handleCreateMultiple = () => {
    setMultipleMenus([""]);
    setOpenMultipleDialog(true);
  };

  const handleAddMenuField = () => {
    setMultipleMenus([...multipleMenus, ""]);
  };

  const handleRemoveMenuField = (index: number) => {
    if (multipleMenus.length > 1) {
      const newMenus = multipleMenus.filter((_, i) => i !== index);
      setMultipleMenus(newMenus);
    }
  };

  const handleMenuNameChange = (index: number, value: string) => {
    const newMenus = [...multipleMenus];
    newMenus[index] = value;
    setMultipleMenus(newMenus);
  };

  const handleEdit = (menu: Menu) => {
    setDialogMode('edit');
    setMenuName(menu.name);
    setCurrentMenu(menu);
    setOpenDialog(true);
  };

  const handleDeleteClick = (menu: Menu) => {
    setOriginalRows(rows);
    setMenuToDelete(menu);
    setIsBulkDelete(false);
    setOpenDeleteDialog(true);
  };

  const handleBulkDeleteClick = () => {
    setOriginalRows(rows);
    setIsBulkDelete(true);
    setOpenDeleteDialog(true);
  };

  const handleToggleActive = async (id: number, active: boolean) => {
    try {
      // Optimistically update UI immediately
      setRows(prev =>
        prev.map(row =>
          row.id === id ? { ...row, isActive: active } : row
        )
      );
      
      // Call API
      await toggleActive(id, active);
      showSnackbar(`Menu ${active ? 'activated' : 'deactivated'} successfully`, 'success');
      
      // Reload after a short delay to sync with server
      setTimeout(reload, 300);
    } catch (error: any) {
      console.error('Error toggling active status:', error);
      
      // Revert optimistic update on error
      setRows(prevRows => 
        prevRows.map(row => 
          row.id === id ? { ...row, isActive: !active } : row
        )
      );
      
      showSnackbar(error.response?.data?.message || 'Failed to update status', 'error');
    }
  };

  const handleRowClick = (menu: Menu) => {
    if (level === 1) {
      setSelectedL1(menu);
      setLevel(2);
      setPage(0); // Reset pagination when changing level
      loadLevel2(menu.id);
    } else if (level === 2) {
      setSelectedL2(menu);
      setLevel(3);
      setPage(0); // Reset pagination when changing level
      loadLevel3(menu.id);
    }
  };

  // Handle bulk actions
  const handleBulkAction = async () => {
    if (!bulkAction) return;
    
    if (bulkAction === 'delete') {
      handleBulkDeleteClick();
    } else {
      setLoading(true);
      try {
        const newActive = bulkAction === 'activate';
        
        // Optimistically update UI
        setRows(prev =>
          prev.map(row =>
            selectedRows.includes(row.id) ? { ...row, isActive: newActive } : row
          )
        );
        
        const togglePromises = selectedRows.map(id => toggleActive(id, newActive));
        await Promise.all(togglePromises);
        
        showSnackbar(`${selectedRows.length} menus ${bulkAction}d successfully`, 'success');
      } catch (error: any) {
        console.error(`Error ${bulkAction}ing menus:`, error);
        showSnackbar(`Failed to ${bulkAction} menus`, 'error');
        reload(); // Reload on error
      } finally {
        setLoading(false);
        setBulkAction('');
        setSelectedRows([]);
      }
    }
  };

  // Handle drag and drop reordering
  const handleReorder = async (newRows: Menu[]) => {
  // Update local state immediately for responsive UI
  const updatedRows = newRows.map((item, index) => ({
    ...item,
    position: index
  }));
  
  // Update the full rows array
  setRows(prev => {
    // Create a map of new positions
    const positionMap = new Map();
    updatedRows.forEach(item => {
      positionMap.set(item.id, item.position);
    });
    
    // Update all rows with new positions
    return prev.map(row => {
      const newPosition = positionMap.get(row.id);
      if (newPosition !== undefined) {
        return { ...row, position: newPosition };
      }
      return row;
    });
  });
  
  try {
    const ids = updatedRows.map(item => item.id);
    await reorderCategories(ids);
    showSnackbar('Menu order updated successfully', 'success');
  } catch (error: any) {
    console.error('Error reordering menus:', error);
    showSnackbar('Failed to update menu order', 'error');
    // Revert on error
    reload(); // Reload from server to get correct positions
  }
};


  // Reset pagination when search query changes
  useEffect(() => {
    setPage(0);
  }, [searchQuery]);

  return (
    <Box sx={{ p: 3, height: '100vh', display: 'flex', flexDirection: 'column', gap: 2 }}>
      {/* Undo Snackbar */}
      <Snackbar
        open={!!undoMenuId}
        autoHideDuration={6000}
        onClose={() => setUndoMenuId(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      >
        <Alert
          severity="info"
          action={
            <Button color="inherit" size="small" onClick={handleUndoDelete}>
              UNDO
            </Button>
          }
        >
          Menu deleted. Click undo to restore.
        </Alert>
      </Snackbar>

      {/* Breadcrumb Navigation */}
      <BreadcrumbNavigation
        level={level}
        selectedL1={selectedL1}
        selectedL2={selectedL2}
        onLevelClick={(newLevel) => {
          if (newLevel === 1) {
            setLevel(1);
            setSelectedL1(null);
            setSelectedL2(null);
            setPage(0); // Reset pagination
            loadLevel1();
          } else if (newLevel === 2 && selectedL1) {
            setLevel(2);
            setSelectedL2(null);
            setPage(0); // Reset pagination
            loadLevel2(selectedL1.id);
          }
        }}
        loading={loading}
        itemCount={filteredRows.length}
      />

      {/* Search and Actions Bar */}
      <SearchActionsBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedRows={selectedRows}
        onSelectedRowsChange={setSelectedRows}
        bulkAction={bulkAction}
        onBulkActionChange={setBulkAction}
        onBulkAction={handleBulkAction}
        onRefresh={handleRefresh}
        onCreateMultiple={handleCreateMultiple}
        loading={loading}
        itemCount={filteredRows.length}
        totalRows={filteredRows.length}
        rows={paginatedRows}
        page={page}
        rowsPerPage={rowsPerPage}
        onPageChange={handlePageChange}
        onRowsPerPageChange={handleRowsPerPageChange}
      />  

      {/* Back Button */}
      {level > 1 && (
        <Fade in={true}>
          <Button
            variant="outlined"
            startIcon={<BackIcon />}
            onClick={() => {
              if (level === 2) {
                setLevel(1);
                setSelectedL1(null);
                setPage(0); // Reset pagination
                loadLevel1();
              } else if (level === 3) {
                setLevel(2);
                setSelectedL2(null);
                setPage(0); // Reset pagination
                if (selectedL1) loadLevel2(selectedL1.id);
              }
            }}
            disabled={loading}
            sx={{ alignSelf: 'flex-start' }}
          >
            Back to Level {level - 1}
          </Button>
        </Fade>
      )}

      {/* Menu List Table - pass paginatedRows instead of filteredRows */}
    <MenuListTable
  rows={filteredRows}
  onRowClick={handleRowClick}
  onEdit={handleEdit}
  onDelete={handleDeleteClick}
  onToggleActive={handleToggleActive}
  onReorder={handleReorder}
  selectedRows={selectedRows}
  onSelectedRowsChange={setSelectedRows}
  loading={loading}
  onChangeParent={handleChangeParent}
  allMenus={allMenus} // Pass all menus for parent selection
/>

      {/* Dialogs */}
      <CreateEditDialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        dialogMode={dialogMode}
        menuName={menuName}
        onMenuNameChange={setMenuName}
        level={level}
        selectedL1={selectedL1}
        selectedL2={selectedL2}
        currentMenu={currentMenu}
        onSave={handleSave}
        loading={loading}
      />

      <MultipleMenuDialog
        open={openMultipleDialog}
        onClose={() => setOpenMultipleDialog(false)}
        multipleMenus={multipleMenus}
        onAddMenuField={handleAddMenuField}
        onRemoveMenuField={handleRemoveMenuField}
        onMenuNameChange={handleMenuNameChange}
        level={level}
        selectedL1={selectedL1}
        selectedL2={selectedL2}
        onSave={handleSaveMultiple}
        loading={loading}
      />

      <DeleteConfirmDialog
        open={openDeleteDialog}
        onClose={() => setOpenDeleteDialog(false)}
        isBulkDelete={isBulkDelete}
        menuToDelete={menuToDelete}
        selectedRowsCount={selectedRows.length}
        onConfirm={handleDeleteConfirm}
        loading={loading}
      />

      {/* Global Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        TransitionComponent={Fade}
      >
        <Alert 
          onClose={() => setSnackbar({ ...snackbar, open: false })} 
          severity={snackbar.severity}
          sx={{ width: '100%' }}
          elevation={6}
          variant="filled"
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}