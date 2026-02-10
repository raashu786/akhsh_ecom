import React from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  CircularProgress,
} from "@mui/material";
import { Delete as DeleteIcon } from "@mui/icons-material";
import { Fade } from "@mui/material";

interface DeleteConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  isBulkDelete: boolean;
  menuToDelete: any;
  selectedRowsCount: number;
  onConfirm: () => Promise<void>;
  loading: boolean;
}

const DeleteConfirmDialog: React.FC<DeleteConfirmDialogProps> = ({
  open,
  onClose,
  isBulkDelete,
  menuToDelete,
  selectedRowsCount,
  onConfirm,
  loading,
}) => {
  return (
    <Dialog
      open={open}
      onClose={() => !loading && onClose()}
      maxWidth="xs"
      TransitionComponent={Fade}
    >
      <DialogTitle>
        {isBulkDelete ? `Delete ${selectedRowsCount} Menus` : 'Delete Menu'}
      </DialogTitle>
      <DialogContent>
        <Typography>
          {isBulkDelete 
            ? `Are you sure you want to delete ${selectedRowsCount} selected menus? This action cannot be undone.`
            : `Are you sure you want to delete the menu "${menuToDelete?.name}"? This action cannot be undone.`
          }
        </Typography>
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
          onClick={onConfirm} 
          variant="contained"
          color="error"
          disabled={loading}
          startIcon={loading ? <CircularProgress size={20} /> : <DeleteIcon />}
        >
          {isBulkDelete ? `Delete ${selectedRowsCount} Items` : 'Delete'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default DeleteConfirmDialog;