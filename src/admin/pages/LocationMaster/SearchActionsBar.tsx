import React, { useState } from 'react';
import {
  Box,
  TextField,
  Button,
  IconButton,
  Tooltip,
  Chip,
  Stack,
  Menu,
  MenuItem,
  Typography,
  InputAdornment,
  Divider,
  Select,
  FormControl,
  InputLabel,
  SelectChangeEvent,
} from '@mui/material';
import {
  Search as SearchIcon,
  Clear as ClearIcon,
  Add as AddIcon,
  FilterList as FilterListIcon,
  Sort as SortIcon,
  Delete as DeleteIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  MoreVert as MoreVertIcon,
  Refresh as RefreshIcon,
  CloudUpload as CloudUploadIcon,
  Download as DownloadIcon,
  ChevronRight
} from '@mui/icons-material';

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
  const [filterAnchorEl, setFilterAnchorEl] = useState<null | HTMLElement>(null);
  const [actionAnchorEl, setActionAnchorEl] = useState<null | HTMLElement>(null);

  const handleFilterClick = (event: React.MouseEvent<HTMLElement>) => {
    setFilterAnchorEl(event.currentTarget);
  };

  const handleFilterClose = () => {
    setFilterAnchorEl(null);
  };

  const handleActionClick = (event: React.MouseEvent<HTMLElement>) => {
    setActionAnchorEl(event.currentTarget);
  };

  const handleActionClose = () => {
    setActionAnchorEl(null);
  };

  const handleBulkActionSelect = (action: string) => {
    onBulkActionChange(action);
    handleActionClose();
  };

  const clearSelection = () => {
    onSelectedRowsChange([]);
    onBulkActionChange('');
  };

  // Calculate displayed range
  const startIndex = page * rowsPerPage + 1;
  const endIndex = Math.min((page + 1) * rowsPerPage, totalRows);

  return (
    <Box sx={{ 
      p: 2, 
      bgcolor: 'background.paper', 
      borderRadius: 1,
      border: '1px solid',
      borderColor: 'divider',
      mb: 2,
    }}>
      {/* Top Row: Search and Actions */}
      <Box sx={{ 
        display: 'flex', 
        flexDirection: { xs: 'column', md: 'row' }, 
        gap: 2,
        alignItems: { xs: 'stretch', md: 'center' },
        mb: 2,
      }}>
        {/* Left: Search and Info */}
        <Box sx={{ 
          flex: 1, 
          display: 'flex', 
          alignItems: 'center', 
          gap: 2,
          flexWrap: 'wrap',
        }}>
          {/* Search Box */}
          <TextField
            size="small"
            placeholder="Search..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            sx={{ width: { xs: '100%', sm: 250 } }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" />
                </InputAdornment>
              ),
              endAdornment: searchQuery && (
                <InputAdornment position="end">
                  <IconButton
                    size="small"
                    onClick={() => onSearchChange('')}
                    edge="end"
                  >
                    <ClearIcon fontSize="small" />
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />

          {/* Item Count */}
          <Chip
            label={`${itemCount} of ${totalRows}`}
            size="small"
            color="info"
            variant="outlined"
          />

          {/* Selected Count */}
          {selectedRows.length > 0 && (
            <Chip
              label={`${selectedRows.length} selected`}
              size="small"
              color="primary"
              onDelete={clearSelection}
              deleteIcon={<ClearIcon />}
            />
          )}
        </Box>

        {/* Right: Action Buttons */}
        <Box sx={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: 1,
          justifyContent: { xs: 'flex-start', md: 'flex-end' },
        }}>
          {/* Refresh */}
          <Tooltip title="Refresh">
            <IconButton
              size="small"
              onClick={onRefresh}
              disabled={loading}
            >
              <RefreshIcon />
            </IconButton>
          </Tooltip>

          {/* Create Single */}
          

          {/* Create Multiple */}
          <Button
            variant="outlined"
            size="small"
            startIcon={<CloudUploadIcon />}
            onClick={onCreateMultiple}
            disabled={loading}
          >
             Add
          </Button>

          {/* More Actions */}
          <IconButton
            size="small"
            onClick={handleActionClick}
            disabled={loading}
          >
            <MoreVertIcon />
          </IconButton>
        </Box>
      </Box>

      {/* Bottom Row: Bulk Actions and Pagination */}
      <Box sx={{ 
        display: 'flex', 
        flexDirection: { xs: 'column', sm: 'row' }, 
        gap: 2,
        alignItems: { xs: 'stretch', sm: 'center' },
        justifyContent: 'space-between',
      }}>
        {/* Bulk Actions */}
        {(selectedRows.length > 0 || bulkAction) && (
          <Box sx={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: 1,
            flexWrap: 'wrap',
          }}>
            <Typography variant="body2" color="text.secondary">
              Bulk Actions:
            </Typography>
            
            <Stack direction="row" spacing={1}>
              <Button
                size="small"
                variant="outlined"
                startIcon={<CheckCircleIcon />}
                onClick={() => handleBulkActionSelect('activate')}
                color="success"
                disabled={loading}
              >
                Activate
              </Button>
              
              <Button
                size="small"
                variant="outlined"
                startIcon={<CancelIcon />}
                onClick={() => handleBulkActionSelect('deactivate')}
                color="warning"
                disabled={loading}
              >
                Deactivate
              </Button>
              
              <Button
                size="small"
                variant="outlined"
                startIcon={<DeleteIcon />}
                onClick={() => handleBulkActionSelect('delete')}
                color="error"
                disabled={loading}
              >
                Delete
              </Button>

              {bulkAction && (
                <Button
                  size="small"
                  variant="contained"
                  onClick={onBulkAction}
                  disabled={loading}
                  sx={{ ml: 1 }}
                >
                  Apply to {selectedRows.length} item{selectedRows.length !== 1 ? 's' : ''}
                </Button>
              )}
            </Stack>
          </Box>
        )}

        {/* Pagination Controls */}
        <Box sx={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: 2,
          justifyContent: { xs: 'flex-start', sm: 'flex-end' },
        }}>
          {/* Rows per page */}
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Rows per page</InputLabel>
            <Select
              value={rowsPerPage}
              label="Rows per page"
              onChange={(e: SelectChangeEvent<number>) => 
                onRowsPerPageChange(e.target.value as number)
              }
              disabled={loading}
            >
              <MenuItem value={5}>5 rows</MenuItem>
              <MenuItem value={10}>10 rows</MenuItem>
              <MenuItem value={25}>25 rows</MenuItem>
              <MenuItem value={50}>50 rows</MenuItem>
            </Select>
          </FormControl>

          {/* Page info */}
          <Typography variant="body2" color="text.secondary">
            {startIndex}-{endIndex} of {totalRows}
          </Typography>

          {/* Page navigation */}
          <Box sx={{ display: 'flex', gap: 0.5 }}>
            <IconButton
              size="small"
              onClick={() => onPageChange(page - 1)}
              disabled={page === 0 || loading}
            >
              <ChevronRight sx={{ transform: 'rotate(180deg)' }} />
            </IconButton>
            
            <IconButton
              size="small"
              onClick={() => onPageChange(page + 1)}
              disabled={endIndex >= totalRows || loading}
            >
              <ChevronRight />
            </IconButton>
          </Box>
        </Box>
      </Box>

      {/* Filter Menu */}
      <Menu
        anchorEl={filterAnchorEl}
        open={Boolean(filterAnchorEl)}
        onClose={handleFilterClose}
      >
        <MenuItem dense>
          <Typography variant="subtitle2" fontWeight={600}>
            Filter Options
          </Typography>
        </MenuItem>
        <Divider />
        <MenuItem>
          <FilterListIcon fontSize="small" sx={{ mr: 1 }} />
          Status: Active
        </MenuItem>
        <MenuItem>
          <FilterListIcon fontSize="small" sx={{ mr: 1 }} />
          Status: Inactive
        </MenuItem>
        <Divider />
        <MenuItem>
          <SortIcon fontSize="small" sx={{ mr: 1 }} />
          Sort by Name
        </MenuItem>
        <MenuItem>
          <SortIcon fontSize="small" sx={{ mr: 1 }} />
          Sort by Date
        </MenuItem>
      </Menu>

      {/* More Actions Menu */}
      <Menu
        anchorEl={actionAnchorEl}
        open={Boolean(actionAnchorEl)}
        onClose={handleActionClose}
      >
        <MenuItem dense>
          <Typography variant="subtitle2" fontWeight={600}>
            More Actions
          </Typography>
        </MenuItem>
        <Divider />
        <MenuItem onClick={() => {/* Export functionality */}}>
          <DownloadIcon fontSize="small" sx={{ mr: 1 }} />
          Export to CSV
        </MenuItem>
        <MenuItem onClick={() => {/* Import functionality */}}>
          <CloudUploadIcon fontSize="small" sx={{ mr: 1 }} />
          Import from File
        </MenuItem>
        <Divider />
        <MenuItem onClick={() => {/* Print functionality */}}>
          <DownloadIcon fontSize="small" sx={{ mr: 1 }} />
          Print List
        </MenuItem>
      </Menu>
    </Box>
  );
};

export default SearchActionsBar;