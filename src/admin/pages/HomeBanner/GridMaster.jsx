import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  Container,
  Box,
  Typography,
  Button,
  Paper,
  Grid,
  Alert,
  Snackbar,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip,
  LinearProgress,
  Fade,
  Zoom,
} from "@mui/material";
import { 
  Add as AddIcon, 
  GridView as GridIcon, // ✅ Already imported as GridIcon
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  DeleteForever as DeleteForeverIcon,
  SelectAll as SelectAllIcon,
  ClearAll as ClearAllIcon,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import GridListTable from "./GridListTable";
import GridDialog from "./GridDialog";
import {
  fetchAdminHomeBanners,
  bulkActivateHomeBanners,
  bulkDeactivateHomeBanners,
  bulkDeleteHomeBanners,
  clearError,
} from "../../../Redux Toolkit/Admin/HomeBannerSlice";

const GridMaster = () => {
  const dispatch = useDispatch();
  const { banners, loading, error } = useSelector((state) => state.homeBanner);

  const [openDialog, setOpenDialog] = useState(false);
  const [selectedBanner, setSelectedBanner] = useState(null);
  const [selectedRows, setSelectedRows] = useState([]);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [bulkDeleteConfirmOpen, setBulkDeleteConfirmOpen] = useState(false);
  const [bannerToDelete, setBannerToDelete] = useState(null);
  const [showBulkActions, setShowBulkActions] = useState(false);

  const [notification, setNotification] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  // -------------------------------
  // DATA FETCHING WITH OPTIMIZATION
  // -------------------------------
  useEffect(() => {
    const fetchData = async () => {
      try {
        await dispatch(fetchAdminHomeBanners()).unwrap();
      } catch (err) {
        showNotification(err || "Failed to fetch banners", "error");
      }
    };
    
    fetchData();
  }, [dispatch]);

  useEffect(() => {
    if (error) {
      showNotification(error, "error");
      dispatch(clearError());
    }
  }, [error, dispatch]);

  // Show/hide bulk actions based on selection
  useEffect(() => {
    setShowBulkActions(selectedRows.length > 0);
  }, [selectedRows]);

  // -------------------------------
  // MEMOIZED VALUES
  // -------------------------------
  const activeCount = useMemo(() => 
    banners.filter((b) => b.active).length, 
    [banners]
  );

  const inactiveCount = useMemo(() => 
    banners.length - activeCount, 
    [banners, activeCount]
  );

  const selectedCount = useMemo(() => 
    selectedRows.length, 
    [selectedRows]
  );

  // Calculate selection statistics
  const selectedActiveCount = useMemo(() => {
    return banners.filter(b => selectedRows.includes(b.id) && b.active).length;
  }, [banners, selectedRows]);

  const selectedInactiveCount = useMemo(() => {
    return selectedRows.length - selectedActiveCount;
  }, [selectedRows, selectedActiveCount]);

  // -------------------------------
  // OPTIMIZED HANDLERS
  // -------------------------------
  const handleOpenDialog = useCallback((banner = null) => {
    setSelectedBanner(banner);
    setOpenDialog(true);
  }, []);

  const handleCloseDialog = useCallback((refresh = false) => {
    setOpenDialog(false);
    setSelectedBanner(null);
    if (refresh) {
      dispatch(fetchAdminHomeBanners());
      showNotification(
        `Grid item ${selectedBanner ? "updated" : "created"} successfully!`,
        "success"
      );
    }
  }, [dispatch, selectedBanner]);

  const handleDelete = useCallback((banner) => {
    setBannerToDelete(banner);
    setDeleteConfirmOpen(true);
  }, []);

  const confirmDelete = useCallback(async () => {
    try {
      await dispatch(bulkDeleteHomeBanners([bannerToDelete.id])).unwrap();
      showNotification("Grid item deleted successfully!", "success");
      setDeleteConfirmOpen(false);
      setBannerToDelete(null);
      dispatch(fetchAdminHomeBanners());
    } catch (err) {
      showNotification(err || "Failed to delete grid item", "error");
    }
  }, [dispatch, bannerToDelete]);

  const handleBulkActivate = useCallback(async () => {
    if (selectedRows.length === 0) return;
    
    try {
      await dispatch(bulkActivateHomeBanners(selectedRows)).unwrap();
      showNotification(
        `${selectedRows.length} grid item(s) activated successfully!`,
        "success"
      );
      setSelectedRows([]);
      dispatch(fetchAdminHomeBanners());
    } catch (err) {
      showNotification(err || "Failed to activate grid items", "error");
    }
  }, [dispatch, selectedRows]);

  const handleBulkDeactivate = useCallback(async () => {
    if (selectedRows.length === 0) return;
    
    try {
      await dispatch(bulkDeactivateHomeBanners(selectedRows)).unwrap();
      showNotification(
        `${selectedRows.length} grid item(s) deactivated successfully!`,
        "success"
      );
      setSelectedRows([]);
      dispatch(fetchAdminHomeBanners());
    } catch (err) {
      showNotification(err || "Failed to deactivate grid items", "error");
    }
  }, [dispatch, selectedRows]);

  const handleBulkDelete = useCallback(() => {
    if (selectedRows.length > 0) {
      setBulkDeleteConfirmOpen(true);
    }
  }, [selectedRows]);

  const confirmBulkDelete = useCallback(async () => {
    try {
      await dispatch(bulkDeleteHomeBanners(selectedRows)).unwrap();
      showNotification(
        `${selectedRows.length} grid item(s) deleted successfully!`,
        "success"
      );
      setSelectedRows([]);
      setBulkDeleteConfirmOpen(false);
      dispatch(fetchAdminHomeBanners());
    } catch (err) {
      showNotification(err || "Failed to delete grid items", "error");
    }
  }, [dispatch, selectedRows]);

  const showNotification = useCallback((message, severity) => {
    setNotification({
      open: true,
      message,
      severity,
    });
  }, []);

  const handleNotificationClose = useCallback(() => {
    setNotification(prev => ({ ...prev, open: false }));
  }, []);

  const clearSelection = useCallback(() => {
    setSelectedRows([]);
  }, []);

  const selectAll = useCallback(() => {
    setSelectedRows(banners.map(b => b.id));
  }, [banners]);

  return (
    <Container maxWidth="xl" sx={{ py: 3 }}>
      {/* Global Loading Indicator */}
      {loading && (
        <LinearProgress 
          sx={{ 
            position: "fixed", 
            top: 0, 
            left: 0, 
            right: 0, 
            zIndex: 9999 
          }} 
        />
      )}

      {/* Header */}
      <Box sx={{ mb: 3 }}>
        <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
          <Box display="flex" alignItems="center" gap={2}>
            {/* ✅ FIXED: Changed GridView to GridIcon */}
            <GridIcon sx={{ fontSize: 32, color: "primary.main" }} />
            <Box>
              <Typography variant="h5" fontWeight="bold">
                Grid Management
              </Typography>
              <Typography variant="caption" color="text.secondary">
                2×3 Homepage Grid Layout
              </Typography>
            </Box>
          </Box>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => handleOpenDialog()}
            disabled={loading}
            size="medium"
            sx={{ borderRadius: 2 }}
          >
            Add Grid Item
          </Button>
        </Box>
        
        {/* Statistics */}
        <Paper elevation={0} variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
          <Grid container spacing={2}>
            <Grid item xs={6} sm={3}>
              <Box textAlign="center">
                <Typography variant="h4" fontWeight="bold" color="primary">
                  {banners.length}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Total Items
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={6} sm={3}>
              <Box textAlign="center">
                <Typography variant="h4" fontWeight="bold" color="success.main">
                  {activeCount}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Active
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={6} sm={3}>
              <Box textAlign="center">
                <Typography variant="h4" fontWeight="bold" color="text.secondary">
                  {inactiveCount}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Inactive
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={6} sm={3}>
              <Box textAlign="center">
                <Typography variant="h4" fontWeight="bold" color="info.main">
                  1-{banners.length}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Positions
                </Typography>
              </Box>
            </Grid>
          </Grid>
        </Paper>
      </Box>

      {/* Professional Bulk Actions Bar */}
      <Fade in={showBulkActions}>
        <Paper 
          elevation={3}
          sx={{ 
            position: 'sticky',
            top: 10,
            mb: 2,
            zIndex: 100,
            border: '1px solid',
            borderColor: 'primary.light',
            borderRadius: 2,
            overflow: 'hidden',
            boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
          }}
        >
          <Box sx={{ 
            p: 2, 
            backgroundColor: 'primary.50',
            borderBottom: '1px solid',
            borderColor: 'primary.100',
          }}>
            <Box display="flex" alignItems="center" justifyContent="space-between">
              <Box display="flex" alignItems="center" gap={2}>
                <Box sx={{ 
                  bgcolor: 'primary.main', 
                  color: 'white',
                  width: 32,
                  height: 32,
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 'bold',
                }}>
                  {selectedCount}
                </Box>
                <Box>
                  <Typography variant="subtitle1" fontWeight="medium">
                    {selectedCount} Item{selectedCount !== 1 ? 's' : ''} Selected
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {selectedActiveCount} active • {selectedInactiveCount} inactive
                  </Typography>
                </Box>
              </Box>
              
              <Box display="flex" gap={1}>
                <Button
                  size="small"
                  variant="outlined"
                  color="success"
                  startIcon={<CheckCircleIcon />}
                  onClick={handleBulkActivate}
                  disabled={loading || selectedActiveCount === selectedRows.length}
                  sx={{ 
                    borderRadius: 1.5,
                    textTransform: 'none',
                    fontWeight: 500,
                  }}
                >
                  Activate
                </Button>
                <Button
                  size="small"
                  variant="outlined"
                  color="warning"
                  startIcon={<CancelIcon />}
                  onClick={handleBulkDeactivate}
                  disabled={loading || selectedInactiveCount === selectedRows.length}
                  sx={{ 
                    borderRadius: 1.5,
                    textTransform: 'none',
                    fontWeight: 500,
                  }}
                >
                  Deactivate
                </Button>
                <Button
                  size="small"
                  variant="contained"
                  color="error"
                  startIcon={<DeleteForeverIcon />}
                  onClick={handleBulkDelete}
                  disabled={loading}
                  sx={{ 
                    borderRadius: 1.5,
                    textTransform: 'none',
                    fontWeight: 500,
                    boxShadow: 1,
                  }}
                >
                  Delete
                </Button>
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<ClearAllIcon />}
                  onClick={clearSelection}
                  sx={{ 
                    borderRadius: 1.5,
                    textTransform: 'none',
                    fontWeight: 500,
                  }}
                >
                  Clear
                </Button>
              </Box>
            </Box>
          </Box>
          
          {/* Quick selection options */}
          <Box sx={{ 
            p: 1.5, 
            bgcolor: 'grey.50',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}>
            <Typography variant="caption" color="text.secondary">
              Bulk operations will affect all selected items
            </Typography>
            <Button
              size="small"
              variant="text"
              startIcon={<SelectAllIcon />}
              onClick={selectAll}
              sx={{ 
                textTransform: 'none',
                fontSize: '0.75rem',
              }}
            >
              Select All
            </Button>
          </Box>
        </Paper>
      </Fade>

      {/* Selection Hint */}
      {!showBulkActions && selectedRows.length === 0 && banners.length > 0 && (
        <Box sx={{ textAlign: 'center', mb: 2 }}>
          <Typography variant="caption" color="text.secondary">
            Select items to enable bulk operations
          </Typography>
        </Box>
      )}

      {/* Main Table */}
      <GridListTable
        banners={banners}
        loading={loading}
        onEdit={handleOpenDialog}
        onDelete={handleDelete}
        selectedRows={selectedRows}
        onSelectionChange={setSelectedRows}
      />

      {/* Dialogs */}
      <GridDialog
        open={openDialog}
        onClose={handleCloseDialog}
        banner={selectedBanner}
      />

      {/* Single Delete Confirmation */}
      <Dialog
        open={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { borderRadius: 2 } }}
      >
        <DialogTitle sx={{ pb: 1 }}>
          <Typography variant="h6">Confirm Delete</Typography>
        </DialogTitle>
        <DialogContent>
          <Alert severity="warning" sx={{ mb: 2 }}>
            This action cannot be undone
          </Alert>
          <Typography>
            Are you sure you want to delete grid item for "
            {bannerToDelete?.categoryName}"?
          </Typography>
          <Typography variant="body2" color="text.secondary" mt={1}>
            This will permanently remove the item and all associated images.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2, pt: 0 }}>
          <Button 
            onClick={() => setDeleteConfirmOpen(false)}
            sx={{ borderRadius: 1.5 }}
          >
            Cancel
          </Button>
          <Button
            onClick={confirmDelete}
            color="error"
            variant="contained"
            disabled={loading}
            sx={{ borderRadius: 1.5 }}
          >
            Delete Item
          </Button>
        </DialogActions>
      </Dialog>

      {/* Bulk Delete Confirmation */}
      <Dialog
        open={bulkDeleteConfirmOpen}
        onClose={() => setBulkDeleteConfirmOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { borderRadius: 2 } }}
      >
        <DialogTitle sx={{ pb: 1 }}>
          <Typography variant="h6">Confirm Bulk Delete</Typography>
        </DialogTitle>
        <DialogContent>
          <Alert severity="error" sx={{ mb: 2 }}>
            <Typography fontWeight="bold">
              Warning: {selectedCount} items will be permanently deleted
            </Typography>
          </Alert>
          <Typography>
            Are you sure you want to delete {selectedCount} selected grid items?
          </Typography>
          <Typography variant="body2" color="text.secondary" mt={1}>
            This action cannot be undone and will permanently delete all associated images.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2, pt: 0 }}>
          <Button 
            onClick={() => setBulkDeleteConfirmOpen(false)}
            sx={{ borderRadius: 1.5 }}
          >
            Cancel
          </Button>
          <Button
            onClick={confirmBulkDelete}
            color="error"
            variant="contained"
            disabled={loading}
            startIcon={<DeleteForeverIcon />}
            sx={{ borderRadius: 1.5 }}
          >
            Delete {selectedCount} Items
          </Button>
        </DialogActions>
      </Dialog>

      {/* Notification Snackbar */}
      <Snackbar
        open={notification.open}
        autoHideDuration={4000}
        onClose={handleNotificationClose}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
        TransitionComponent={Zoom}
      >
        <Alert
          onClose={handleNotificationClose}
          severity={notification.severity}
          sx={{ 
            width: "100%",
            borderRadius: 1.5,
            alignItems: 'center',
          }}
          variant="filled"
          elevation={6}
        >
          <Typography fontWeight="medium">
            {notification.message}
          </Typography>
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default GridMaster;