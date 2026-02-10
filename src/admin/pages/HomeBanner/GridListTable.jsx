import React, { useState, useCallback, useMemo, useEffect } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Checkbox,
  IconButton,
  Chip,
  Avatar,
  Box,
  Typography,
  Tooltip,
  CircularProgress,
  TableSortLabel,
  Badge,
  Paper,
  Switch,
  TextField,
  InputAdornment,
  FormControl,
  Select,
  MenuItem,
  OutlinedInput,
  Fade,
} from "@mui/material";
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  Clear as ClearIcon,
  Image as ImageIcon,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import {
  activateHomeBanner,
  deactivateHomeBanner,
  reorderHomeBanners,
  fetchHomeBannerImage,
} from "../../../Redux Toolkit/Admin/HomeBannerSlice";

const GridListTable = ({
  banners,
  loading,
  onEdit,
  onDelete,
  selectedRows,
  onSelectionChange,
}) => {
  const dispatch = useDispatch();
  const imageMap = useSelector((state) => state.homeBanner.images);
  
  // State for sorting and filtering
  const [order, setOrder] = useState("asc");
  const [orderBy, setOrderBy] = useState("position");
  const [draggedId, setDraggedId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [hoveredImage, setHoveredImage] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);

  // -------------------------------
  // AUTO FETCH MISSING IMAGES
  // -------------------------------
  useEffect(() => {
    // Fetch images for all banners on mount
    banners.forEach(banner => {
      banner.images.forEach(imgId => {
        if (!imageMap[imgId]) {
          dispatch(fetchHomeBannerImage(imgId));
        }
      });
    });
  }, [banners, imageMap, dispatch]);

  // -------------------------------
  // PERFORMANCE OPTIMIZATIONS
  // -------------------------------
  
  // Memoize filtered and sorted banners
  const filteredBanners = useMemo(() => {
    return banners.filter(banner => {
      // Search filter
      const matchesSearch = searchTerm === "" || 
        banner.categoryName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        banner.categoryId.toString().includes(searchTerm);
      
      // Status filter
      const matchesStatus = statusFilter === "all" || 
        (statusFilter === "active" && banner.active) ||
        (statusFilter === "inactive" && !banner.active);
      
      return matchesSearch && matchesStatus;
    });
  }, [banners, searchTerm, statusFilter]);

  const sortedBanners = useMemo(() => {
    return [...filteredBanners].sort((a, b) => {
      if (orderBy === "position") {
        return order === "asc" ? a.position - b.position : b.position - a.position;
      }
      if (orderBy === "categoryName") {
        return order === "asc"
          ? a.categoryName.localeCompare(b.categoryName)
          : b.categoryName.localeCompare(a.categoryName);
      }
      if (orderBy === "active") {
        return order === "asc" ? (a.active === b.active ? 0 : a.active ? -1 : 1) : (a.active === b.active ? 0 : a.active ? 1 : -1);
      }
      return 0;
    });
  }, [filteredBanners, order, orderBy]);

  // Memoize handlers
  const handleSelectAll = useCallback((event) => {
    if (event.target.checked) {
      onSelectionChange(sortedBanners.map((b) => b.id));
      return;
    }
    onSelectionChange([]);
  }, [sortedBanners, onSelectionChange]);

  const handleSelect = useCallback((id) => {
    const selectedIndex = selectedRows.indexOf(id);
    let newSelected = [];

    if (selectedIndex === -1) {
      newSelected = [...selectedRows, id];
    } else {
      newSelected = selectedRows.filter(rowId => rowId !== id);
    }

    onSelectionChange(newSelected);
  }, [selectedRows, onSelectionChange]);

  const handleStatusToggle = useCallback((id, currentStatus) => {
    if (currentStatus) {
      dispatch(deactivateHomeBanner(id));
    } else {
      dispatch(activateHomeBanner(id));
    }
  }, [dispatch]);

  const handleSort = useCallback((property) => {
    const isAsc = orderBy === property && order === "asc";
    setOrder(isAsc ? "desc" : "asc");
    setOrderBy(property);
  }, [orderBy, order]);

  const handleDragStart = useCallback((e, id) => {
    setDraggedId(id);
    e.dataTransfer.setData("text/plain", id.toString());
    e.dataTransfer.effectAllowed = "move";
  }, []);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  }, []);

  const handleDrop = useCallback((e, targetId) => {
    e.preventDefault();
    const sourceId = parseInt(e.dataTransfer.getData("text/plain"));

    if (sourceId !== targetId) {
      const sourceIndex = banners.findIndex((b) => b.id === sourceId);
      const targetIndex = banners.findIndex((b) => b.id === targetId);

      if (sourceIndex !== -1 && targetIndex !== -1) {
        const newPositions = {};
        const sourcePos = banners[sourceIndex].position;
        const targetPos = banners[targetIndex].position;

        newPositions[sourceId] = targetPos;
        newPositions[targetId] = sourcePos;

        dispatch(reorderHomeBanners(newPositions));
      }
    }
    setDraggedId(null);
  }, [banners, dispatch]);

  const clearFilters = useCallback(() => {
    setSearchTerm("");
    setStatusFilter("all");
  }, []);

  // Handle image hover with preview
  const handleImageMouseEnter = useCallback((imgId, event) => {
    const imageUrl = imageMap[imgId];
    if (imageUrl) {
      setHoveredImage({ imgId, event });
      setPreviewImage(imageUrl);
    }
  }, [imageMap]);

  const handleImageMouseLeave = useCallback(() => {
    setHoveredImage(null);
    setTimeout(() => {
      setPreviewImage(null);
    }, 100);
  }, []);

  const handleImageMouseMove = useCallback((event) => {
    if (hoveredImage) {
      setHoveredImage(prev => ({ ...prev, event }));
    }
  }, [hoveredImage]);

  // -------------------------------
  // IMAGE RENDER COMPONENT
  // -------------------------------
  const ImageThumbnail = useCallback(({ imgId, index }) => {
    const imageUrl = imageMap[imgId];
    
    return (
      <Tooltip 
        title={imageUrl ? "Hover to preview" : "Loading..."}
        placement="top"
        enterDelay={300}
        leaveDelay={200}
      >
        <Badge
          badgeContent={imgId}
          color="primary"
          sx={{ 
            cursor: imageUrl ? "pointer" : "default",
            position: 'relative',
            '&:hover': {
              '& .avatar-hover': {
                transform: 'scale(1.15)',
                boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
                zIndex: 10,
              }
            }
          }}
          onMouseEnter={(e) => handleImageMouseEnter(imgId, e)}
          onMouseLeave={handleImageMouseLeave}
        >
          <Avatar
            variant="rounded"
            className="avatar-hover"
            sx={{ 
              width: 42, 
              height: 42, 
              bgcolor: "grey.100",
              border: "1px solid",
              borderColor: "divider",
              transition: 'transform 0.2s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.2s ease',
              position: 'relative',
              overflow: 'hidden',
              '&:hover::after': {
                content: '""',
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: 'rgba(0,0,0,0.1)',
                zIndex: 1,
              }
            }}
          >
            {imageUrl ? (
              <img
                src={imageUrl}
                alt={`Banner ${imgId}`}
                style={{ 
                  width: "100%", 
                  height: "100%", 
                  objectFit: "cover",
                  position: 'relative',
                  zIndex: 0,
                }}
                loading="lazy"
              />
            ) : (
              <Box sx={{ 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                width: '100%',
                height: '100%',
              }}>
                <CircularProgress size={16} />
              </Box>
            )}
          </Avatar>
        </Badge>
      </Tooltip>
    );
  }, [imageMap, handleImageMouseEnter, handleImageMouseLeave]);

  // -------------------------------
  // RENDER STATES
  // -------------------------------
  if (loading && banners.length === 0) {
    return (
      <Box display="flex" justifyContent="center" p={3}>
        <CircularProgress />
      </Box>
    );
  }

  if (banners.length === 0) {
    return (
      <Paper sx={{ p: 4, textAlign: "center" }}>
        <Typography color="textSecondary" gutterBottom>
          No grid items found
        </Typography>
        <Typography variant="body2" color="textSecondary">
          Click "Add Grid Item" to create your first grid item
        </Typography>
      </Paper>
    );
  }

  return (
    <>
      {/* FILTER BAR */}
      <Paper sx={{ p: 2, mb: 2, borderRadius: 1 }}>
        <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap", alignItems: "center" }}>
          <TextField
            size="small"
            placeholder="Search by category name or ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            sx={{ width: 300 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" />
                </InputAdornment>
              ),
              endAdornment: searchTerm && (
                <InputAdornment position="end">
                  <IconButton size="small" onClick={() => setSearchTerm("")}>
                    <ClearIcon fontSize="small" />
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
          
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              displayEmpty
              input={<OutlinedInput />}
            >
              <MenuItem value="all">All Status</MenuItem>
              <MenuItem value="active">Active Only</MenuItem>
              <MenuItem value="inactive">Inactive Only</MenuItem>
            </Select>
          </FormControl>
          
          {(searchTerm || statusFilter !== "all") && (
            <IconButton size="small" onClick={clearFilters} title="Clear filters">
              <FilterIcon fontSize="small" />
            </IconButton>
          )}
          
          <Box sx={{ flex: 1, textAlign: "right" }}>
            <Typography variant="caption" color="textSecondary">
              Showing {filteredBanners.length} of {banners.length} items
            </Typography>
          </Box>
        </Box>
      </Paper>

      {/* Image Preview Tooltip */}
      {previewImage && hoveredImage && (
        <Fade in={!!previewImage}>
          <Box
            sx={{
              position: 'fixed',
              top: hoveredImage.event.clientY + 15,
              left: hoveredImage.event.clientX + 15,
              zIndex: 9999,
              width: 200,
              height: 150,
              borderRadius: 2,
              overflow: 'hidden',
              boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
              border: '2px solid',
              borderColor: 'primary.main',
              backgroundColor: 'white',
              pointerEvents: 'none',
            }}
            onMouseMove={handleImageMouseMove}
          >
            <img
              src={previewImage}
              alt="Preview"
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
              }}
            />
            <Box
              sx={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                bgcolor: 'rgba(0,0,0,0.7)',
                color: 'white',
                p: 0.5,
                textAlign: 'center',
              }}
            >
              <Typography variant="caption">
                ID: {hoveredImage.imgId}
              </Typography>
            </Box>
          </Box>
        </Fade>
      )}

      {/* TABLE */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell padding="checkbox" width={50}>
                <Checkbox
                  indeterminate={
                    selectedRows.length > 0 && selectedRows.length < sortedBanners.length
                  }
                  checked={sortedBanners.length > 0 && selectedRows.length === sortedBanners.length}
                  onChange={handleSelectAll}
                />
              </TableCell>
              <TableCell width={60}>Drag</TableCell>
              <TableCell width={100}>
                <TableSortLabel
                  active={orderBy === "position"}
                  direction={orderBy === "position" ? order : "asc"}
                  onClick={() => handleSort("position")}
                >
                  Position
                </TableSortLabel>
              </TableCell>
              <TableCell>
                <TableSortLabel
                  active={orderBy === "categoryName"}
                  direction={orderBy === "categoryName" ? order : "asc"}
                  onClick={() => handleSort("categoryName")}
                >
                  Category
                </TableSortLabel>
              </TableCell>
              <TableCell>Images</TableCell>
              <TableCell width={120}>
                <TableSortLabel
                  active={orderBy === "active"}
                  direction={orderBy === "active" ? order : "asc"}
                  onClick={() => handleSort("active")}
                >
                  Status
                </TableSortLabel>
              </TableCell>
              <TableCell align="right" width={180}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {sortedBanners.map((banner) => (
              <TableRow
                key={banner.id}
                hover
                selected={selectedRows.includes(banner.id)}
                draggable
                onDragStart={(e) => handleDragStart(e, banner.id)}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, banner.id)}
                sx={{
                  cursor: "move",
                  backgroundColor: draggedId === banner.id ? "action.hover" : "inherit",
                  '&:hover': {
                    backgroundColor: 'action.hover',
                  }
                }}
              >
                <TableCell padding="checkbox">
                  <Checkbox
                    checked={selectedRows.includes(banner.id)}
                    onChange={() => handleSelect(banner.id)}
                  />
                </TableCell>
                <TableCell>
                  <Tooltip title="Drag to reorder">
                    <IconButton size="small">
                      <FilterIcon sx={{ transform: "rotate(90deg)" }} fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </TableCell>
                <TableCell>
                  <Chip
                    label={`#${banner.position}`}
                    size="small"
                    color="primary"
                    variant="outlined"
                  />
                </TableCell>
                <TableCell>
                  <Box>
                    <Typography variant="body1" fontWeight="medium">
                      {banner.categoryName}
                    </Typography>
                    <Typography variant="caption" color="textSecondary">
                      ID: {banner.categoryId}
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell>
                  <Box sx={{ display: "flex", gap: 0.5, flexWrap: "wrap", alignItems: "center" }}>
                    {banner.images && banner.images.length > 0 ? (
                      <>
                        {banner.images.slice(0, 3).map((imgId, index) => (
                          <ImageThumbnail 
                            key={`${banner.id}-${imgId}-${index}`} 
                            imgId={imgId} 
                            index={index} 
                          />
                        ))}
                        {banner.images.length > 3 && (
                          <Chip
                            label={`+${banner.images.length - 3}`}
                            size="small"
                            variant="outlined"
                            sx={{ ml: 0.5 }}
                          />
                        )}
                      </>
                    ) : (
                      <Typography variant="caption" color="textSecondary" fontStyle="italic">
                        No images
                      </Typography>
                    )}
                  </Box>
                </TableCell>
                <TableCell>
                  <Tooltip title={banner.active ? "Deactivate" : "Activate"}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <Switch
                        size="small"
                        checked={banner.active}
                        onChange={() => handleStatusToggle(banner.id, banner.active)}
                        color="success"
                      />
                      <Typography 
                        variant="body2" 
                        color={banner.active ? "success.main" : "text.secondary"}
                        sx={{ minWidth: 60 }}
                      >
                        {banner.active ? "Active" : "Inactive"}
                      </Typography>
                    </Box>
                  </Tooltip>
                </TableCell>
                <TableCell align="right">
                  <Box sx={{ display: "flex", gap: 1, justifyContent: "flex-end" }}>
                    <Tooltip title="Edit">
                      <IconButton 
                        size="small" 
                        color="primary" 
                        onClick={() => onEdit(banner)}
                        sx={{ '&:hover': { bgcolor: 'primary.50' } }}
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete">
                      <IconButton 
                        size="small" 
                        color="error" 
                        onClick={() => onDelete(banner)}
                        sx={{ '&:hover': { bgcolor: 'error.50' } }}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Box>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </>
  );
};

export default GridListTable;