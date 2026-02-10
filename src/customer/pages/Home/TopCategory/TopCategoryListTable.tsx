// TopCategoryListTable.tsx - WITH HOVER ZOOM
import React, { useState, useEffect } from "react";
import {
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Box,
  Typography,
  Chip,
  IconButton,
  Tooltip,
  Stack,
  Switch,
  CircularProgress,
  Checkbox as MuiCheckbox,
  Badge,
  TextField,
  InputAdornment,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Button,
  Grid,
  Collapse,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  Avatar,
  Modal,
  Fade,
  Backdrop,
} from "@mui/material";
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  DragHandle as DragHandleIcon,
  FilterList as FilterListIcon,
  Search as SearchIcon,
  Clear as ClearIcon,
  Sort as SortIcon,
  Category as CategoryIcon,
  Image as ImageIcon,
  PhotoCamera as PhotoCameraIcon,
  ZoomIn as ZoomInIcon,
} from "@mui/icons-material";
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';

interface TopCategory {
  id: number;
  title: string;
  menuCategoryId: number;
  menuCategoryName: string;
  menuCategoryLevel: number;
  sortOrder: number;
  isActive: boolean;
}

interface TopCategoryListTableProps {
  rows: TopCategory[];
  images: Record<number, string>;
  onEdit: (category: TopCategory) => void;
  onDelete: (category: TopCategory) => void;
  onToggleActive: (id: number, active: boolean) => Promise<void>;
  onReorder: (newRows: TopCategory[]) => void;
  selectedRows: number[];
  onSelectedRowsChange: (ids: number[]) => void;
  loading: boolean;
  onUploadImage?: (id: number, file: File) => Promise<void>;
  onAddNew?: () => void;
}

