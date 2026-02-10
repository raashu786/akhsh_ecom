// DeleteConfirmLocationDialog.tsx
import React from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  CircularProgress,
  Alert,
} from "@mui/material";

interface DeleteConfirmLocationDialogProps {
  open: boolean;
  onClose: () => void;
  isBulkDelete: boolean;
  locationToDelete: any;
  selectedRowsCount: number;
  onConfirm: () => Promise<void>;
  loading: boolean;
}

const DeleteConfirmLocationDialog: React.FC<DeleteConfirmLocationDialogProps> = ({
  open,
  onClose,
  isBulkDelete,
  locationToDelete,
  selectedRowsCount,
  onConfirm,
  loading,
}) => {
  return (
    <Dialog open={open} onClose={() => !loading && onClose()}>
      <DialogTitle>
        {isBulkDelete ? 'Delete Multiple Locations' : 'Delete Location'}
      </DialogTitle>
      <DialogContent>
        {isBulkDelete ? (
          <>
            <Alert severity="warning" sx={{ mb: 2 }}>
              You are about to delete {selectedRowsCount} location(s).
            </Alert>
            <Typography>
              This action cannot be undone. Are you sure you want to continue?
            </Typography>
          </>
        ) : (
          <>
            <Alert severity="warning" sx={{ mb: 2 }}>
              You are about to delete "{locationToDelete?.name}".
            </Alert>
            <Typography>
              This location will be permanently removed from the system.
              This action cannot be undone.
            </Typography>
          </>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={loading} color="inherit">
          Cancel
        </Button>
        <Button 
          onClick={onConfirm} 
          variant="contained" 
          color="error"
          disabled={loading}
          startIcon={loading ? <CircularProgress size={20} /> : null}
        >
          {isBulkDelete ? `Delete ${selectedRowsCount} Locations` : 'Delete Location'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default DeleteConfirmLocationDialog;