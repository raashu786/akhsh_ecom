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
  FormControlLabel,
  Checkbox,
  FormHelperText,
} from "@mui/material";
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  DragHandle as DragHandleIcon,
  FilterList as FilterListIcon,
  Search as SearchIcon,
  Clear as ClearIcon,
  SwapHoriz as ChangeHierarchyIcon,
  Sort as SortIcon,
  AccountTree as ParentIcon,
} from "@mui/icons-material";
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';

interface Menu {
  id: number;
  name: string;
  level: number;
  isActive: boolean;
  parentId?: number | null;
  position: number;
}

interface MenuListTableProps {
  rows: Menu[];
  onRowClick: (menu: Menu) => void;
  onEdit: (menu: Menu) => void;
  onDelete: (menu: Menu) => void;
  onToggleActive: (id: number, active: boolean) => Promise<void>;
  onReorder: (newRows: Menu[]) => void;
  selectedRows: number[];
  onSelectedRowsChange: (ids: number[]) => void;
  loading: boolean;
  onChangeParent?: (childId: number, parentId: number | null) => Promise<void>;
  allMenus?: Menu[];
}

const MenuListTable: React.FC<MenuListTableProps> = ({
  rows,
  onRowClick,
  onEdit,
  onDelete,
  onToggleActive,
  onReorder,
  selectedRows,
  onSelectedRowsChange,
  loading,
  onChangeParent,
  allMenus = [],
}) => {
  const [localLoading, setLocalLoading] = useState<number | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [filteredRows, setFilteredRows] = useState<Menu[]>(rows);
  const [hierarchyDialog, setHierarchyDialog] = useState<{
    open: boolean;
    childMenu: Menu | null;
    selectedParentId: number | null;
    selectedChildId: number | null;
    changeParent: boolean;
    searchParent: string;
    searchChild: string;
  }>({
    open: false,
    childMenu: null,
    selectedParentId: null,
    selectedChildId: null,
    changeParent: false,
    searchParent: '',
    searchChild: '',
  });
  
  const [filters, setFilters] = useState({
    status: 'all',
    level: 'all',
    sortBy: 'position',
    sortOrder: 'asc',
    search: '',
  });

  // Apply filters
  useEffect(() => {
    let result = [...rows];

    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      result = result.filter(menu => 
        menu.name.toLowerCase().includes(searchTerm)
      );
    }

    if (filters.status !== 'all') {
      result = result.filter(menu => 
        filters.status === 'active' ? menu.isActive : !menu.isActive
      );
    }

    if (filters.level !== 'all') {
      const levelNum = parseInt(filters.level);
      result = result.filter(menu => menu.level === levelNum);
    }

    result.sort((a, b) => {
      let aValue, bValue;
      
      switch (filters.sortBy) {
        case 'name':
          aValue = a.name.toLowerCase();
          bValue = b.name.toLowerCase();
          break;
        case 'level':
          aValue = a.level;
          bValue = b.level;
          break;
        case 'position':
        default:
          aValue = a.position;
          bValue = b.position;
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

  // Get Level 1 parent menus with search - ONLY SHOW WHAT'S IN SEARCH
  const getLevel1Parents = () => {
    const filtered = allMenus.filter(menu => 
      menu.id !== hierarchyDialog.childMenu?.id && // Can't be own parent
      menu.isActive && // Must be active
      menu.level === 1 // Only Level 1 can be parents in first dropdown
    );

    if (hierarchyDialog.searchParent) {
      const searchTerm = hierarchyDialog.searchParent.toLowerCase();
      return filtered.filter(menu => 
        menu.name.toLowerCase().includes(searchTerm)
      );
    }

    return filtered;
  };

  // Get Level 2 children of selected Level 1 parent with search - ONLY SHOW WHAT'S IN SEARCH
  const getLevel2ChildrenOfParent = () => {
    if (!hierarchyDialog.selectedParentId) return [];
    
    const selectedParent = allMenus.find(menu => menu.id === hierarchyDialog.selectedParentId);
    if (!selectedParent) return [];
    
    const filtered = rows.filter(menu => 
      menu.parentId === selectedParent.id &&
      menu.level === 2 && // Only Level 2 children
      menu.id !== hierarchyDialog.childMenu?.id && // Can't be itself
      menu.isActive
    );

    if (hierarchyDialog.searchChild) {
      const searchTerm = hierarchyDialog.searchChild.toLowerCase();
      return filtered.filter(menu => 
        menu.name.toLowerCase().includes(searchTerm)
      );
    }

    return filtered;
  };

  const CustomSwitch = ({ id, active }: { id: number; active: boolean }) => {
    const handleChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
      const newActive = event.target.checked;
      setLocalLoading(id);
      try {
        await onToggleActive(id, newActive);
      } finally {
        setLocalLoading(null);
      }
    };

    return (
      <Tooltip title={active ? "Active" : "Inactive"}>
        <Box sx={{ display: "flex", alignItems: "center" }}>
          {localLoading === id && <CircularProgress size={16} sx={{ mr: 1 }} />}
          <Switch
            checked={active}
            onChange={handleChange}
            disabled={localLoading === id}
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
      position: index
    }));
    
    onReorder(updatedRows);
  };

  const isRowClickable = (menu: Menu) => {
    if (menu.level === 3) return false;
    return menu.isActive;
  };

  const handleRowClick = (menu: Menu, e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('.MuiCheckbox-root') ||
        (e.target as HTMLElement).closest('.MuiIconButton-root') ||
        (e.target as HTMLElement).closest('.order-number-badge')) {
      return;
    }
    
    if (!isRowClickable(menu)) {
      e.stopPropagation();
      return;
    }
    onRowClick(menu);
  };

  // Handle hierarchy change click
  const handleHierarchyChangeClick = (childMenu: Menu, e: React.MouseEvent) => {
    e.stopPropagation();
    
    let preselectedParentId = childMenu.parentId || null;
    
    setHierarchyDialog({
      open: true,
      childMenu,
      selectedParentId: preselectedParentId,
      selectedChildId: null,
      changeParent: false,
      searchParent: '',
      searchChild: '',
    });
  };

  const handleConfirmHierarchyChange = async () => {
    if (!hierarchyDialog.childMenu || !onChangeParent) return;
    
    try {
      let parentId = null;
      if (hierarchyDialog.changeParent) {
        parentId = hierarchyDialog.selectedChildId || hierarchyDialog.selectedParentId;
      } else {
        parentId = hierarchyDialog.childMenu.parentId || null;
      }
      
      await onChangeParent(hierarchyDialog.childMenu.id, parentId);
      setHierarchyDialog({ 
        open: false, 
        childMenu: null, 
        selectedParentId: null, 
        selectedChildId: null,
        changeParent: false,
        searchParent: '',
        searchChild: ''
      });
    } catch (error) {
      console.error('Error changing hierarchy:', error);
    }
  };

  // Get menu name
  const getMenuName = (menuId: number | null | undefined): string => {
    if (!menuId) return "Top Level";
    const menu = allMenus.find(m => m.id === menuId);
    return menu ? menu.name : "Unknown";
  };

  // Custom Select with search - UPDATED TO ONLY SHOW SEARCH RESULTS
  const CustomSelectWithSearch = ({ 
    label, 
    value, 
    onChange, 
    options, 
    searchValue,
    onSearchChange,
    searchPlaceholder,
    helperText
  }: {
    label: string;
    value: number | null;
    onChange: (value: number | null) => void;
    options: Menu[];
    searchValue: string;
    onSearchChange: (value: string) => void;
    searchPlaceholder: string;
    helperText?: string;
  }) => {
    const filteredOptions = options.filter(menu => 
      !searchValue || menu.name.toLowerCase().includes(searchValue.toLowerCase())
    );

    return (
      <FormControl fullWidth>
        <InputLabel>{label}</InputLabel>
        <Select
          value={value || ''}
          label={label}
          onChange={(e) => onChange(e.target.value === '' ? null : e.target.value as number)}
          MenuProps={{
            PaperProps: {
              style: {
                maxHeight: 300,
              },
            },
          }}
        >
          {/* Search Box - NO "No Parent" option when searching */}
          <Box sx={{ p: 1, borderBottom: '1px solid', borderColor: 'divider' }}>
            <TextField
              fullWidth
              size="small"
              placeholder={searchPlaceholder}
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
              onClick={(e) => e.stopPropagation()}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" />
                  </InputAdornment>
                ),
                endAdornment: searchValue && (
                  <InputAdornment position="end">
                    <IconButton
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSearchChange('');
                      }}
                    >
                      <ClearIcon fontSize="small" />
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
          </Box>
          
          {/* Only show "No Parent" option when NOT searching */}
          {!searchValue && (
            <MenuItem value="">
              <em>No Parent (Make it Level 1)</em>
            </MenuItem>
          )}
          
          {filteredOptions.length > 0 ? (
            filteredOptions.map(menu => (
              <MenuItem key={menu.id} value={menu.id}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Typography>{menu.name}</Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', ml: 1 }}>
                    <Typography 
                      variant="caption" 
                      color={menu.level === 1 ? "primary" : "warning.main"}
                      sx={{ lineHeight: 1 }}
                    >
                      Level {menu.level}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1 }}>
                      Pos: {menu.position + 1}
                    </Typography>
                  </Box>
                </Box>
              </MenuItem>
            ))
          ) : (
            <MenuItem disabled>
              <Typography color="text.secondary" align="center">
                {searchValue ? 'No matching menus found' : 'No available menus'}
              </Typography>
            </MenuItem>
          )}
        </Select>
        {helperText && <FormHelperText>{helperText}</FormHelperText>}
      </FormControl>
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
                      level: 'all',
                      sortBy: 'position',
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

          {/* Filter Controls - COMPLETE FILTER GROUP */}
          <Collapse in={showFilters}>
            <Box sx={{ mt: 2 }}>
              <Grid container spacing={2}>
                {/* Search */}
                <Grid item xs={12} md={3}>
                  <TextField
                    fullWidth
                    size="small"
                    placeholder="Search menu names..."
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

                {/* Status Filter */}
                <Grid item xs={12} md={2}>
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

                {/* Level Filter */}
                <Grid item xs={12} md={2}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Level</InputLabel>
                    <Select
                      value={filters.level}
                      label="Level"
                      onChange={(e) => setFilters(prev => ({ ...prev, level: e.target.value }))}
                    >
                      <MenuItem value="all">All Levels</MenuItem>
                      <MenuItem value="1">
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'primary.main' }} />
                          <span>Level 1</span>
                        </Box>
                      </MenuItem>
                      <MenuItem value="2">
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'warning.main' }} />
                          <span>Level 2</span>
                        </Box>
                      </MenuItem>
                      <MenuItem value="3">
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'info.main' }} />
                          <span>Level 3</span>
                        </Box>
                      </MenuItem>
                    </Select>
                  </FormControl>
                </Grid>

                {/* Sort By */}
                <Grid item xs={12} md={2}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Sort By</InputLabel>
                    <Select
                      value={filters.sortBy}
                      label="Sort By"
                      onChange={(e) => setFilters(prev => ({ ...prev, sortBy: e.target.value }))}
                    >
                      <MenuItem value="position">
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <SortIcon fontSize="small" />
                          <span>Position</span>
                        </Box>
                      </MenuItem>
                      <MenuItem value="name">Name</MenuItem>
                      <MenuItem value="level">Level</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>

                {/* Sort Order */}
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
              
              {/* Active Filter Chips */}
              <Box sx={{ mt: 2, display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {filters.status !== 'all' && (
                  <Chip
                    label={`Status: ${filters.status}`}
                    size="small"
                    color={filters.status === 'active' ? 'success' : 'error'}
                    variant="outlined"
                    onDelete={() => setFilters(prev => ({ ...prev, status: 'all' }))}
                  />
                )}
                {filters.level !== 'all' && (
                  <Chip
                    label={`Level: ${filters.level}`}
                    size="small"
                    color={filters.level === '1' ? 'primary' : filters.level === '2' ? 'warning' : 'info'}
                    variant="outlined"
                    onDelete={() => setFilters(prev => ({ ...prev, level: 'all' }))}
                  />
                )}
                {filters.search && (
                  <Chip
                    label={`Search: "${filters.search}"`}
                    size="small"
                    color="info"
                    variant="outlined"
                    onDelete={() => setFilters(prev => ({ ...prev, search: '' }))}
                  />
                )}
                {filters.sortBy !== 'position' && (
                  <Chip
                    label={`Sorted by: ${filters.sortBy}`}
                    size="small"
                    color="primary"
                    variant="outlined"
                    onDelete={() => setFilters(prev => ({ ...prev, sortBy: 'position' }))}
                  />
                )}
              </Box>
            </Box>
          </Collapse>
        </Box>

        {/* Results Summary */}
        <Box sx={{ p: 1, px: 2, bgcolor: 'action.hover', borderBottom: '1px solid', borderColor: 'divider' }}>
          <Typography variant="caption" color="text.secondary">
            Showing {filteredRows.length} of {rows.length} menus
            {filters.status !== 'all' && ` • ${filters.status} only`}
            {filters.level !== 'all' && ` • Level ${filters.level} only`}
            {filters.search && ` • Contains: "${filters.search}"`}
          </Typography>
        </Box>

        {/* Menu List */}
        <Box sx={{ flexGrow: 1, overflow: 'auto' }}>
          <DragDropContext onDragEnd={onDragEnd}>
            <Droppable droppableId="menus">
              {(provided) => (
                <List {...provided.droppableProps} ref={provided.innerRef}>
                  {filteredRows.map((menu, index) => {
                    const clickable = isRowClickable(menu);
                    const isSelected = selectedRows.includes(menu.id);
                    const position = menu.position + 1;
                    
                    return (
                      <Draggable key={menu.id} draggableId={menu.id.toString()} index={index}>
                        {(provided) => (
                          <ListItem
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            sx={{
                              borderBottom: '1px solid',
                              borderColor: 'divider',
                              '&:hover': { backgroundColor: 'action.hover' },
                              cursor: clickable ? 'pointer' : 'default',
                              bgcolor: isSelected ? 'action.selected' : 'inherit',
                              opacity: menu.isActive ? 1 : 0.7,
                            }}
                            onClick={(e) => handleRowClick(menu, e)}
                          >
                            <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                              <MuiCheckbox
                                checked={isSelected}
                                onChange={() => handleSelectRow(menu.id)}
                                onClick={(e) => e.stopPropagation()}
                                size="small"
                                sx={{ mr: 1 }}
                              />
                              
                              <DragHandleIcon 
                                sx={{ 
                                  mr: 2, 
                                  color: menu.isActive ? 'text.secondary' : 'text.disabled',
                                  cursor: 'grab'
                                }} 
                              />
                              
                              <ListItemText
                                primary={
                                  <Typography 
                                    variant="body1" 
                                    sx={{ 
                                      fontWeight: clickable ? 500 : 400,
                                      textDecoration: !menu.isActive ? 'line-through' : 'none'
                                    }}
                                  >
                                    {menu.name}
                                  </Typography>
                                }
                                secondary={
                                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                                    <Typography 
                                      variant="caption" 
                                      color={menu.level === 1 ? "primary" : menu.level === 2 ? "warning.main" : "info.main"}
                                    >
                                      Level {menu.level}
                                    </Typography>
                                    {menu.parentId && (
                                      <Typography variant="caption" color="text.secondary">
                                        • Parent: {getMenuName(menu.parentId)}
                                      </Typography>
                                    )}
                                  </Box>
                                }
                                sx={{ mr: 2 }}
                              />
                              
                              <ListItemSecondaryAction>
                                <Stack direction="row" spacing={2} alignItems="center">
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
                                        backgroundColor: menu.isActive ? 'primary.main' : 'action.disabled',
                                        color: menu.isActive ? 'primary.contrastText' : 'text.disabled',
                                      }
                                    }}
                                  />
                                  
                                  {/* Change Hierarchy Button - UPDATED STYLING */}
                                  {onChangeParent && menu.isActive && (
                                    <Tooltip title="Change Parent">
                                      <IconButton
                                        size="small"
                                        color="primary"
                                        onClick={(e) => handleHierarchyChangeClick(menu, e)}
                                        disabled={loading}
                                        sx={{
                                          backgroundColor: 'primary.light',
                                          color: 'primary.contrastText',
                                          '&:hover': {
                                            backgroundColor: 'primary.main',
                                          }
                                        }}
                                      >
                                        <ParentIcon fontSize="small" />
                                      </IconButton>
                                    </Tooltip>
                                  )}
                                  
                                  <CustomSwitch
                                    id={menu.id}
                                    active={menu.isActive}
                                  />
                                  
                                  <IconButton
                                    size="small"
                                    color="primary"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      onEdit(menu);
                                    }}
                                    disabled={!menu.isActive && loading}
                                  >
                                    <EditIcon fontSize="small" />
                                  </IconButton>
                                  <IconButton
                                    size="small"
                                    color="error"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      onDelete(menu);
                                    }}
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

      {/* Hierarchy Change Dialog - UPDATED WITH SEARCH */}
      <Dialog 
        open={hierarchyDialog.open} 
        onClose={() => setHierarchyDialog({ 
          open: false, 
          childMenu: null, 
          selectedParentId: null, 
          selectedChildId: null,
          changeParent: false,
          searchParent: '',
          searchChild: ''
        })}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          Change Parent for: <strong>{hierarchyDialog.childMenu?.name}</strong>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <Alert severity="info" sx={{ mb: 2 }}>
              <Typography variant="body2">
                Current: Level {hierarchyDialog.childMenu?.level}
                {hierarchyDialog.childMenu?.parentId && 
                  ` → Parent: ${getMenuName(hierarchyDialog.childMenu.parentId)}`}
              </Typography>
            </Alert>
            
            {/* Checkbox to enable parent change */}
            <FormControlLabel
              control={
                <Checkbox
                  checked={hierarchyDialog.changeParent}
                  onChange={(e) => setHierarchyDialog(prev => ({ 
                    ...prev, 
                    changeParent: e.target.checked,
                    selectedParentId: e.target.checked ? prev.selectedParentId : hierarchyDialog.childMenu?.parentId || null,
                    selectedChildId: null,
                    searchParent: '',
                    searchChild: ''
                  }))}
                />
              }
              label="Change parent menu?"
              sx={{ mb: 3 }}
            />
            
            {hierarchyDialog.changeParent && (
              <Grid container spacing={3}>
                {/* First Dropdown: Select Level 1 Parent */}
                <Grid item xs={12}>
                  <CustomSelectWithSearch
                    label="Select Level 1 Parent"
                    value={hierarchyDialog.selectedParentId}
                    onChange={(value) => setHierarchyDialog(prev => ({ 
                      ...prev, 
                      selectedParentId: value,
                      selectedChildId: null,
                      searchChild: ''
                    }))}
                    options={getLevel1Parents()}
                    searchValue={hierarchyDialog.searchParent}
                    onSearchChange={(value) => setHierarchyDialog(prev => ({ ...prev, searchParent: value }))}
                    searchPlaceholder="Search Level 1 menus..."
                    helperText="Select a Level 1 menu as parent"
                  />
                </Grid>
                
                {/* Second Dropdown: Select Level 2 Child as Parent (if Level 1 parent is selected) */}
                {hierarchyDialog.selectedParentId && (
                  <Grid item xs={12}>
                    <CustomSelectWithSearch
                      label="Or Select Level 2 Menu as Parent"
                      value={hierarchyDialog.selectedChildId}
                      onChange={(value) => setHierarchyDialog(prev => ({ ...prev, selectedChildId: value }))}
                      options={getLevel2ChildrenOfParent()}
                      searchValue={hierarchyDialog.searchChild}
                      onSearchChange={(value) => setHierarchyDialog(prev => ({ ...prev, searchChild: value }))}
                      searchPlaceholder="Search Level 2 menus..."
                      helperText="Optional: Make it a child of a Level 2 menu"
                    />
                  </Grid>
                )}
                
                {/* Visual Hierarchy Preview */}
                <Grid item xs={12}>
                  <Box sx={{ 
                    p: 2, 
                    bgcolor: 'grey.50', 
                    borderRadius: 1,
                    border: '1px solid',
                    borderColor: 'divider',
                    mt: 2
                  }}>
                    <Typography variant="subtitle2" gutterBottom color="primary">
                      New Hierarchy:
                    </Typography>
                    
                    {hierarchyDialog.selectedParentId ? (
                      <Box sx={{ pl: 2 }}>
                        {/* Show Level 1 parent */}
                        <Typography variant="body2">
                          📁 {getMenuName(hierarchyDialog.selectedParentId)} (Level 1)
                        </Typography>
                        
                        {/* If Level 2 child is selected as parent */}
                        {hierarchyDialog.selectedChildId ? (
                          <Box sx={{ pl: 2 }}>
                            <Typography variant="body2">
                              &nbsp;&nbsp;└── 📁 {getMenuName(hierarchyDialog.selectedChildId)} (Level 2)
                              <br />
                              &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;└── 📁 <strong>{hierarchyDialog.childMenu?.name}</strong> (Level 3)
                            </Typography>
                          </Box>
                        ) : (
                          <Typography variant="body2">
                            &nbsp;&nbsp;└── 📁 <strong>{hierarchyDialog.childMenu?.name}</strong> (Level 2)
                          </Typography>
                        )}
                      </Box>
                    ) : (
                      <Typography variant="body2">
                        📁 <strong>{hierarchyDialog.childMenu?.name}</strong> (Top Level - Level 1)
                      </Typography>
                    )}
                    
                    {/* Level calculation */}
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
                      {hierarchyDialog.selectedChildId 
                        ? `Will become Level 3 (Child of Level 2)`
                        : hierarchyDialog.selectedParentId
                        ? `Will become Level 2 (Child of Level 1)`
                        : 'Will become Level 1 (Top Level)'}
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            )}
            
            {/* Instructions when checkbox is unchecked */}
            {!hierarchyDialog.changeParent && (
              <Alert severity="info" sx={{ mt: 2 }}>
                <Typography variant="body2">
                  Check the box above to change the parent of "{hierarchyDialog.childMenu?.name}".
                  Currently it will remain under: {hierarchyDialog.childMenu?.parentId 
                    ? getMenuName(hierarchyDialog.childMenu.parentId) 
                    : 'Top Level'}
                </Typography>
              </Alert>
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setHierarchyDialog({ 
            open: false, 
            childMenu: null, 
            selectedParentId: null, 
            selectedChildId: null,
            changeParent: false,
            searchParent: '',
            searchChild: ''
          })}>
            Cancel
          </Button>
          <Button 
            onClick={handleConfirmHierarchyChange} 
            variant="contained"
          >
            {hierarchyDialog.changeParent ? 'Update Parent' : 'Keep Current'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default MenuListTable;