const TopCategoryListTable: React.FC<TopCategoryListTableProps> = ({
  rows,
  images,
  onEdit,
  onDelete,
  onToggleActive,
  onReorder,
  selectedRows,
  onSelectedRowsChange,
  loading,
  onUploadImage,
  onAddNew,
}) => {
  const [localLoading, setLocalLoading] = useState<number | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [filteredRows, setFilteredRows] = useState<TopCategory[]>(rows);
  const [imageUploadDialog, setImageUploadDialog] = useState<{
    open: boolean;
    categoryId: number | null;
    categoryName: string;
  }>({
    open: false,
    categoryId: null,
    categoryName: '',
  });
  
  const [zoomImageDialog, setZoomImageDialog] = useState<{
    open: boolean;
    imageUrl: string | null;
    title: string;
  }>({
    open: false,
    imageUrl: null,
    title: '',
  });
  
  const [filters, setFilters] = useState({
    status: 'all',
    sortBy: 'sortOrder',
    sortOrder: 'asc',
    search: '',
  });

  // Apply filters
  useEffect(() => {
    let result = [...rows];

    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      result = result.filter(category => 
        category.title.toLowerCase().includes(searchTerm) ||
        category.menuCategoryName.toLowerCase().includes(searchTerm)
      );
    }

    if (filters.status !== 'all') {
      result = result.filter(category => 
        filters.status === 'active' ? category.isActive : !category.isActive
      );
    }

    result.sort((a, b) => {
      let aValue, bValue;
      
      switch (filters.sortBy) {
        case 'title':
          aValue = a.title.toLowerCase();
          bValue = b.title.toLowerCase();
          break;
        case 'category':
          aValue = a.menuCategoryName.toLowerCase();
          bValue = b.menuCategoryName.toLowerCase();
          break;
        case 'sortOrder':
        default:
          aValue = a.sortOrder;
          bValue = b.sortOrder;
          break;
      }

      return filters.sortOrder === 'asc' 
        ? (aValue > bValue ? 1 : -1)
        : (aValue < bValue ? 1 : -1);
    });

    setFilteredRows(result);
  }, [rows, filters]);

  const handleSelectRow = (id: number) => {
    const currentIndex = selectedRows.indexOf(id);
    const newSelected = [...selectedRows];

    if (currentIndex === -1) {
      newSelected.push(id);
    } else {
      newSelected.splice(currentIndex, 1);
    }

    onSelectedRowsChange(newSelected);
  };

  const CustomSwitch = ({ id, active }: { id: number; active: boolean }) => {
  const [isToggling, setIsToggling] = useState(false);

  const handleChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const newActive = event.target.checked;
    setIsToggling(true);
    setLocalLoading(id);
    try {
      await onToggleActive(id, newActive);
    } catch (error) {
      console.error('Failed to toggle:', error);
      // Don't update the switch if API call fails
      // The parent component should handle the error and reload data
    } finally {
      setIsToggling(false);
      setLocalLoading(null);
    }
  };

    return (
      <Tooltip title={active ? "Active" : "Inactive"}>
      <Box sx={{ display: "flex", alignItems: "center" }}>
        {(localLoading === id || isToggling) && <CircularProgress size={16} sx={{ mr: 1 }} />}
        <Switch
          checked={active}
          onChange={handleChange}
          disabled={localLoading === id || isToggling}
          size="small"
          color="success"
        />
      </Box>
    </Tooltip>
    );
  };

  const onDragEnd = async (result: DropResult) => {
    if (!result.destination) return;

    const items = Array.from(filteredRows);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    const updatedRows = items.map((item, index) => ({
      ...item,
      sortOrder: index
    }));
    
    onReorder(updatedRows);
  };

  const handleImageUploadClick = (category: TopCategory, e: React.MouseEvent) => {
    e.stopPropagation();
    setImageUploadDialog({
      open: true,
      categoryId: category.id,
      categoryName: category.title,
    });
  };

  const handleImageZoomClick = (category: TopCategory, imageUrl: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setZoomImageDialog({
      open: true,
      imageUrl,
      title: category.title,
    });
  };

  const handleImageUpload = async (file: File) => {
    if (!imageUploadDialog.categoryId || !onUploadImage) return;
    
    try {
      await onUploadImage(imageUploadDialog.categoryId, file);
      setImageUploadDialog({ open: false, categoryId: null, categoryName: '' });
    } catch (error) {
      console.error('Error uploading image:', error);
    }
  };

  // Get image URL for a category
  const getCategoryImageUrl = (categoryId: number) => {
    if (images[categoryId]) {
      return images[categoryId];
    }
    return null;
  };

  // Image Upload Dialog
  const ImageUploadDialog = () => {
    const [file, setFile] = useState<File | null>(null);
    const [uploading, setUploading] = useState(false);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files[0]) {
        const selectedFile = e.target.files[0];
        setFile(selectedFile);
        
        const url = URL.createObjectURL(selectedFile);
        setPreviewUrl(url);
      }
    };

    const handleUpload = async () => {
      if (!file) return;
      setUploading(true);
      try {
        await handleImageUpload(file);
      } finally {
        setUploading(false);
      }
    };

    const handleClose = () => {
      setImageUploadDialog({ open: false, categoryId: null, categoryName: '' });
      setFile(null);
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
      setPreviewUrl(null);
    };

    return (
      <Dialog 
        open={imageUploadDialog.open} 
        onClose={handleClose}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          Upload Image for: <strong>{imageUploadDialog.categoryName}</strong>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <Alert severity="info" sx={{ mb: 2 }}>
              Supported formats: JPG, PNG, GIF, WebP
              <br />
              Max file size: 5MB
            </Alert>
            
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              style={{ display: 'none' }}
              id="image-upload-input"
            />
            
            <label htmlFor="image-upload-input">
              <Button
                variant="outlined"
                component="span"
                fullWidth
                startIcon={<PhotoCameraIcon />}
                sx={{ mb: 2 }}
              >
                Choose Image File
              </Button>
            </label>
            
            {file && (
              <Typography variant="caption" sx={{ display: 'block', mb: 2 }}>
                Selected: {file.name} ({(file.size / 1024).toFixed(2)} KB)
              </Typography>
            )}
            
            {previewUrl && (
              <Box sx={{ mb: 2, textAlign: 'center' }}>
                <Typography variant="caption" color="text.secondary">
                  Preview:
                </Typography>
                <Box
                  sx={{
                    position: 'relative',
                    display: 'inline-block',
                    mt: 1,
                    cursor: 'pointer',
                    '&:hover .zoom-overlay': {
                      opacity: 1,
                    }
                  }}
                  onClick={() => setZoomImageDialog({
                    open: true,
                    imageUrl: previewUrl,
                    title: 'Image Preview'
                  })}
                >
                  <img
                    src={previewUrl}
                    alt="Preview"
                    style={{ 
                      maxWidth: '100%', 
                      maxHeight: '200px',
                      borderRadius: '8px',
                      objectFit: 'contain',
                    }}
                  />
                  <Box
                    className="zoom-overlay"
                    sx={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      bgcolor: 'rgba(0, 0, 0, 0.3)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      opacity: 0,
                      transition: 'opacity 0.2s',
                      borderRadius: '8px',
                    }}
                  >
                    <ZoomInIcon sx={{ color: 'white', fontSize: 40 }} />
                  </Box>
                </Box>
              </Box>
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button 
            onClick={handleClose}
            disabled={uploading}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleUpload} 
            variant="contained"
            disabled={!file || uploading}
            startIcon={uploading && <CircularProgress size={20} />}
          >
            {uploading ? 'Uploading...' : 'Upload Image'}
          </Button>
        </DialogActions>
      </Dialog>
    );
  };

  // Image Zoom Modal
  const ImageZoomModal = () => {
    return (
      <Modal
        open={zoomImageDialog.open}
        onClose={() => setZoomImageDialog({ open: false, imageUrl: null, title: '' })}
        closeAfterTransition
        BackdropComponent={Backdrop}
        BackdropProps={{
          timeout: 500,
        }}
      >
        <Fade in={zoomImageDialog.open}>
          <Box
            sx={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: '90%',
              maxWidth: '800px',
              maxHeight: '90vh',
              bgcolor: 'background.paper',
              boxShadow: 24,
              p: 2,
              borderRadius: 2,
              outline: 'none',
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6" component="h2">
                {zoomImageDialog.title}
              </Typography>
              <IconButton
                onClick={() => setZoomImageDialog({ open: false, imageUrl: null, title: '' })}
                size="small"
              >
                <ClearIcon />
              </IconButton>
            </Box>
            <Box sx={{ 
              maxHeight: 'calc(90vh - 100px)', 
              overflow: 'auto',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
            }}>
              {zoomImageDialog.imageUrl && (
                <img
                  src={zoomImageDialog.imageUrl}
                  alt={zoomImageDialog.title}
                  style={{
                    maxWidth: '100%',
                    maxHeight: '100%',
                    objectFit: 'contain',
                    borderRadius: '8px',
                  }}
                />
              )}
            </Box>
          </Box>
        </Fade>
      </Modal>
    );
  };

  return (
    <>
      <Paper elevation={1} sx={{ flexGrow: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
        {/* Filter Bar */}
        <Box sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={6}>
              <Button
                size="small"
                startIcon={<FilterListIcon />}
                onClick={() => setShowFilters(!showFilters)}
                color={showFilters ? "primary" : "inherit"}
                variant={showFilters ? "contained" : "outlined"}
              >
                Filters {showFilters ? `(${filteredRows.length}/${rows.length})` : ''}
              </Button>
              
              {selectedRows.length > 0 && (
                <Chip
                  label={`${selectedRows.length} selected`}
                  size="small"
                  color="primary"
                  variant="outlined"
                  onDelete={() => onSelectedRowsChange([])}
                  sx={{ ml: 1 }}
                />
              )}
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Stack direction="row" spacing={1} justifyContent="flex-end">
                {onAddNew && (
                  <Button
                    size="small"
                    variant="contained"
                    onClick={onAddNew}
                    disabled={loading}
                  >
                    Add New
                  </Button>
                )}
                <Button
                  size="small"
                  variant="outlined"
                  onClick={() => {
                    const allIds = filteredRows.map(row => row.id);
                    onSelectedRowsChange(allIds);
                  }}
                  disabled={filteredRows.length === 0}
                >
                  Select All on Page
                </Button>
                <Button
                  size="small"
                  variant="outlined"
                  onClick={() => {
                    setFilters({
                      status: 'all',
                      sortBy: 'sortOrder',
                      sortOrder: 'asc',
                      search: '',
                    });
                  }}
                  startIcon={<ClearIcon />}
                >
                  Clear Filters
                </Button>
              </Stack>
            </Grid>
          </Grid>

          <Collapse in={showFilters}>
            <Box sx={{ mt: 2 }}>
              <Grid container spacing={2}>
                <Grid item xs={12} md={4}>
                  <TextField
                    fullWidth
                    size="small"
                    placeholder="Search top categories..."
                    value={filters.search}
                    onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchIcon fontSize="small" />
                        </InputAdornment>
                      ),
                      endAdornment: filters.search && (
                        <InputAdornment position="end">
                          <IconButton
                            size="small"
                            onClick={() => setFilters(prev => ({ ...prev, search: '' }))}
                          >
                            <ClearIcon fontSize="small" />
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>

                <Grid item xs={12} md={3}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Status</InputLabel>
                    <Select
                      value={filters.status}
                      label="Status"
                      onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
                    >
                      <MenuItem value="all">All Status</MenuItem>
                      <MenuItem value="active">
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'success.main' }} />
                          <span>Active</span>
                        </Box>
                      </MenuItem>
                      <MenuItem value="inactive">
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'error.main' }} />
                          <span>Inactive</span>
                        </Box>
                      </MenuItem>
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12} md={3}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Sort By</InputLabel>
                    <Select
                      value={filters.sortBy}
                      label="Sort By"
                      onChange={(e) => setFilters(prev => ({ ...prev, sortBy: e.target.value }))}
                    >
                      <MenuItem value="sortOrder">
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <SortIcon fontSize="small" />
                          <span>Order</span>
                        </Box>
                      </MenuItem>
                      <MenuItem value="title">Title</MenuItem>
                      <MenuItem value="category">Category</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12} md={2}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Order</InputLabel>
                    <Select
                      value={filters.sortOrder}
                      label="Order"
                      onChange={(e) => setFilters(prev => ({ ...prev, sortOrder: e.target.value }))}
                    >
                      <MenuItem value="asc">Ascending</MenuItem>
                      <MenuItem value="desc">Descending</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>
            </Box>
          </Collapse>
        </Box>

        {/* Results Summary */}
        <Box sx={{ p: 1, px: 2, bgcolor: 'action.hover', borderBottom: '1px solid', borderColor: 'divider' }}>
          <Typography variant="caption" color="text.secondary">
            Showing {filteredRows.length} of {rows.length} top categories
            {filters.status !== 'all' && ` • ${filters.status} only`}
            {filters.search && ` • Contains: "${filters.search}"`}
          </Typography>
        </Box>

        {/* Top Categories List */}
        <Box sx={{ flexGrow: 1, overflow: 'auto' }}>
          <DragDropContext onDragEnd={onDragEnd}>
            <Droppable droppableId="topCategories">
              {(provided) => (
                <List {...provided.droppableProps} ref={provided.innerRef}>
                  {filteredRows.map((category, index) => {
                    const isSelected = selectedRows.includes(category.id);
                    const position = category.sortOrder + 1;
                    const imageUrl = getCategoryImageUrl(category.id);
                    
                    return (
                      <Draggable key={category.id} draggableId={category.id.toString()} index={index}>
                        {(provided) => (
                          <ListItem
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            sx={{
                              borderBottom: '1px solid',
                              borderColor: 'divider',
                              '&:hover': { backgroundColor: 'action.hover' },
                              bgcolor: isSelected ? 'action.selected' : 'inherit',
                              opacity: category.isActive ? 1 : 0.7,
                            }}
                          >
                            <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                              <MuiCheckbox
                                checked={isSelected}
                                onChange={() => handleSelectRow(category.id)}
                                size="small"
                                sx={{ mr: 1 }}
                              />
                              
                              <DragHandleIcon 
                                sx={{ 
                                  mr: 2, 
                                  color: category.isActive ? 'text.secondary' : 'text.disabled',
                                  cursor: 'grab'
                                }} 
                              />
                              
                              {/* Category Image with Hover Zoom */}
                              <Box 
                                sx={{ 
                                  mr: 2,
                                  position: 'relative',
                                  cursor: imageUrl ? 'pointer' : 'default',
                                  '&:hover .image-hover-overlay': {
                                    opacity: 1,
                                  }
                                }}
                                onClick={(e) => {
                                  if (imageUrl) {
                                    handleImageZoomClick(category, imageUrl, e);
                                  }
                                }}
                              >
                                {imageUrl ? (
                                  <>
                                    <Avatar
                                      src={imageUrl}
                                      alt={category.title}
                                      sx={{
                                        width: 40,
                                        height: 40,
                                        border: '1px solid',
                                        borderColor: 'divider',
                                        transition: 'transform 0.2s',
                                        '&:hover': {
                                          transform: 'scale(1.05)',
                                        }
                                      }}
                                    >
                                      <CategoryIcon />
                                    </Avatar>
                                    <Box
                                      className="image-hover-overlay"
                                      sx={{
                                        position: 'absolute',
                                        top: 0,
                                        left: 0,
                                        right: 0,
                                        bottom: 0,
                                        bgcolor: 'rgba(0, 0, 0, 0.3)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        opacity: 0,
                                        transition: 'opacity 0.2s',
                                        borderRadius: '50%',
                                      }}
                                    >
                                      <ZoomInIcon sx={{ color: 'white', fontSize: 20 }} />
                                    </Box>
                                  </>
                                ) : (
                                  <Avatar
                                    sx={{
                                      width: 40,
                                      height: 40,
                                      bgcolor: 'action.hover',
                                      color: category.isActive ? 'primary.main' : 'text.disabled',
                                    }}
                                  >
                                    <CategoryIcon />
                                  </Avatar>
                                )}
                              </Box>
                              
                              <ListItemText
                                primary={
                                  <Typography 
                                    variant="body1" 
                                    sx={{ 
                                      fontWeight: 500,
                                      color: category.isActive ? 'text.primary' : 'text.secondary',
                                    }}
                                  >
                                    {category.title}
                                  </Typography>
                                }
                                secondary={
                                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 0.5 }}>
                                    <Chip
                                      label={category.menuCategoryName}
                                      size="small"
                                      color={category.isActive ? "primary" : "default"}
                                      variant="outlined"
                                      sx={{ height: 20, fontSize: '0.7rem' }}
                                    />
                                    {!category.isActive && (
                                      <Chip
                                        label="Inactive"
                                        size="small"
                                        color="error"
                                        sx={{ height: 20, fontSize: '0.7rem' }}
                                      />
                                    )}
                                    {!imageUrl && category.isActive && (
                                      <Chip
                                        label="No Image"
                                        size="small"
                                        color="warning"
                                        variant="outlined"
                                        sx={{ height: 20, fontSize: '0.7rem' }}
                                      />
                                    )}
                                  </Box>
                                }
                                sx={{ mr: 2 }}
                              />
                              
                              <ListItemSecondaryAction>
                                <Stack direction="row" spacing={1} alignItems="center">
                                  <Badge
                                    badgeContent={position}
                                    color="primary"
                                    sx={{ 
                                      '& .MuiBadge-badge': {
                                        fontSize: '0.7rem',
                                        fontWeight: 'bold',
                                        height: 24,
                                        minWidth: 24,
                                        borderRadius: '50%',
                                        backgroundColor: category.isActive ? 'primary.main' : 'action.disabled',
                                        color: category.isActive ? 'primary.contrastText' : 'text.disabled',
                                      }
                                    }}
                                  />
                                  
                                  {/* Image Upload/View Button */}
                                  <Tooltip title={imageUrl ? "Change Image" : "Upload Image"}>
                                    <IconButton
                                      size="small"
                                      color={imageUrl ? "info" : "default"}
                                      onClick={(e) => handleImageUploadClick(category, e)}
                                      disabled={loading}
                                    >
                                      {imageUrl ? <ImageIcon fontSize="small" /> : <PhotoCameraIcon fontSize="small" />}
                                    </IconButton>
                                  </Tooltip>
                                  
                                  <CustomSwitch
                                    id={category.id}
                                    active={category.isActive}
                                  />
                                  
                                  <IconButton
                                    size="small"
                                    color="primary"
                                    onClick={() => onEdit(category)}
                                    disabled={loading}
                                  >
                                    <EditIcon fontSize="small" />
                                  </IconButton>
                                  <IconButton
                                    size="small"
                                    color="error"
                                    onClick={() => onDelete(category)}
                                    disabled={loading}
                                  >
                                    <DeleteIcon fontSize="small" />
                                  </IconButton>
                                </Stack>
                              </ListItemSecondaryAction>
                            </Box>
                          </ListItem>
                        )}
                      </Draggable>
                    );
                  })}
                  {provided.placeholder}
                </List>
              )}
            </Droppable>
          </DragDropContext>
        </Box>
      </Paper>

      {/* Image Upload Dialog */}
      <ImageUploadDialog />

      {/* Image Zoom Modal */}
      <ImageZoomModal />
    </>
  );
};

export default TopCategoryListTable;