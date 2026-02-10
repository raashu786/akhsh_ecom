// MultipleLocationDialog.tsx
import React from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  TextField,
  Button,
  Typography,
  CircularProgress,
  InputAdornment,
  IconButton,
  Box,
  Grid,
} from "@mui/material";
import { Fade } from "@mui/material";
import { Add as AddIcon, Remove as RemoveIcon } from "@mui/icons-material";

interface MultipleLocationDialogProps {
  open: boolean;
  onClose: () => void;
  multipleLocations: string[];
  onAddLocationField: () => void;
  onRemoveLocationField: (index: number) => void;
  onLocationNameChange: (index: number, value: string) => void;
  level: number;
  selectedParent: any;
  onSave: () => Promise<void>;
  loading: boolean;
}

const MultipleLocationDialog: React.FC<MultipleLocationDialogProps> = ({
  open,
  onClose,
  multipleLocations,
  onAddLocationField,
  onRemoveLocationField,
  onLocationNameChange,
  level,
  selectedParent,
  onSave,
  loading,
}) => {
  const validLocationsCount = multipleLocations.filter(location => location.trim()).length;

  return (
    <Dialog 
      open={open} 
      onClose={() => !loading && onClose()} 
      maxWidth="sm" 
      fullWidth
      TransitionComponent={Fade}
    >
      <DialogTitle sx={{ pb: 1 }}>
        Add Multiple Locations
        <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.5 }}>
          Level: {level} • Parent: {level === 1 ? 'None' : selectedParent?.name || 'None'}
        </Typography>
      </DialogTitle>
      <DialogContent>
        <List>
          {multipleLocations.map((location, index) => (
            <ListItem key={index} sx={{ px: 0, py: 1 }}>
              <TextField
                fullWidth
                label={`Location ${index + 1}`}
                value={location}
                onChange={(e) => onLocationNameChange(index, e.target.value)}
                disabled={loading}
                InputProps={{
                  startAdornment: index === 0 && (
                    <InputAdornment position="start">
                      <IconButton
                        onClick={onAddLocationField}
                        edge="start"
                        size="small"
                        disabled={loading}
                        sx={{ mr: -1 }}
                      >
                        <AddIcon fontSize="small" />
                      </IconButton>
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => onRemoveLocationField(index)}
                        edge="end"
                        size="small"
                        disabled={loading || multipleLocations.length === 1}
                        sx={{ ml: -1 }}
                      >
                        <RemoveIcon fontSize="small" />
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
            </ListItem>
          ))}
        </List>
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
          <Button
            variant="outlined"
            onClick={onAddLocationField}
            startIcon={<AddIcon />}
            disabled={loading}
            sx={{ width: '200px' }}
          >
            Add Another
          </Button>
        </Box>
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
          onClick={onSave} 
          variant="contained"
          disabled={validLocationsCount === 0 || loading}
          startIcon={loading ? <CircularProgress size={20} /> : null}
        >
          Create {validLocationsCount} {validLocationsCount === 1 ? 'Location' : 'Locations'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default MultipleLocationDialog;