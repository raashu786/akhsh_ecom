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
} from "@mui/material";
import { Fade } from "@mui/material";
import { Add as AddIcon, Remove as RemoveIcon } from "@mui/icons-material";

interface MultipleMenuDialogProps {
  open: boolean;
  onClose: () => void;
  multipleMenus: string[];
  onAddMenuField: () => void;
  onRemoveMenuField: (index: number) => void;
  onMenuNameChange: (index: number, value: string) => void;
  level: number;
  selectedL1: any;
  selectedL2: any;
  onSave: () => Promise<void>;
  loading: boolean;
}

const MultipleMenuDialog: React.FC<MultipleMenuDialogProps> = ({
  open,
  onClose,
  multipleMenus,
  onAddMenuField,
  onRemoveMenuField,
  onMenuNameChange,
  level,
  selectedL1,
  selectedL2,
  onSave,
  loading,
}) => {
  const validMenusCount = multipleMenus.filter(menu => menu.trim()).length;

  return (
    <Dialog 
      open={open} 
      onClose={() => !loading && onClose()} 
      maxWidth="sm" 
      fullWidth
      TransitionComponent={Fade}
    >
      <DialogTitle sx={{ pb: 1 }}>
        Add Multiple Menus
        <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.5 }}>
          Level: {level} • Parent: {level === 1 ? 'None' : level === 2 ? selectedL1?.name : selectedL2?.name}
        </Typography>
      </DialogTitle>
      <DialogContent>
        <List>
          {multipleMenus.map((menu, index) => (
            <ListItem key={index} sx={{ px: 0, py: 1 }}>
              <TextField
                fullWidth
                label={`Menu ${index + 1}`}
                value={menu}
                onChange={(e) => onMenuNameChange(index, e.target.value)}
                disabled={loading}
                InputProps={{
                  startAdornment: index === 0 && (
                    <InputAdornment position="start">
                      <IconButton
                        onClick={onAddMenuField}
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
                        onClick={() => onRemoveMenuField(index)}
                        edge="end"
                        size="small"
                        disabled={loading || multipleMenus.length === 1}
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
            onClick={onAddMenuField}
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
          disabled={validMenusCount === 0 || loading}
          startIcon={loading ? <CircularProgress size={20} /> : null}
        >
          Create {validMenusCount} {validMenusCount === 1 ? 'Menu' : 'Menus'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default MultipleMenuDialog;