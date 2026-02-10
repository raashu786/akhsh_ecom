import React from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Typography,
  CircularProgress,
} from "@mui/material";
import { Fade } from "@mui/material";

interface CreateEditDialogProps {
  open: boolean;
  onClose: () => void;
  dialogMode: 'create' | 'edit';
  menuName: string;
  onMenuNameChange: (name: string) => void;
  level: number;
  selectedL1: any;
  selectedL2: any;
  currentMenu: any;
  onSave: () => Promise<void>;
  loading: boolean;
}

const CreateEditDialog: React.FC<CreateEditDialogProps> = ({
  open,
  onClose,
  dialogMode,
  menuName,
  onMenuNameChange,
  level,
  selectedL1,
  selectedL2,
  currentMenu,
  onSave,
  loading,
}) => {
  return (
    <Dialog 
      open={open} 
      onClose={() => !loading && onClose()} 
      maxWidth="sm" 
      fullWidth
      TransitionComponent={Fade}
    >
      <DialogTitle sx={{ pb: 1 }}>
        {dialogMode === 'create' ? 'Create New Menu' : 'Edit Menu'}
        <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.5 }}>
          Level: {level} • Parent: {level === 1 ? 'None' : level === 2 ? selectedL1?.name : selectedL2?.name}
        </Typography>
      </DialogTitle>
      <DialogContent>
        <TextField
          autoFocus
          margin="dense"
          label="Menu Name"
          fullWidth
          variant="outlined"
          value={menuName}
          onChange={(e) => onMenuNameChange(e.target.value)}
          sx={{ mt: 2 }}
          disabled={loading}
          error={menuName.trim() === ''}
          helperText={menuName.trim() === '' ? "Menu name is required" : ""}
        />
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
          disabled={!menuName.trim() || loading}
          startIcon={loading ? <CircularProgress size={20} /> : null}
        >
          {dialogMode === 'create' ? 'Create Menu' : 'Save Changes'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default CreateEditDialog;