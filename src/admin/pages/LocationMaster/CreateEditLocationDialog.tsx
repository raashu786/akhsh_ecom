// CreateEditLocationDialog.tsx - FIXED for 4-level hierarchy
import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Typography,
  CircularProgress,
  Box,
  MenuItem,
  Grid,
  Alert,
  Chip,
} from "@mui/material";
import { Fade } from "@mui/material";

interface CreateEditLocationDialogProps {
  open: boolean;
  onClose: () => void;
  dialogMode: 'create' | 'edit';
  locationData: {
    name: string;
    slug: string;
    level: number;
    parentId: number | null;
    isActive: boolean;
    sortOrder: number;
    latitude?: number;
    longitude?: number;
  };
  onLocationDataChange: (data: any) => void;
  level: number;
  selectedParent: any;
  selectedL1: any; // Add for Country
  selectedL2: any; // Add for State
  selectedL3: any; // Add for District
  currentLocation: any;
  onSave: () => Promise<void>;
  loading: boolean;
  availableParents: any[];
}

const CreateEditLocationDialog: React.FC<CreateEditLocationDialogProps> = ({
  open,
  onClose,
  dialogMode,
  locationData,
  onLocationDataChange,
  level,
  selectedParent,
  selectedL1,
  selectedL2,
  selectedL3,
  currentLocation,
  onSave,
  loading,
  availableParents,
}) => {
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Get level label
  const getLevelLabel = (levelNum: number) => {
    switch (levelNum) {
      case 1: return 'Country';
      case 2: return 'State';
      case 3: return 'District';
      case 4: return 'City';
      default: return `Level ${levelNum}`;
    }
  };

  // Get parent context for the current level
  const getParentContext = () => {
    switch (level) {
      case 1: // Creating Country - no parent
        return { name: 'None', level: 'Top Level' };
      case 2: // Creating State - parent is Country
        return { 
          name: selectedL1?.name || 'None', 
          level: getLevelLabel(1) 
        };
      case 3: // Creating District - parent is State
        return { 
          name: selectedL2?.name || 'None', 
          level: getLevelLabel(2) 
        };
      case 4: // Creating City - parent is District
        return { 
          name: selectedL3?.name || 'None', 
          level: getLevelLabel(3) 
        };
      default:
        return { name: 'None', level: 'Unknown' };
    }
  };

  // Get available parents for the current level
  const getFilteredParents = () => {
    if (dialogMode === 'edit') {
      // When editing, show parents that are one level below current location's level
      return availableParents.filter(parent => 
        parent.level === (currentLocation?.level || 1) - 1
      );
    } else {
      // When creating, show parents for the current UI level
      return availableParents.filter(parent => 
        parent.level === level - 1
      );
    }
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!locationData.name.trim()) newErrors.name = "Name is required";
    if (!locationData.slug.trim()) newErrors.slug = "Slug is required";
    
    // Validate parent selection for non-Level 1
    if (locationData.level > 1 && !locationData.parentId) {
      newErrors.parentId = "Parent is required for this level";
    }
    
    return newErrors;
  };

  const handleSave = async () => {
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    await onSave();
  };

  const generateSlug = (name: string) => {
    return name.toLowerCase()
      .replace(/[^\w\s]/g, '')
      .replace(/\s+/g, '-');
  };

  // Auto-calculate level based on parent selection
  const handleParentChange = (parentId: number | null) => {
    const parent = availableParents.find(p => p.id === parentId);
    const newLevel = parent ? parent.level + 1 : 1;
    
    onLocationDataChange({ 
      ...locationData, 
      parentId: parentId,
      level: newLevel 
    });
  };

  // When dialog opens, set the correct level based on context
  useEffect(() => {
    if (open && dialogMode === 'create') {
      // Set initial level to current UI level
      onLocationDataChange({
        ...locationData,
        level: level,
        // Auto-set parent based on current selection
        parentId: level === 2 ? selectedL1?.id || null :
                  level === 3 ? selectedL2?.id || null :
                  level === 4 ? selectedL3?.id || null : null
      });
    }
  }, [open, dialogMode, level]);

  const parentContext = getParentContext();
  const filteredParents = getFilteredParents();

  return (
    <Dialog 
      open={open} 
      onClose={() => !loading && onClose()} 
      maxWidth="sm" 
      fullWidth
      TransitionComponent={Fade}
    >
      <DialogTitle sx={{ pb: 1 }}>
        {dialogMode === 'create' 
          ? `Create New ${getLevelLabel(level)}`
          : `Edit ${currentLocation?.name || 'Location'}`}
        
        {dialogMode === 'create' && (
          <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Chip 
                label={`Level ${level}`} 
                size="small" 
                color={level === 1 ? "primary" : 
                       level === 2 ? "secondary" : 
                       level === 3 ? "warning" : "success"}
                sx={{ height: 20 }}
              />
              <span>•</span>
              <span>Parent: {parentContext.name} ({parentContext.level})</span>
            </Box>
          </Typography>
        )}
      </DialogTitle>
      
      <DialogContent>
        {/* Context Alert */}
        {dialogMode === 'create' && (
          <Alert severity="info" sx={{ mb: 2 }}>
            <Typography variant="body2">
              Creating a new <strong>{getLevelLabel(level)}</strong>
              {level > 1 && (
                <>
                  {' under '}
                  <strong>{parentContext.name}</strong> ({parentContext.level})
                </>
              )}
            </Typography>
          </Alert>
        )}

        <Grid container spacing={2} sx={{ mt: 1 }}>
          {/* Name Field */}
          <Grid item xs={12}>
            <TextField
              fullWidth
              label={`${getLevelLabel(level)} Name`}
              value={locationData.name}
              onChange={(e) => {
                const newName = e.target.value;
                onLocationDataChange({ 
                  ...locationData, 
                  name: newName,
                  slug: generateSlug(newName)
                });
                setErrors({ ...errors, name: '' });
              }}
              error={!!errors.name}
              helperText={errors.name}
              disabled={loading}
              autoFocus
            />
          </Grid>

          {/* Slug Field */}
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Slug"
              value={locationData.slug}
              onChange={(e) => {
                onLocationDataChange({ ...locationData, slug: e.target.value });
                setErrors({ ...errors, slug: '' });
              }}
              error={!!errors.slug}
              helperText={errors.slug}
              disabled={loading}
            />
          </Grid>

          {/* Level Field (Read-only for create, editable for edit) */}
          <Grid item xs={6}>
            <TextField
              fullWidth
              select
              label="Level"
              value={locationData.level}
              onChange={(e) => {
                const newLevel = parseInt(e.target.value);
                onLocationDataChange({ 
                  ...locationData, 
                  level: newLevel,
                  // Reset parent when level changes
                  parentId: newLevel === 1 ? null : locationData.parentId
                });
              }}
              disabled={dialogMode === 'create' || loading}
              helperText={dialogMode === 'create' ? 'Auto-set based on current view' : ''}
            >
              <MenuItem value={1}>Level 1 - Country</MenuItem>
              <MenuItem value={2}>Level 2 - State</MenuItem>
              <MenuItem value={3}>Level 3 - District</MenuItem>
              <MenuItem value={4}>Level 4 - City</MenuItem>
            </TextField>
          </Grid>

          {/* Parent Field */}
          <Grid item xs={6}>
            <TextField
              fullWidth
              select
              label={`Parent ${getLevelLabel(locationData.level - 1)}`}
              value={locationData.parentId || ''}
              onChange={(e) => {
                const parentId = e.target.value ? parseInt(e.target.value) : null;
                handleParentChange(parentId);
                setErrors({ ...errors, parentId: '' });
              }}
              disabled={loading || locationData.level === 1}
              error={!!errors.parentId}
              helperText={errors.parentId}
            >
              <MenuItem value="">
                <em>No Parent</em>
              </MenuItem>
              {filteredParents.map(parent => (
                <MenuItem key={parent.id} value={parent.id}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <span>{parent.name}</span>
                    <Chip 
                      label={`L${parent.level}`} 
                      size="small" 
                      variant="outlined"
                      sx={{ height: 18, fontSize: '0.7rem' }}
                    />
                  </Box>
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          {/* Coordinates */}
          <Grid item xs={6}>
            <TextField
              fullWidth
              label="Latitude"
              type="number"
              value={locationData.latitude || ''}
              onChange={(e) => onLocationDataChange({ 
                ...locationData, 
                latitude: e.target.value ? parseFloat(e.target.value) : undefined 
              })}
              disabled={loading}
              inputProps={{ step: "0.000001" }}
            />
          </Grid>
          <Grid item xs={6}>
            <TextField
              fullWidth
              label="Longitude"
              type="number"
              value={locationData.longitude || ''}
              onChange={(e) => onLocationDataChange({ 
                ...locationData, 
                longitude: e.target.value ? parseFloat(e.target.value) : undefined 
              })}
              disabled={loading}
              inputProps={{ step: "0.000001" }}
            />
          </Grid>
        </Grid>
      </DialogContent>
      
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button 
          onClick={onClose} 
          disabled={loading}
          color="inherit"
        >
          Cancel
        </Button>
        <Button 
          onClick={handleSave} 
          variant="contained"
          disabled={loading}
          startIcon={loading ? <CircularProgress size={20} /> : null}
        >
          {dialogMode === 'create' 
            ? `Create ${getLevelLabel(level)}`
            : 'Save Changes'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default CreateEditLocationDialog;