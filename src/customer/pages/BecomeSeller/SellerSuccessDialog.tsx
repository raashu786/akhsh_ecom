import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Slide,
} from '@mui/material';
import { TransitionProps } from '@mui/material/transitions';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import Confetti from 'react-confetti';
import useWindowSize from 'react-use/lib/useWindowSize';
import React from 'react';

interface SellerSuccessDialogProps {
  dialogOpen: boolean;
  setDialogOpen: (open: boolean) => void;
  setIsLoginPage: (value: boolean) => void;
  countdown: number;
}

const Transition = React.forwardRef(function Transition(
  props: TransitionProps & { children: React.ReactElement },
  ref: React.Ref<unknown>
) {
  return <Slide direction="down" ref={ref} {...props} />;
});

const SellerSuccessDialog: React.FC<SellerSuccessDialogProps> = ({
  dialogOpen,
  setDialogOpen,
  setIsLoginPage,
  countdown,
}) => {
  const { width, height } = useWindowSize();

  return (
    <>
      {dialogOpen && <Confetti width={width} height={height} numberOfPieces={200} />}
      <Dialog
        open={dialogOpen}
        onClose={() => {}}
        TransitionComponent={Transition}
        keepMounted
        maxWidth="xs"
        fullWidth
        sx={{
          '& .MuiPaper-root': {
            borderRadius: '16px',
            padding: '16px',
            background: '#f0fdf4',
            boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
          },
        }}
      >
        <DialogTitle
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            color: 'green',
            fontWeight: 'bold',
            fontSize: '20px',
          }}
        >
          <CheckCircleOutlineIcon fontSize="large" />
          Seller Registration Successful
        </DialogTitle>

        <DialogContent dividers>
          <Typography sx={{ mb: 1.5, fontSize: '15px', color: '#374151' }}>
            🎉 Congratulations! Your seller account has been created successfully.
          </Typography>

          <Typography sx={{ mb: 1, fontSize: '14px', color: '#4b5563' }}>
            A confirmation email has been sent to your registered email address with your login details.
          </Typography>

          <Typography sx={{ fontStyle: 'italic', fontSize: '14px', color: '#6b7280', mt: 2 }}>
            Redirecting to login in <strong>{countdown}</strong> seconds...
          </Typography>
        </DialogContent>

        <DialogActions sx={{ justifyContent: 'center', p: 2 }}>
          <Button
            variant="contained"
            color="success"
            onClick={() => {
              setDialogOpen(false);
              setIsLoginPage(true);
            }}
            sx={{
              px: 4,
              py: 1.2,
              borderRadius: '8px',
              fontWeight: 'bold',
              textTransform: 'none',
              fontSize: '14px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
              transition: 'transform 0.2s ease-in-out',
              '&:hover': {
                transform: 'scale(1.03)',
              },
            }}
          >
            OK, Go to Login Now
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default SellerSuccessDialog;
