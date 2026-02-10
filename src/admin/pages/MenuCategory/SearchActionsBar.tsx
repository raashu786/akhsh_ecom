import React, { useState, useEffect } from "react";
import {
  Paper,
  TextField,
  Grid,
  Stack,
  Box,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  IconButton,
  Tooltip,
  InputAdornment,
  Fade,
  Checkbox,
  TablePagination,
  Alert,
  Snackbar,
  CircularProgress,
} from "@mui/material";
import {
  Search as SearchIcon,
  Delete as DeleteIcon,
  Refresh as RefreshIcon,
  Add as AddIcon,
  CheckBox as CheckBoxIcon,
  CheckBoxOutlineBlank as CheckBoxOutlineBlankIcon,
} from "@mui/icons-material";

interface SearchActionsBarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedRows: number[];
  onSelectedRowsChange: (ids: number[]) => void;
  bulkAction: string;
  onBulkActionChange: (action: string) => void;
  onBulkAction: () => void;
  onRefresh: () => void;
  onCreateMultiple: () => void;
  loading: boolean;
  itemCount: number;
  totalRows: number;
  rows: any[];
  page: number;
  rowsPerPage: number;
  onPageChange: (page: number) => void;
  onRowsPerPageChange: (rowsPerPage: number) => void;
}

const SearchActionsBar: React.FC<SearchActionsBarProps> = ({
  searchQuery,
  onSearchChange,
  selectedRows,
  onSelectedRowsChange,
  bulkAction,
  onBulkActionChange,
  onBulkAction,
  onRefresh,
  onCreateMultiple,
  loading,
  itemCount,
  totalRows,
  rows,
  page,
  rowsPerPage,
  onPageChange,
  onRowsPerPageChange,
}) => {
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success" as "success" | "error" | "info" | "warning",
  });
  const [processingBulkAction, setProcessingBulkAction] = useState(false);

  // Handle select all/none
  const handleSelectAllClick = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.checked) {
      const allIds = rows.map((row) => row.id);
      onSelectedRowsChange(allIds);
    } else {
      onSelectedRowsChange([]);
    }
  };

  // Check if all rows on current page are selected
  const isAllSelected = rows.length > 0 && selectedRows.length === rows.length;

  // Show selection info
  const selectionText = selectedRows.length > 0 
    ? `${selectedRows.length} of ${totalRows} selected`
    : `${totalRows} items total`;

  // Enhanced bulk action handler
  const handleBulkActionClick = async () => {
    if (!bulkAction || selectedRows.length === 0) return;
    
    setProcessingBulkAction(true);
    try {
      await onBulkAction();
      setSnackbar({
        open: true,
        message: `${bulkAction} action applied to ${selectedRows.length} items`,
        severity: "success",
      });
      // Clear selection after successful action
      onSelectedRowsChange([]);
      onBulkActionChange("");
    } catch (error) {
      setSnackbar({
        open: true,
        message: "Failed to apply bulk action",
        severity: "error",
      });
    } finally {
      setProcessingBulkAction(false);
    }
  };

  return (
    <>
      <Paper elevation={1} sx={{ p: 2, mb: 2 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              placeholder={`Search ${itemCount} menus...`}
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
                endAdornment: searchQuery && (
                  <InputAdornment position="end">
                    <IconButton size="small" onClick={() => onSearchChange('')}>
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </InputAdornment>
                ),
              }}
              size="small"
            />
          </Grid>
          
          <Grid item xs={12} md={8}>
            <Stack direction="row" spacing={2} justifyContent="flex-end" alignItems="center">
              {/* Selection Info */}
              <Fade in={selectedRows.length > 0}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Checkbox
                    indeterminate={selectedRows.length > 0 && selectedRows.length < rows.length}
                    checked={isAllSelected}
                    onChange={handleSelectAllClick}
                    icon={<CheckBoxOutlineBlankIcon />}
                    checkedIcon={<CheckBoxIcon />}
                    size="small"
                  />
                  <Typography variant="body2" color="text.secondary">
                    {selectionText}
                  </Typography>
                </Box>
              </Fade>

              {/* Bulk Actions */}
              <Fade in={selectedRows.length > 0}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <FormControl size="small" sx={{ minWidth: 140 }}>
                    <InputLabel>Bulk Actions</InputLabel>
                    <Select
                      value={bulkAction}
                      onChange={(e) => onBulkActionChange(e.target.value)}
                      label="Bulk Actions"
                      size="small"
                    >
                      <MenuItem value="activate">
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'success.main' }} />
                          <span>Activate</span>
                        </Box>
                      </MenuItem>
                      <MenuItem value="deactivate">
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'warning.main' }} />
                          <span>Deactivate</span>
                        </Box>
                      </MenuItem>
                      <MenuItem value="delete">
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <DeleteIcon fontSize="small" color="error" />
                          <span>Delete</span>
                        </Box>
                      </MenuItem>
                    </Select>
                  </FormControl>
                  <Button
                    size="small"
                    variant="contained"
                    onClick={handleBulkActionClick}
                    disabled={!bulkAction || loading || processingBulkAction}
                    startIcon={processingBulkAction ? <CircularProgress size={16} /> : null}
                    color={
                      bulkAction === "delete" ? "error" :
                      bulkAction === "deactivate" ? "warning" : "success"
                    }
                  >
                    {processingBulkAction ? "Processing..." : "Apply"}
                  </Button>
                </Box>
              </Fade>

              {/* Action Buttons */}
              <Tooltip title="Refresh">
                <IconButton onClick={onRefresh} disabled={loading}>
                  <RefreshIcon />
                </IconButton>
              </Tooltip>
              
              <Button
                variant="contained"
                onClick={onCreateMultiple}
                disabled={loading}
                startIcon={<AddIcon />}
                sx={{ minWidth: 150 }}
              >
                Add Multiple
              </Button>
            </Stack>
          </Grid>
        </Grid>

        {/* Pagination */}
        <Box sx={{ mt: 2 }}>
          <TablePagination
            component="div"
            count={totalRows}
            page={page}
            onPageChange={(_, newPage) => onPageChange(newPage)}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={(e) => onRowsPerPageChange(parseInt(e.target.value, 10))}
            rowsPerPageOptions={[5, 10, 25, 50]}
            labelRowsPerPage="Items per page:"
            labelDisplayedRows={({ from, to, count }) =>
              `${from}-${to} of ${count !== -1 ? count : `more than ${to}`}`
            }
          />
        </Box>
      </Paper>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert 
          severity={snackbar.severity}
          onClose={() => setSnackbar({ ...snackbar, open: false })}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
};

export default SearchActionsBar;