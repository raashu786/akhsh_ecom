// LocationMaster.tsx - OPTIMIZED & FIXED
import React, { useEffect, useState, useCallback } from "react";
import {
  Box,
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
import LocationListTable from "./LocationListTable";
import CreateEditLocationDialog from "./CreateEditLocationDialog";
import MultipleLocationDialog from "./MultipleLocationDialog";
import DeleteConfirmLocationDialog from "./DeleteConfirmLocationDialog";

// Import API functions and types
import {
  fetchAdminLocations,
  createLocation,
  updateLocation,
  deleteLocation,
  activateDeactivateLocation,
  bulkCreateLocations,
  bulkDeleteLocations,
  bulkActivateDeactivateLocations,
  reorderLocations,
  Location,
  LocationInput,
  changeLocationParent,
}  from "../../../Redux Toolkit/Admin/LocationMasterSlice";
import { useAppDispatch } from "../../../Redux Toolkit/Store";

interface LocationFormData {
  name: string;
  slug: string;
  level: number;
  parentId: number | null;
  isActive: boolean;
  sortOrder: number;
  latitude?: number;
  longitude?: number;
}

export default function LocationMaster() {
  const dispatch = useAppDispatch();
  const [level, setLevel] = useState(1);
  const [rows, setRows] = useState<Location[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Add pagination state
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const [selectedL1, setSelectedL1] = useState<Location | null>(null);
  const [selectedL2, setSelectedL2] = useState<Location | null>(null);
  const [selectedL3, setSelectedL3] = useState<Location | null>(null);

  // State for dialogs
  const [openDialog, setOpenDialog] = useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [openMultipleDialog, setOpenMultipleDialog] = useState(false);
  const [dialogMode, setDialogMode] = useState<'create' | 'edit'>('create');
  const [currentLocation, setCurrentLocation] = useState<Location | null>(null);
  const [locationData, setLocationData] = useState<LocationFormData>({
    name: '',
    slug: '',
    level: 1,
    parentId: null,
    isActive: true,
    sortOrder: 0,
    latitude: undefined,
    longitude: undefined,
  });
  const [locationToDelete, setLocationToDelete] = useState<Location | null>(null);
  const [isBulkDelete, setIsBulkDelete] = useState(false);
  
  // State for multiple location creation
  const [multipleLocations, setMultipleLocations] = useState<string[]>([""]);
  const [undoLocationId, setUndoLocationId] = useState<number | null>(null);
  const [availableParents, setAvailableParents] = useState<Location[]>([]);
  const [allLocations, setAllLocations] = useState<Location[]>([]);

  // State for notifications
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success' as 'success' | 'error'
  });

  // State for bulk actions
  const [selectedRows, setSelectedRows] = useState<number[]>([]);
  const [bulkAction, setBulkAction] = useState('');

  const showSnackbar = (message: string, severity: 'success' | 'error') => {
    setSnackbar({ open: true, message, severity });
  };

  // Helper functions
  const getLevelLabel = (levelNum: number) => {
    switch (levelNum) {
      case 1: return 'Country';
      case 2: return 'State';
      case 3: return 'District';
      case 4: return 'City';
      default: return `Level ${levelNum}`;
    }
  };

  const generateSlug = (name: string) => {
    return name.toLowerCase()
      .replace(/[^\w\s]/g, '')
      .replace(/\s+/g, '-');
  };

  // Load data from API - Optimized with useCallback
  // LocationMaster.tsx - FIXED load functions
const loadLevel1 = useCallback(async () => {
  setLoading(true);
  try {
    const result = await dispatch(fetchAdminLocations({ level: 1 })).unwrap();
    // Filter to ensure only Level 1 items
    const level1Items = result.filter(item => item.level === 1);
    const sortedRows = [...level1Items].sort((a, b) => a.sortOrder - b.sortOrder);
    setRows(sortedRows);
  } catch (error: any) {
    showSnackbar(error?.message || 'Failed to load countries', 'error');
  } finally {
    setLoading(false);
  }
}, [dispatch]);

const loadLevel2 = useCallback(async (parentId: number) => {
  setLoading(true);
  try {
    // Method 1: Use level endpoint
    const result = await dispatch(fetchAdminLocations({ level: 2 })).unwrap();
    // Filter by parentId AND level
    let level2Items = result.filter(item => 
      item.level === 2 && item.parentId === parentId
    );
    
    // Method 2: If no results, try parent endpoint
    if (level2Items.length === 0) {
      const parentResult = await dispatch(fetchAdminLocations({ parentId })).unwrap();
      level2Items = parentResult.filter(item => item.level === 2);
    }
    
    const sortedRows = [...level2Items].sort((a, b) => a.sortOrder - b.sortOrder);
    setRows(sortedRows);
  } catch (error: any) {
    showSnackbar(error?.message || 'Failed to load states', 'error');
  } finally {
    setLoading(false);
  }
}, [dispatch]);

const loadLevel3 = useCallback(async (parentId: number) => {
  setLoading(true);
  try {
    // Method 1: Use level endpoint
    const result = await dispatch(fetchAdminLocations({ level: 3 })).unwrap();
    // Filter by parentId AND level
    let level3Items = result.filter(item => 
      item.level === 3 && item.parentId === parentId
    );
    
    // Method 2: If no results, try parent endpoint
    if (level3Items.length === 0) {
      const parentResult = await dispatch(fetchAdminLocations({ parentId })).unwrap();
      level3Items = parentResult.filter(item => item.level === 3);
    }
    
    const sortedRows = [...level3Items].sort((a, b) => a.sortOrder - b.sortOrder);
    setRows(sortedRows);
  } catch (error: any) {
    showSnackbar(error?.message || 'Failed to load districts', 'error');
  } finally {
    setLoading(false);
  }
}, [dispatch]);

const loadLevel4 = useCallback(async (parentId: number) => {
  setLoading(true);
  try {
    // Method 1: Use level endpoint
    const result = await dispatch(fetchAdminLocations({ level: 4 })).unwrap();
    // Filter by parentId AND level
    let level4Items = result.filter(item => 
      item.level === 4 && item.parentId === parentId
    );
    
    // Method 2: If no results, try parent endpoint
    if (level4Items.length === 0) {
      const parentResult = await dispatch(fetchAdminLocations({ parentId })).unwrap();
      level4Items = parentResult.filter(item => item.level === 4);
    }
    
    const sortedRows = [...level4Items].sort((a, b) => a.sortOrder - b.sortOrder);
    setRows(sortedRows);
  } catch (error: any) {
    showSnackbar(error?.message || 'Failed to load cities', 'error');
  } finally {
    setLoading(false);
  }
}, [dispatch]);

  // Reload current level
  const reload = useCallback(() => {
    setPage(0);
    switch (level) {
      case 1: loadLevel1(); break;
      case 2: if (selectedL1) loadLevel2(selectedL1.id); break;
      case 3: if (selectedL2) loadLevel3(selectedL2.id); break;
      case 4: if (selectedL3) loadLevel4(selectedL3.id); break;
    }
  }, [level, selectedL1, selectedL2, selectedL3, loadLevel1, loadLevel2, loadLevel3, loadLevel4]);

  useEffect(() => {
    loadLevel1();
  }, [loadLevel1]);

  // Filter rows based on search query
  const filteredRows = rows.filter(location =>
    location.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    location.slug.toLowerCase().includes(searchQuery.toLowerCase())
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
    setPage(0);
  };

  const handleRefresh = () => {
    reload();
    setSelectedRows([]);
    setBulkAction('');
  };

  const handleSave = async () => {
    if (!locationData.name.trim()) {
      showSnackbar('Please enter location name', 'error');
      return;
    }

    setLoading(true);
    try {
      // Determine parent based on current level
      let parentId: number | null = null;
      
      switch (level) {
        case 1: parentId = null; break; // Country
        case 2: parentId = selectedL1?.id || null; break; // State
        case 3: parentId = selectedL2?.id || null; break; // District
        case 4: parentId = selectedL3?.id || null; break; // City
      }

      if (dialogMode === 'create') {
        const payload: LocationInput = {
          name: locationData.name,
          slug: locationData.slug || generateSlug(locationData.name),
          level: level, // Current UI level
          parentId: parentId,
          isActive: locationData.isActive,
          sortOrder: locationData.sortOrder,
          latitude: locationData.latitude,
          longitude: locationData.longitude,
        };
        
        await dispatch(createLocation(payload)).unwrap();
        showSnackbar(`${getLevelLabel(level)} created successfully`, 'success');
        setOpenDialog(false);
        setLocationData({
          name: '',
          slug: '',
          level: 1,
          parentId: null,
          isActive: true,
          sortOrder: 0,
          latitude: undefined,
          longitude: undefined,
        });
        reload(); // Refresh the current view
      } else if (currentLocation) {
        const payload: Partial<LocationInput> = {
          name: locationData.name,
          slug: locationData.slug,
          isActive: locationData.isActive,
        };
        
        await dispatch(updateLocation({ id: currentLocation.id, data: payload })).unwrap();
        showSnackbar('Location updated successfully', 'success');
        setOpenDialog(false);
        reload();
      }
    } catch (error: any) {
      showSnackbar(error?.message || 'Failed to save location', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveMultiple = async () => {
    const validLocations = multipleLocations.filter(location => location.trim() !== "");
    
    if (validLocations.length === 0) {
      showSnackbar('Please enter at least one location name', 'error');
      return;
    }

    setLoading(true);
    try {
      let parentId: number | null = null;
      
      switch (level) {
        case 2: parentId = selectedL1?.id || null; break;
        case 3: parentId = selectedL2?.id || null; break;
        case 4: parentId = selectedL3?.id || null; break;
      }

      const payloads: LocationInput[] = validLocations.map(locationName => ({
        name: locationName.trim(),
        slug: generateSlug(locationName.trim()),
        level: level,
        parentId: parentId,
        isActive: true,
        sortOrder: 0,
      }));

      await dispatch(bulkCreateLocations(payloads)).unwrap();
      showSnackbar(`${validLocations.length} ${getLevelLabel(level).toLowerCase()}s created successfully`, 'success');
      setOpenMultipleDialog(false);
      setMultipleLocations([""]);
      reload(); // Refresh current view
    } catch (error: any) {
      showSnackbar(error?.message || 'Failed to create locations', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteConfirm = async () => {
    setLoading(true);
    try {
      if (isBulkDelete) {
        await dispatch(bulkDeleteLocations(selectedRows)).unwrap();
        showSnackbar(`${selectedRows.length} locations deleted successfully`, 'success');
        setUndoLocationId(null);
        setSelectedRows([]);
      } else if (locationToDelete) {
        await dispatch(deleteLocation(locationToDelete.id)).unwrap();
        showSnackbar(`Location "${locationToDelete.name}" deleted successfully`, 'success');
        setUndoLocationId(locationToDelete.id);
      }
      reload(); // Refresh current view
    } catch (error: any) {
      showSnackbar(error?.message || 'Failed to delete location(s)', 'error');
    } finally {
      setLoading(false);
      setOpenDeleteDialog(false);
      setLocationToDelete(null);
      setIsBulkDelete(false);
    }
  };

  const handleCreateMultiple = () => {
    setMultipleLocations([""]);
    setOpenMultipleDialog(true);
  };

  const handleAddLocationField = () => {
    setMultipleLocations([...multipleLocations, ""]);
  };

  const handleRemoveLocationField = (index: number) => {
    if (multipleLocations.length > 1) {
      const newLocations = multipleLocations.filter((_, i) => i !== index);
      setMultipleLocations(newLocations);
    }
  };

  const handleLocationNameChange = (index: number, value: string) => {
    const newLocations = [...multipleLocations];
    newLocations[index] = value;
    setMultipleLocations(newLocations);
  };

  const handleEdit = (location: Location) => {
    setDialogMode('edit');
    setLocationData({
      name: location.name,
      slug: location.slug,
      level: location.level,
      parentId: location.parentId || null,
      isActive: location.isActive,
      sortOrder: location.sortOrder,
      latitude: location.latitude,
      longitude: location.longitude,
    });
    setCurrentLocation(location);
    setOpenDialog(true);
  };

  const handleDeleteClick = (location: Location) => {
    setLocationToDelete(location);
    setIsBulkDelete(false);
    setOpenDeleteDialog(true);
  };

  const handleBulkDeleteClick = () => {
    setIsBulkDelete(true);
    setOpenDeleteDialog(true);
  };

  const handleToggleActive = async (id: number, active: boolean) => {
    try {
      // Optimistically update UI
      setRows(prev =>
        prev.map(row =>
          row.id === id ? { ...row, isActive: active } : row
        )
      );
      
      await dispatch(activateDeactivateLocation({ id, isActive: active })).unwrap();
      showSnackbar(`Location ${active ? 'activated' : 'deactivated'} successfully`, 'success');
    } catch (error: any) {
      // Revert on error
      setRows(prevRows => 
        prevRows.map(row => 
          row.id === id ? { ...row, isActive: !active } : row
        )
      );
      showSnackbar(error?.message || 'Failed to update status', 'error');
    }
  };

  const handleRowClick = (location: Location) => {
    // Don't navigate if clicking on Level 4 (City)
    if (location.level === 4) return;
    
    switch (level) {
      case 1:
        setSelectedL1(location);
        setLevel(2);
        setPage(0);
        loadLevel2(location.id);
        break;
      case 2:
        setSelectedL2(location);
        setLevel(3);
        setPage(0);
        loadLevel3(location.id);
        break;
      case 3:
        setSelectedL3(location);
        setLevel(4);
        setPage(0);
        loadLevel4(location.id);
        break;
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
        
        await dispatch(bulkActivateDeactivateLocations({ 
          ids: selectedRows, 
          active: newActive 
        })).unwrap();
        
        showSnackbar(`${selectedRows.length} locations ${bulkAction}d successfully`, 'success');
      } catch (error: any) {
        showSnackbar(error?.message || `Failed to ${bulkAction} locations`, 'error');
        reload();
      } finally {
        setLoading(false);
        setBulkAction('');
        setSelectedRows([]);
      }
    }
  };

  // Handle drag and drop reordering
  const handleReorder = async (newRows: Location[]) => {
    const updatedRows = newRows.map((item, index) => ({
      ...item,
      sortOrder: index
    }));
    
    // Update local state immediately
    setRows(updatedRows);
    
    try {
      const ids = updatedRows.map(item => item.id);
      await dispatch(reorderLocations(ids)).unwrap();
      showSnackbar('Location order updated successfully', 'success');
    } catch (error: any) {
      showSnackbar(error?.message || 'Failed to update location order', 'error');
      reload();
    }
  };

  // Handle change parent
  // In your LocationMaster.tsx or wherever you're calling handleChangeParent:
const handleChangeParent = async (childId: number, parentId: number | null) => {
  setLoading(true);
  try {
    console.log('Starting parent change using new endpoint:', { childId, parentId });
    
    // Find the child location
    const childLocation = rows.find(loc => loc.id === childId);
    if (!childLocation) {
      throw new Error('Location not found in current rows');
    }
    
 
    
    // Call the NEW changeLocationParent thunk instead of updateLocation
    const result = await dispatch(changeLocationParent({ 
      id: childId, 
      parentId: parentId 
    })).unwrap();
    
    console.log('Change parent successful:', result);
    
    // Show success message
    const parentName = parentId ? 
      allLocations.find(l => l.id === parentId)?.name || 'Unknown' : 
      'Top Level';
    
    showSnackbar(
      `"${childLocation.name}" parent changed to "${parentName}"`, 
      'success'
    );
    
    // Reload the data with a small delay
    setTimeout(() => {
      reload();
    }, 500);
    
  } catch (error: any) {
    console.error('Error changing parent:', error);
    
    // Extract meaningful error message
    let errorMessage = 'Failed to update parent';
    
    if (error?.message) {
      errorMessage = error.message;
    } else if (error?.payload) {
      errorMessage = error.payload;
    } else if (typeof error === 'string') {
      errorMessage = error;
    }
    
    showSnackbar(errorMessage, 'error');
  } finally {
    setLoading(false);
  }
};
  // Load all locations for parent selection
  const loadAllLocations = useCallback(async () => {
    try {
      const level1 = await dispatch(fetchAdminLocations({ level: 1 })).unwrap();
      let allLocs: Location[] = [...level1];
      
      // Load level 2 for each level 1
      for (const loc of level1) {
        try {
          const level2 = await dispatch(fetchAdminLocations({ parentId: loc.id })).unwrap();
          allLocs = [...allLocs, ...level2];
          
          // Load level 3 for each level 2
          for (const subLoc of level2) {
            try {
              const level3 = await dispatch(fetchAdminLocations({ parentId: subLoc.id })).unwrap();
              allLocs = [...allLocs, ...level3];
            } catch (error) {
              // Silently fail for level 3
            }
          }
        } catch (error) {
          // Silently fail for level 2
        }
      }
      
      setAllLocations(allLocs);
      setAvailableParents(allLocs.filter(loc => loc.level === level - 1));
    } catch (error) {
      // Don't show error for this background load
    }
  }, [dispatch, level]);

  useEffect(() => {
    loadAllLocations();
  }, [loadAllLocations]);

  // Reset pagination when search query changes
  useEffect(() => {
    setPage(0);
  }, [searchQuery]);

  // Back button handler
  const handleBackClick = () => {
    switch (level) {
      case 2:
        setLevel(1);
        setSelectedL1(null);
        setSelectedL2(null);
        setSelectedL3(null);
        setPage(0);
        loadLevel1();
        break;
      case 3:
        setLevel(2);
        setSelectedL2(null);
        setSelectedL3(null);
        setPage(0);
        if (selectedL1) loadLevel2(selectedL1.id);
        break;
      case 4:
        setLevel(3);
        setSelectedL3(null);
        setPage(0);
        if (selectedL2) loadLevel3(selectedL2.id);
        break;
    }
  };

  // Fixed snackbar component
  const renderSnackbar = () => (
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
  );

  return (
    <Box sx={{ p: 3, height: '100vh', display: 'flex', flexDirection: 'column', gap: 2 }}>
      {/* Undo Snackbar */}
      {undoLocationId && (
        <Snackbar
          open={true}
          autoHideDuration={6000}
          onClose={() => setUndoLocationId(null)}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        >
          <Alert
            severity="info"
            action={
              <Button color="inherit" size="small" onClick={() => setUndoLocationId(null)}>
                UNDO
              </Button>
            }
          >
            Location deleted. Click undo to restore.
          </Alert>
        </Snackbar>
      )}

      {/* Breadcrumb Navigation */}
      <BreadcrumbNavigation
        level={level}
        selectedL1={selectedL1}
        selectedL2={selectedL2}
        selectedL3={selectedL3}
        onLevelClick={(newLevel) => {
          if (newLevel === 1) {
            setLevel(1);
            setSelectedL1(null);
            setSelectedL2(null);
            setSelectedL3(null);
            loadLevel1();
          } else if (newLevel === 2 && selectedL1) {
            setLevel(2);
            setSelectedL2(null);
            setSelectedL3(null);
            loadLevel2(selectedL1.id);
          } else if (newLevel === 3 && selectedL2) {
            setLevel(3);
            setSelectedL3(null);
            loadLevel3(selectedL2.id);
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
            onClick={handleBackClick}
            disabled={loading}
            sx={{ alignSelf: 'flex-start' }}
          >
            Back to {getLevelLabel(level - 1)}
          </Button>
        </Fade>
      )}

      {/* Location List Table */}
      <LocationListTable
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
        allLocations={allLocations}
      />

      {/* Dialogs */}
      <CreateEditLocationDialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        dialogMode={dialogMode}
        locationData={locationData}
        onLocationDataChange={setLocationData}
        level={level}
        selectedParent={level === 2 ? selectedL1 : level === 3 ? selectedL2 : selectedL3}
        selectedL1={selectedL1}
        selectedL2={selectedL2}
        selectedL3={selectedL3}
        currentLocation={currentLocation}
        onSave={handleSave}
        loading={loading}
        availableParents={availableParents}
      />

      <MultipleLocationDialog
        open={openMultipleDialog}
        onClose={() => setOpenMultipleDialog(false)}
        multipleLocations={multipleLocations}
        onAddLocationField={handleAddLocationField}
        onRemoveLocationField={handleRemoveLocationField}
        onLocationNameChange={handleLocationNameChange}
        level={level}
        selectedParent={level === 2 ? selectedL1 : level === 3 ? selectedL2 : selectedL3}
        onSave={handleSaveMultiple}
        loading={loading}
      />

      <DeleteConfirmLocationDialog
        open={openDeleteDialog}
        onClose={() => setOpenDeleteDialog(false)}
        isBulkDelete={isBulkDelete}
        locationToDelete={locationToDelete}
        selectedRowsCount={selectedRows.length}
        onConfirm={handleDeleteConfirm}
        loading={loading}
      />

      {/* Global Snackbar */}
      {renderSnackbar()}
    </Box>
  );
}