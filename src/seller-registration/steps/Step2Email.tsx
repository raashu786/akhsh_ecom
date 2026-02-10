import {
  Box,
  Button,
  Divider,
  TextField,
  Typography,
} from "@mui/material";
import { useState } from "react";
import { useAppDispatch, useAppSelector } from "../../Redux Toolkit/Store";
import { saveEmailPassword, setGoogleLogin } from "../../Redux Toolkit/Customer/Customer/SellerRegistrationSlice";



export default function Step2Email() {
  const dispatch = useAppDispatch();
  const { sellerId } = useAppSelector((s) => s.sellerRegistration);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <Box>
      <Typography variant="h6">Email Verification</Typography>

      <TextField
        fullWidth
        label="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        margin="normal"
      />

      <TextField
        fullWidth
        label="Password"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        margin="normal"
      />

      <Button
        fullWidth
        variant="contained"
        onClick={() =>
          dispatch(
            saveEmailPassword({
              sellerId: sellerId!,
              email,
              password,
            })
          )
        }
      >
        Verify Email
      </Button>

      <Divider sx={{ my: 2 }}>OR</Divider>

      <Button
        fullWidth
        variant="outlined"
        onClick={() => dispatch(setGoogleLogin({ email }))}
      >
        Continue with Google
      </Button>
    </Box>
  );
}
