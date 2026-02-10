// LocationListTable.tsx - FIXED VERSION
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
  Sort as SortIcon,
  AccountTree as ParentIcon,
} from "@mui/icons-material";
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';

interface Location {
  id: number;
  name: string;
  slug: string;
  level: number;
  parentId?: number | null;
  isActive: boolean;
  sortOrder: number;
  latitude?: number;
  longitude?: number;
}

interface LocationListTableProps {
  rows: Location[];
  onRowClick: (location: Location) => void;
  onEdit: (location: Location) => void;
  onDelete: (location: Location) => void;
  onToggleActive: (id: number, active: boolean) => Promise<void>;
  onReorder: (newRows: Location[]) => void;
  selectedRows: number[];
  onSelectedRowsChange: (ids: number[]) => void;
  loading: boolean;
  onChangeParent?: (childId: number, parentId: number | null) => Promise<void>;
  allLocations?: Location[];
}

const LocationListTable: React.FC<LocationListTableProps> = ({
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
  allLocations = [],
}) => {
  const [localLoading, setLocalLoading] = useState<number | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [filteredRows, setFilteredRows] = useState<Location[]>(rows);
  const [hierarchyDialog, setHierarchyDialog] = useState<{
    open: boolean;
    childLocation: Location | null;
    selectedParentId: number | null;
    selectedChildId: number | null;
    changeParent: boolean;
    searchParent: string;
    searchChild: string;
    searchThirdLevel?: string;
    selectedThirdLevelId?: number | null;
  }>({
    open: false,
    childLocation: null,
    selectedParentId: null,
    selectedChildId: null,
    selectedThirdLevelId: null,
    changeParent: false,
    searchParent: '',
    searchChild: '',
    searchThirdLevel: '',
  });
  
  const [filters, setFilters] = useState({
    status: 'all',
    level: 'all',
    sortBy: 'sortOrder',
    sortOrder: 'asc',
    search: '',
  });

  // Apply filters
  useEffect(() => {
    let result = [...rows];

    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      result = result.filter(location => 
        location.name.toLowerCase().includes(searchTerm) ||
        location.slug.toLowerCase().includes(searchTerm)
      );
    }

    if (filters.status !== 'all') {
      result = result.filter(location => 
        filters.status === 'active' ? location.isActive : !location.isActive
      );
    }

    if (filters.level !== 'all') {
      const levelNum = parseInt(filters.level);
      result = result.filter(location => location.level === levelNum);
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

  // Get locations for specific level with filtering
  const getLocationsByLevel = (level: number, excludeId?: number) => {
    let filtered = allLocations.filter(location => 
      location.isActive &&
      location.level === level
    );
    
    if (excludeId) {
      filtered = filtered.filter(location => location.id !== excludeId);
    }
    
    return filtered;
  };

  // Get compatible parents based on child location level
  const getCompatibleParents = () => {
    const childLevel = hierarchyDialog.childLocation?.level;
    if (!childLevel) return [];
    
    const compatibleLevels: number[] = [];
    
    // Determine which levels can be parents for this child
    switch (childLevel) {
      case 1:
        // Level 1 can only be top level (no parent)
        return [];
      case 2:
        // Level 2 can have Level 1 as parent
        compatibleLevels.push(1);
        break;
      case 3:
        // Level 3 can have Level 2 as parent
        compatibleLevels.push(2);
        break;
      case 4:
        // Level 4 can have Level 3 as parent
        compatibleLevels.push(3);
        break;
    }
    
    // Get all compatible parents
    const compatibleParents: Location[] = [];
    compatibleLevels.forEach(level => {
      compatibleParents.push(...getLocationsByLevel(level, hierarchyDialog.childLocation?.id));
    });
    
    // Filter by search
    if (hierarchyDialog.searchParent) {
      const searchTerm = hierarchyDialog.searchParent.toLowerCase();
      return compatibleParents.filter(location => 
        location.name.toLowerCase().includes(searchTerm)
      );
    }
    
    return compatibleParents;
  };

  // Get children of selected parent (for multi-level selection)
  const getChildrenOfParent = (parentId: number, targetLevel: number) => {
    if (!parentId) return [];
    
    const parent = allLocations.find(l => l.id === parentId);
    if (!parent) return [];
    
    // Check if this parent can have children of target level
    if (parent.level !== targetLevel - 1) return [];
    
    const filtered = allLocations.filter(location => 
      location.parentId === parentId &&
      location.level === targetLevel &&
      location.id !== hierarchyDialog.childLocation?.id &&
      location.isActive
    );

    if (hierarchyDialog.searchChild) {
      const searchTerm = hierarchyDialog.searchChild.toLowerCase();
      return filtered.filter(location => 
        location.name.toLowerCase().includes(searchTerm)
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
      sortOrder: index
    }));
    
    onReorder(updatedRows);
  };

  const isRowClickable = (location: Location) => {
    if (location.level === 4) return false; // Cities are leaf nodes
    return location.isActive;
  };

  const handleRowClick = (location: Location, e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('.MuiCheckbox-root') ||
        (e.target as HTMLElement).closest('.MuiIconButton-root') ||
        (e.target as HTMLElement).closest('.order-number-badge')) {
      return;
    }
    
    if (!isRowClickable(location)) {
      e.stopPropagation();
      return;
    }
    onRowClick(location);
  };

  const handleHierarchyChangeClick = (childLocation: Location, e: React.MouseEvent) => {
    e.stopPropagation();
    
    // Preselect appropriate parent based on level
    let preselectedParentId = null;
    let preselectedChildId = null;
    let preselectedThirdLevelId = null;
    
    if (childLocation.parentId) {
      const parent = allLocations.find(l => l.id === childLocation.parentId);
      if (parent) {
        switch (childLocation.level) {
          case 2:
            preselectedParentId = parent.id; // Level 1 parent
            break;
          case 3:
            // For Level 3, parent is Level 2, so we need to find Level 1 grandparent
            preselectedChildId = parent.id; // Level 2 parent
            const grandparent = allLocations.find(l => l.id === parent.parentId);
            if (grandparent) {
              preselectedParentId = grandparent.id; // Level 1 grandparent
            }
            break;
          case 4:
            // For Level 4, parent is Level 3, so we need to find Level 2 and Level 1 ancestors
            preselectedThirdLevelId = parent.id; // Level 3 parent
            const level2Parent = allLocations.find(l => l.id === parent.parentId);
            if (level2Parent) {
              preselectedChildId = level2Parent.id; // Level 2 grandparent
              const level1Parent = allLocations.find(l => l.id === level2Parent.parentId);
              if (level1Parent) {
                preselectedParentId = level1Parent.id; // Level 1 great-grandparent
              }
            }
            break;
        }
      }
    }
    
    setHierarchyDialog({
      open: true,
      childLocation,
      selectedParentId: preselectedParentId,
      selectedChildId: preselectedChildId,
      selectedThirdLevelId: preselectedThirdLevelId,
      changeParent: false,
      searchParent: '',
      searchChild: '',
      searchThirdLevel: '',
    });
  };

  const handleConfirmHierarchyChange = async () => {
    if (!hierarchyDialog.childLocation || !onChangeParent) return;
    
    try {
      let parentId = null;
      if (hierarchyDialog.changeParent) {
        // Determine the final parent based on selections
        if (hierarchyDialog.childLocation.level === 4 && hierarchyDialog.selectedThirdLevelId) {
          parentId = hierarchyDialog.selectedThirdLevelId; // Level 3 parent
        } else if (hierarchyDialog.selectedChildId) {
          parentId = hierarchyDialog.selectedChildId; // Level 2 parent
        } else if (hierarchyDialog.selectedParentId) {
          parentId = hierarchyDialog.selectedParentId; // Level 1 parent
        }
      } else {
        parentId = hierarchyDialog.childLocation.parentId || null;
      }
      
      await onChangeParent(hierarchyDialog.childLocation.id, parentId);
      setHierarchyDialog({ 
        open: false, 
        childLocation: null, 
        selectedParentId: null, 
        selectedChildId: null,
        selectedThirdLevelId: null,
        changeParent: false,
        searchParent: '',
        searchChild: '',
        searchThirdLevel: '',
      });
    } catch (error) {
      console.error('Error changing hierarchy:', error);
    }
  };

  const getLocationName = (locationId: number | null | undefined): string => {
    if (!locationId) return "Top Level";
    const location = allLocations.find(l => l.id === locationId);
    return location ? location.name : "Unknown";
  };

  const getLevelLabel = (level: number) => {
    switch (level) {
      case 1: return 'Country';
      case 2: return 'State';
      case 3: return 'District';
      case 4: return 'City';
      default: return `Level ${level}`;
    }
  };

  const getLevelIcon = (level: number) => {
    switch (level) {
      case 1: return '🌍';
      case 2: return '🏛️';
      case 3: return '🗺️';
      case 4: return '🏙️';
      default: return '📍';
    }
  };

  const getLevelColor = (level: number) => {
    switch (level) {
      case 1: return 'primary';
      case 2: return 'info';
      case 3: return 'warning';
      case 4: return 'success';
      default: return 'default';
    }
  };

  // Custom Select with search - IMPROVED VERSION
 const CustomSelectWithSearch = ({ 
  label, 
  value, // This accepts number | null | undefined
  onChange, 
  options, 
  searchValue,
  onSearchChange,
  searchPlaceholder,
  helperText,
  disabled = false
}: {
  label: string;
  value: number | null | undefined; // CHANGE: Allow undefined
  onChange: (value: number | null) => void;
  options: Location[];
  searchValue: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder: string;
  helperText?: string;
  disabled?: boolean;
}) => {
  const filteredOptions = options.filter(location => 
    !searchValue || location.name.toLowerCase().includes(searchValue.toLowerCase())
  );

    return (
      <FormControl fullWidth disabled={disabled}>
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
          <Box sx={{ p: 1, borderBottom: '1px solid', borderColor: 'divider' }}>
            <TextField
              fullWidth
              size="small"
              placeholder={searchPlaceholder}
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
              onClick={(e) => e.stopPropagation()}
              disabled={disabled}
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
          
          {!searchValue && (
            <MenuItem value="">
              <em>No Parent (Make it Top Level)</em>
            </MenuItem>
          )}
          
          {filteredOptions.length > 0 ? (
            filteredOptions.map(location => (
              <MenuItem key={location.id} value={location.id}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Typography>{location.name}</Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', ml: 1 }}>
                    <Typography 
                      variant="caption" 
                      color={
                        location.level === 1 ? "primary.main" : 
                        location.level === 2 ? "info.main" : 
                        location.level === 3 ? "warning.main" : 
                        "success.main"
                      }
                      sx={{ lineHeight: 1, fontWeight: 'bold' }}
                    >
                      {getLevelLabel(location.level)} (Level {location.level})
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1 }}>
                      Order: {location.sortOrder + 1}
                      {location.parentId && ` • Parent: ${getLocationName(location.parentId)}`}
                    </Typography>
                  </Box>
                </Box>
              </MenuItem>
            ))
          ) : (
            <MenuItem disabled>
              <Typography color="text.secondary" align="center">
                {searchValue ? 'No matching locations found' : 'No available locations'}
              </Typography>
            </MenuItem>
          )}
        </Select>
        {helperText && <FormHelperText>{helperText}</FormHelperText>}
      </FormControl>
    );
  };

  // Determine which dropdowns to show based on location level
  const renderParentDropdowns = () => {
    const childLevel = hierarchyDialog.childLocation?.level;
    if (!childLevel) return null;
    
    switch (childLevel) {
      case 1:
        return (
          <Alert severity="info">
            Level 1 locations (Countries) cannot have parents. They are at the top of the hierarchy.
          </Alert>
        );
      
      case 2:
        return (
          <CustomSelectWithSearch
            label={`Select ${getLevelLabel(1)} as Parent`}
            value={hierarchyDialog.selectedParentId}
            onChange={(value) => setHierarchyDialog(prev => ({ 
              ...prev, 
              selectedParentId: value,
              selectedChildId: null,
              selectedThirdLevelId: null,
              searchChild: '',
              searchThirdLevel: ''
            }))}
            options={getLocationsByLevel(1, hierarchyDialog.childLocation?.id)}
            searchValue={hierarchyDialog.searchParent}
            onSearchChange={(value) => setHierarchyDialog(prev => ({ ...prev, searchParent: value }))}
            searchPlaceholder={`Search ${getLevelLabel(1).toLowerCase()}s...`}
            helperText={`Select a ${getLevelLabel(1)} to be the parent of this ${getLevelLabel(2)}`}
          />
        );
      
      case 3:
        return (
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <CustomSelectWithSearch
                label={`Select ${getLevelLabel(1)}`}
                value={hierarchyDialog.selectedParentId}
                onChange={(value) => setHierarchyDialog(prev => ({ 
                  ...prev, 
                  selectedParentId: value,
                  selectedChildId: null,
                  selectedThirdLevelId: null,
                  searchChild: '',
                  searchThirdLevel: ''
                }))}
                options={getLocationsByLevel(1, hierarchyDialog.childLocation?.id)}
                searchValue={hierarchyDialog.searchParent}
                onSearchChange={(value) => setHierarchyDialog(prev => ({ ...prev, searchParent: value }))}
                searchPlaceholder={`Search ${getLevelLabel(1).toLowerCase()}s...`}
                helperText={`First, select a ${getLevelLabel(1)}`}
              />
            </Grid>
            
            {hierarchyDialog.selectedParentId && (
              <Grid item xs={12}>
                <CustomSelectWithSearch
                  label={`Select ${getLevelLabel(2)} as Parent`}
                  value={hierarchyDialog.selectedChildId}
                  onChange={(value) => setHierarchyDialog(prev => ({ 
                    ...prev, 
                    selectedChildId: value,
                    selectedThirdLevelId: null,
                    searchThirdLevel: ''
                  }))}
                  options={getChildrenOfParent(hierarchyDialog.selectedParentId, 2)}
                  searchValue={hierarchyDialog.searchChild}
                  onSearchChange={(value) => setHierarchyDialog(prev => ({ ...prev, searchChild: value }))}
                  searchPlaceholder={`Search ${getLevelLabel(2).toLowerCase()}s...`}
                  helperText={`Select a ${getLevelLabel(2)} under the chosen ${getLevelLabel(1)}`}
                />
              </Grid>
            )}
          </Grid>
        );
      
      case 4:
        return (
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <CustomSelectWithSearch
                label={`Select ${getLevelLabel(1)}`}
                value={hierarchyDialog.selectedParentId}
                onChange={(value) => setHierarchyDialog(prev => ({ 
                  ...prev, 
                  selectedParentId: value,
                  selectedChildId: null,
                  selectedThirdLevelId: null,
                  searchChild: '',
                  searchThirdLevel: ''
                }))}
                options={getLocationsByLevel(1, hierarchyDialog.childLocation?.id)}
                searchValue={hierarchyDialog.searchParent}
                onSearchChange={(value) => setHierarchyDialog(prev => ({ ...prev, searchParent: value }))}
                searchPlaceholder={`Search ${getLevelLabel(1).toLowerCase()}s...`}
                helperText={`First, select a ${getLevelLabel(1)}`}
              />
            </Grid>
            
            {hierarchyDialog.selectedParentId && (
              <Grid item xs={12}>
                <CustomSelectWithSearch
                  label={`Select ${getLevelLabel(2)}`}
                  value={hierarchyDialog.selectedChildId}
                  onChange={(value) => setHierarchyDialog(prev => ({ 
                    ...prev, 
                    selectedChildId: value,
                    selectedThirdLevelId: null,
                    searchThirdLevel: ''
                  }))}
                  options={getChildrenOfParent(hierarchyDialog.selectedParentId, 2)}
                  searchValue={hierarchyDialog.searchChild}
                  onSearchChange={(value) => setHierarchyDialog(prev => ({ ...prev, searchChild: value }))}
                  searchPlaceholder={`Search ${getLevelLabel(2).toLowerCase()}s...`}
                  helperText={`Select a ${getLevelLabel(2)} under the chosen ${getLevelLabel(1)}`}
                />
              </Grid>
            )}
            
            {hierarchyDialog.selectedChildId && (
              <Grid item xs={12}>
                <CustomSelectWithSearch
                  label={`Select ${getLevelLabel(3)} as Parent`}
                  value={hierarchyDialog.selectedThirdLevelId}
                  onChange={(value) => setHierarchyDialog(prev => ({ 
                    ...prev, 
                    selectedThirdLevelId: value
                  }))}
                  options={getChildrenOfParent(hierarchyDialog.selectedChildId, 3)}
                  searchValue={hierarchyDialog.searchThirdLevel || ''}
                  onSearchChange={(value) => setHierarchyDialog(prev => ({ ...prev, searchThirdLevel: value }))}
                  searchPlaceholder={`Search ${getLevelLabel(3).toLowerCase()}s...`}
                  helperText={`Select a ${getLevelLabel(3)} under the chosen ${getLevelLabel(2)}`}
                />
              </Grid>
            )}
          </Grid>
        );
      
      default:
        return (
          <CustomSelectWithSearch
            label="Select Parent"
            value={hierarchyDialog.selectedParentId}
            onChange={(value) => setHierarchyDialog(prev => ({ ...prev, selectedParentId: value }))}
            options={getCompatibleParents()}
            searchValue={hierarchyDialog.searchParent}
            onSearchChange={(value) => setHierarchyDialog(prev => ({ ...prev, searchParent: value }))}
            searchPlaceholder="Search parents..."
            helperText="Select a parent location"
          />
        );
    }
  };

  // Render hierarchy preview
  const renderHierarchyPreview = () => {
    if (!hierarchyDialog.childLocation) return null;
    
    const childLevel = hierarchyDialog.childLocation.level;
    let previewText = '';
    
    if (!hierarchyDialog.changeParent) {
      previewText = `Will remain as ${getLevelLabel(childLevel)}`;
      if (hierarchyDialog.childLocation.parentId) {
        previewText += ` under ${getLocationName(hierarchyDialog.childLocation.parentId)}`;
      } else {
        previewText += ' (Top Level)';
      }
      return previewText;
    }
    
    switch (childLevel) {
      case 2:
        if (hierarchyDialog.selectedParentId) {
          return `${getLevelIcon(1)} ${getLocationName(hierarchyDialog.selectedParentId)} (${getLevelLabel(1)})
                  └── ${getLevelIcon(2)} ${hierarchyDialog.childLocation.name} (${getLevelLabel(2)})`;
        }
        return `${getLevelIcon(2)} ${hierarchyDialog.childLocation.name} (${getLevelLabel(2)} - Top Level)`;
      
      case 3:
        if (hierarchyDialog.selectedChildId) {
          return `${getLevelIcon(1)} ${getLocationName(hierarchyDialog.selectedParentId)} (${getLevelLabel(1)})
                  └── ${getLevelIcon(2)} ${getLocationName(hierarchyDialog.selectedChildId)} (${getLevelLabel(2)})
                  └── ${getLevelIcon(3)} ${hierarchyDialog.childLocation.name} (${getLevelLabel(3)})`;
        } else if (hierarchyDialog.selectedParentId) {
          return `${getLevelIcon(1)} ${getLocationName(hierarchyDialog.selectedParentId)} (${getLevelLabel(1)})
                 └── ${getLevelIcon(3)} ${hierarchyDialog.childLocation.name} (${getLevelLabel(3)})`;
        }
        return `${getLevelIcon(3)} ${hierarchyDialog.childLocation.name} (${getLevelLabel(3)} - Top Level)`;
      
      case 4:
        if (hierarchyDialog.selectedThirdLevelId) {
          return `${getLevelIcon(1)} ${getLocationName(hierarchyDialog.selectedParentId)} (${getLevelLabel(1)})
                 └── ${getLevelIcon(2)} ${getLocationName(hierarchyDialog.selectedChildId)} (${getLevelLabel(2)})
                 └── ${getLevelIcon(3)} ${getLocationName(hierarchyDialog.selectedThirdLevelId)} (${getLevelLabel(3)})
                  └── ${getLevelIcon(4)} ${hierarchyDialog.childLocation.name} (${getLevelLabel(4)})`;
        } else if (hierarchyDialog.selectedChildId) {
          return `${getLevelIcon(1)} ${getLocationName(hierarchyDialog.selectedParentId)} (${getLevelLabel(1)})
                  └── ${getLevelIcon(2)} ${getLocationName(hierarchyDialog.selectedChildId)} (${getLevelLabel(2)})
                  └── ${getLevelIcon(4)} ${hierarchyDialog.childLocation.name} (${getLevelLabel(4)})`;
        } else if (hierarchyDialog.selectedParentId) {
          return `${getLevelIcon(1)} ${getLocationName(hierarchyDialog.selectedParentId)} (${getLevelLabel(1)})
                 └── ${getLevelIcon(4)} ${hierarchyDialog.childLocation.name} (${getLevelLabel(4)})`;
        }
        return `${getLevelIcon(4)} ${hierarchyDialog.childLocation.name} (${getLevelLabel(4)} - Top Level)`;
      
      default:
        return `${getLevelIcon(childLevel)} ${hierarchyDialog.childLocation.name} (${getLevelLabel(childLevel)})`;
    }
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
                <Grid item xs={12} md={3}>
                  <TextField
                    fullWidth
                    size="small"
                    placeholder="Search locations..."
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

                <Grid item xs={12} md={2}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Level</InputLabel>
                    <Select
                      value={filters.level}
                      label="Level"
                      onChange={(e) => setFilters(prev => ({ ...prev, level: e.target.value }))}
                    >
                      <MenuItem value="all">All Levels</MenuItem>
                      <MenuItem value="1">Level 1 (Country)</MenuItem>
                      <MenuItem value="2">Level 2 (State)</MenuItem>
                      <MenuItem value="3">Level 3 (District)</MenuItem>
                      <MenuItem value="4">Level 4 (City)</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12} md={2}>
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
                      <MenuItem value="name">Name</MenuItem>
                      <MenuItem value="level">Level</MenuItem>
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
            Showing {filteredRows.length} of {rows.length} locations
            {filters.status !== 'all' && ` • ${filters.status} only`}
            {filters.level !== 'all' && ` • Level ${filters.level} only`}
            {filters.search && ` • Contains: "${filters.search}"`}
          </Typography>
        </Box>

        {/* Location List */}
        <Box sx={{ flexGrow: 1, overflow: 'auto' }}>
          <DragDropContext onDragEnd={onDragEnd}>
            <Droppable droppableId="locations">
              {(provided) => (
                <List {...provided.droppableProps} ref={provided.innerRef}>
                  {filteredRows.map((location, index) => {
                    const clickable = isRowClickable(location);
                    const isSelected = selectedRows.includes(location.id);
                    const position = location.sortOrder + 1;
                    
                    return (
                      <Draggable key={location.id} draggableId={location.id.toString()} index={index}>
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
                              opacity: location.isActive ? 1 : 0.7,
                            }}
                            onClick={(e) => handleRowClick(location, e)}
                          >
                            <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                              <MuiCheckbox
                                checked={isSelected}
                                onChange={() => handleSelectRow(location.id)}
                                onClick={(e) => e.stopPropagation()}
                                size="small"
                                sx={{ mr: 1 }}
                              />
                              
                              <DragHandleIcon 
                                sx={{ 
                                  mr: 2, 
                                  color: location.isActive ? 'text.secondary' : 'text.disabled',
                                  cursor: 'grab'
                                }} 
                              />
                              
                              {/* Level Icon */}
                              <Box
                                sx={{
                                  width: 28,
                                  height: 28,
                                  borderRadius: '50%',
                                  bgcolor: 'action.hover',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  fontSize: '0.875rem',
                                  fontWeight: 600,
                                  color: `${getLevelColor(location.level)}.main`,
                                  mr: 2,
                                }}
                              >
                                {getLevelIcon(location.level)}
                              </Box>
                              
                              <ListItemText
                                primary={
                                  <Typography 
                                    variant="body1" 
                                    sx={{ 
                                      fontWeight: clickable ? 500 : 400,
                                      color: location.isActive ? 'text.primary' : 'text.secondary',
                                    }}
                                  >
                                    {location.name}
                                  </Typography>
                                }
                                secondary={
                                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 0.5 }}>
                                    <Chip
                                      label={`${getLevelLabel(location.level)} (Level ${location.level})`}
                                      size="small"
                                      color={getLevelColor(location.level)}
                                      variant="outlined"
                                      sx={{ height: 20, fontSize: '0.7rem' }}
                                    />
                                    {location.parentId && (
                                      <Typography variant="caption" color="text.danger">
                                        Parent: {getLocationName(location.parentId)}
                                      </Typography>
                                    )}
                                    {location.slug && (
                                      <Chip
                                        label={location.slug}
                                        size="small"
                                        variant="outlined"
                                        sx={{ fontSize: '0.7rem', height: 20 }}
                                      />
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
                                        backgroundColor: location.isActive ? 'primary.main' : 'action.disabled',
                                        color: location.isActive ? 'primary.contrastText' : 'text.disabled',
                                      }
                                    }}
                                  />
                                  
                                  {/* Change Hierarchy Button - FIXED: Now shows for all levels including Level 4 */}
                                  {onChangeParent && location.isActive && (
                                    <Tooltip title="Change Parent">
                                      <IconButton
                                        size="small"
                                        color="primary"
                                        onClick={(e) => handleHierarchyChangeClick(location, e)}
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
                                    id={location.id}
                                    active={location.isActive}
                                  />
                                  
                                  <IconButton
                                    size="small"
                                    color="primary"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      onEdit(location);
                                    }}
                                    disabled={!location.isActive && loading}
                                  >
                                    <EditIcon fontSize="small" />
                                  </IconButton>
                                  <IconButton
                                    size="small"
                                    color="error"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      onDelete(location);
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

      {/* Hierarchy Change Dialog - UPDATED FOR ALL LEVELS */}
      <Dialog 
        open={hierarchyDialog.open} 
        onClose={() => setHierarchyDialog({ 
          open: false, 
          childLocation: null, 
          selectedParentId: null, 
          selectedChildId: null,
          selectedThirdLevelId: null,
          changeParent: false,
          searchParent: '',
          searchChild: '',
          searchThirdLevel: '',
        })}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          Change Parent for: <strong>{hierarchyDialog.childLocation?.name}</strong>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <Alert severity="info" sx={{ mb: 2 }}>
              <Typography variant="body2">
                Current: {getLevelLabel(hierarchyDialog.childLocation?.level || 0)} (Level {hierarchyDialog.childLocation?.level})
                {hierarchyDialog.childLocation?.parentId && 
                  ` → Parent: ${getLocationName(hierarchyDialog.childLocation.parentId)}`}
              </Typography>
            </Alert>
            
            <FormControlLabel
              control={
                <Checkbox
                  checked={hierarchyDialog.changeParent}
                  onChange={(e) => setHierarchyDialog(prev => ({ 
                    ...prev, 
                    changeParent: e.target.checked,
                    selectedParentId: e.target.checked ? prev.selectedParentId : null,
                    selectedChildId: null,
                    selectedThirdLevelId: null,
                    searchParent: '',
                    searchChild: '',
                    searchThirdLevel: '',
                  }))}
                />
              }
              label="Change parent location?"
              sx={{ mb: 3 }}
            />
            
            {hierarchyDialog.changeParent && (
              <>
                {renderParentDropdowns()}
                
                {/* Visual Hierarchy Preview */}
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
                  
                  <Box sx={{ 
                    fontFamily: 'monospace',
                    whiteSpace: 'pre-wrap',
                    fontSize: '0.875rem',
                    lineHeight: 1.5,
                    color: 'text.primary'
                  }}>
                    {renderHierarchyPreview()}
                  </Box>
                  
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
                    {hierarchyDialog.changeParent 
                      ? (() => {
                          const childLevel = hierarchyDialog.childLocation?.level;
                          if (!childLevel) return '';
                          
                          if (hierarchyDialog.childLocation?.level === 4 && hierarchyDialog.selectedThirdLevelId) {
                            return `Will become ${getLevelLabel(4)} (Child of ${getLevelLabel(3)})`;
                          } else if (hierarchyDialog.selectedChildId) {
                            return `Will become ${getLevelLabel(3)} (Child of ${getLevelLabel(2)})`;
                          } else if (hierarchyDialog.selectedParentId) {
                            return `Will become ${getLevelLabel(2)} (Child of ${getLevelLabel(1)})`;
                          } else {
                            return `Will become ${getLevelLabel(1)} (Top Level)`;
                          }
                        })()
                      : `Will remain as ${getLevelLabel(hierarchyDialog.childLocation?.level || 0)} under current parent`}
                  </Typography>
                </Box>
              </>
            )}
            
            {!hierarchyDialog.changeParent && (
              <Alert severity="info" sx={{ mt: 2 }}>
                <Typography variant="body2">
                  Check the box above to change the parent of "{hierarchyDialog.childLocation?.name}".
                  Currently it will remain as a {getLevelLabel(hierarchyDialog.childLocation?.level || 0)} under: {hierarchyDialog.childLocation?.parentId 
                    ? getLocationName(hierarchyDialog.childLocation.parentId) 
                    : 'Top Level'}
                </Typography>
              </Alert>
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setHierarchyDialog({ 
            open: false, 
            childLocation: null, 
            selectedParentId: null, 
            selectedChildId: null,
            selectedThirdLevelId: null,
            changeParent: false,
            searchParent: '',
            searchChild: '',
            searchThirdLevel: '',
          })}>
            Cancel
          </Button>
          <Button 
            onClick={handleConfirmHierarchyChange} 
            variant="contained"
            disabled={hierarchyDialog.changeParent && hierarchyDialog.childLocation?.level === 1}
          >
            {hierarchyDialog.changeParent ? 'Update Parent' : 'Keep Current'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default LocationListTable;