import { Alert, alpha, Avatar, Box, Paper, Snackbar, Typography, useTheme } from "@mui/material";
import React, { useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "../../../Redux Toolkit/Store";
import SellerLoginForm from "./SellerLoginForm";
import { useLocation } from "react-router-dom";
import SellerAccountForm from "./SellerAccountForm";
import SellerSuccessDialog from "./SellerSuccessDialog";
import BecomeSellerRightPage from "./BecomeSellerRightPage";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, AutoAwesome, Login, PersonAdd, SwitchLeft, SwitchRight, Verified } from "@mui/icons-material";

const BecomeSeller = () => {
  const dispatch = useAppDispatch();
  const location = useLocation();
  const [isLoginPage, setIsLoginPage] = useState(false);
  const { sellerAuth } = useAppSelector(store => store);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [newSellerId, setNewSellerId] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(5); // Reduced to 5 seconds
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState<"success" | "error">("success");
const [isHovering, setIsHovering] = useState(false);
  const [isToggling, setIsToggling] = useState(false);
 const theme = useTheme();
  const handleToggle = () => {
    setIsToggling(true);
    setIsLoginPage(!isLoginPage);
    setTimeout(() => setIsToggling(false), 600);
  };
  const handleCloseSnackbar = () => setSnackbarOpen(false);

  // Start countdown and auto-redirect
  useEffect(() => {
    let timer: NodeJS.Timeout;

    if (dialogOpen && countdown > 0) {
      timer = setInterval(() => {
        setCountdown(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            setDialogOpen(false);
            setIsLoginPage(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (timer) clearInterval(timer);
    };
  }, [dialogOpen, countdown]);

  // Monitor Redux state to show notifications
  useEffect(() => {
    if (sellerAuth.sellerCreated) {
      setSnackbarMessage(sellerAuth.sellerCreated);
      setSnackbarSeverity("success");
      setSnackbarOpen(true);
      setNewSellerId("23423GHJUHh"); // Replace with actual ID from response
      setDialogOpen(true);
      setCountdown(5); // Reset countdown
    }
    
    if (sellerAuth.error) {
      setSnackbarMessage(sellerAuth.error);
      setSnackbarSeverity("error");
      setSnackbarOpen(true);
    }
    
    if (sellerAuth.otpSent) {
      setSnackbarMessage("OTP sent successfully!");
      setSnackbarSeverity("success");
      setSnackbarOpen(true);
    }
  }, [sellerAuth.sellerCreated, sellerAuth.error, sellerAuth.otpSent]);
const renderToggleSection = () => (
    <Box >
      <Paper
        elevation={0}
        sx={{
          p: 3,
          background: alpha(theme.palette.primary.main, 0.03),
          border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
          borderRadius: 0,
          position: 'relative',
          overflow: 'hidden',
          backdropFilter: 'blur(10px)',
        }}
      >
        {/* Animated background */}
        <motion.div
          className="absolute inset-0"
          animate={{
            background: isLoginPage 
              ? [
                  'linear-gradient(90deg, #667eea00 0%, #764ba210 50%, #ec489900 100%)',
                  'linear-gradient(90deg, #667eea10 0%, #764ba230 50%, #ec489910 100%)',
                  'linear-gradient(90deg, #667eea00 0%, #764ba210 50%, #ec489900 100%)',
                ]
              : [
                  'linear-gradient(90deg, #ec489900 0%, #764ba210 50%, #667eea00 100%)',
                  'linear-gradient(90deg, #ec489910 0%, #764ba230 50%, #667eea10 100%)',
                  'linear-gradient(90deg, #ec489900 0%, #764ba210 50%, #667eea00 100%)',
                ],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            repeatType: "reverse"
          }}
          style={{
            backgroundSize: '200% 200%',
            opacity: 0.5,
          }}
        />

        <Box display="flex" alignItems="center" justifyContent="center" gap={6} mb={2}>
          {/* Login Section */}
          <motion.div
            initial={false}
            animate={{
              opacity: isLoginPage ? 1 : 0.4,
              scale: isLoginPage ? 1.05 : 1,
            }}
            transition={{ duration: 0.4 }}
            className="relative"
          >
            <Box
              display="flex"
              flexDirection="column"
              alignItems="center"
              sx={{ cursor: 'pointer' }}
              onClick={() => !isLoginPage && handleToggle()}
            >
              <motion.div
                animate={{
                  boxShadow: isLoginPage 
                    ? '0 0 0 8px rgba(102, 126, 234, 0.2)'
                    : '0 0 0 0px rgba(102, 126, 234, 0)',
                }}
                transition={{ duration: 0.3 }}
                style={{ borderRadius: '0%' }}
              >
                <Avatar
                  sx={{
                    width: 40,
                    height: 40,
                    borderRadius:0,
                    bgcolor: isLoginPage 
                      ? alpha(theme.palette.primary.main, 0.15)
                      : alpha('#000', 0.05),
                    color: isLoginPage 
                      ? theme.palette.primary.main
                      : 'text.secondary',
                    border: `2px solid ${isLoginPage 
                      ? alpha(theme.palette.primary.main, 0.3) 
                      : 'transparent'}`,
                    transition: 'all 0.3s ease',
                  }}
                >
                  <Login sx={{ fontSize: 28 }} />
                </Avatar>
              </motion.div>
              
              <Typography
                variant="caption"
                fontWeight={isLoginPage ? "bold" : "normal"}
                color={isLoginPage ? "primary" : "text.secondary"}
                sx={{ mt: 1 ,lineHeight: 1.2 }}
              >
                Sign In
              </Typography>
              
              <AnimatePresence>
                {isLoginPage && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.3 }}
                    className="absolute -top-2 -right-2"
                  >
                    <Verified sx={{ 
                      fontSize: 16, 
                      color: theme.palette.primary.main,
                      filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.2))'
                    }} />
                  </motion.div>
                )}
              </AnimatePresence>
            </Box>
          </motion.div>

          {/* Animated Toggle Button */}
          <motion.div
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onHoverStart={() => setIsHovering(true)}
            onHoverEnd={() => setIsHovering(false)}
          >
            <button
              onClick={handleToggle}
              className="relative flex items-center justify-center w-32 h-12 rounded-full focus:outline-none"
              aria-label={isLoginPage ? "Switch to registration" : "Switch to login"}
            >
              {/* Animated background */}
              <motion.div
                className="absolute inset-0 rounded-0"
                animate={{
                  background: isLoginPage 
                    ? alpha(theme.palette.primary.main, 0.6)
                    : alpha("#1976d2", 0.6),
                 
                }}
                transition={{ duration: 0.4 }}
              />

              {/* Pulsing glow effect */}
              {isHovering && (
                <motion.div
                  className="absolute inset-0 rounded-0"
                  animate={{
                    scale: [1, 1.1, 1],
                    opacity: [0.5, 0.8, 0.5],
                  }}
                  transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    repeatType: "reverse"
                  }}
                  style={{
                    background: isLoginPage
                      ? 'radial-gradient(circle, rgba(102,126,234,0.4) 0%, rgba(118,75,162,0) 70%)'
                      : 'radial-gradient(circle, rgba(236,72,153,0.4) 0%, rgba(139,92,246,0) 70%)',
                  }}
                />
              )}

              {/* Arrow animation */}
              <motion.div
                className="relative z-10"
                animate={{ 
                  x: isLoginPage ? -20 : 20,
                  rotate: isLoginPage ? 180 : 0,
                }}
                transition={{ 
                  type: "spring",
                  stiffness: 200,
                  damping: 20
                }}
              >
                <motion.div
                  animate={{ 
                    x: isHovering ? [0, 5, 0] : 0,
                  }}
                  transition={{ 
                    duration: 0.5,
                    repeat: isHovering ? Infinity : 0,
                    repeatType: "reverse"
                  }}
                >
                  {isLoginPage ? (
                    <ArrowLeft sx={{ color: 'white', fontSize: 28 }} />
                  ) : (
                    <ArrowRight sx={{ color: 'white', fontSize: 28 }} />
                  )}
                </motion.div>
              </motion.div>

              {/* Floating particles */}
              <AnimatePresence>
                {isToggling && (
                  <>
                    {[...Array(5)].map((_, i) => (
                      <motion.div
                        key={i}
                        initial={{ 
                          opacity: 0, 
                          scale: 0,
                          x: 0,
                          y: 0 
                        }}
                        animate={{ 
                          opacity: [0, 1, 0],
                          scale: [0, 1, 0],
                          x: isLoginPage 
                            ? [0, -Math.random() * 60 - 20, -Math.random() * 100 - 40]
                            : [0, Math.random() * 60 + 20, Math.random() * 100 + 40],
                          y: [0, Math.random() * 40 - 20, Math.random() * 80 - 40]
                        }}
                        exit={{ opacity: 0 }}
                        transition={{ 
                          duration: 0.8,
                          delay: i * 0.1,
                          ease: "easeOut"
                        }}
                        className="absolute w-1 h-1 rounded-full"
                        style={{
                          background: isLoginPage
                            ? '#ec4899'
                            : '#667eea',
                          filter: 'blur(1px)'
                        }}
                      />
                    ))}
                  </>
                )}
              </AnimatePresence>

              {/* Switch icon */}
              <motion.div
                className="absolute -bottom-6"
                animate={{
                  rotate: isLoginPage ? 180 : 0,
                }}
                transition={{ duration: 0.4 }}
              >
                {isLoginPage ? (
                  <SwitchRight sx={{ 
                    color: alpha(theme.palette.primary.main, 0.5),
                    fontSize: 20 
                  }} />
                ) : (
                  <SwitchLeft sx={{ 
                    color: alpha('#9c27b0', 0.5),
                    fontSize: 20 
                  }} />
                )}
              </motion.div>
            </button>
          </motion.div>

          {/* Register Section */}
          <motion.div
            initial={false}
            animate={{
              opacity: !isLoginPage ? 1 : 0.4,
              scale: !isLoginPage ? 1.05 : 1,
            }}
            transition={{ duration: 0.4 }}
            className="relative"
          >
            <Box
              display="flex"
              flexDirection="column"
              alignItems="center"
              sx={{ cursor: 'pointer' }}
              onClick={() => isLoginPage && handleToggle()}
            >
              <motion.div
                animate={{
                  boxShadow: !isLoginPage 
                    ? '0 0 0 8px rgba(156, 39, 176, 0.2)'
                    : '0 0 0 0px rgba(156, 39, 176, 0)',
                }}
                transition={{ duration: 0.3 }}
                style={{ borderRadius: '0' }}
              >
                <Avatar
                  sx={{
                    width: 40,
                    height: 40,
                    borderRadius:0,
                    bgcolor: !isLoginPage 
                      ? alpha('#1976d2', 0.15)
                      : alpha('#000', 0.05),
                    color: !isLoginPage 
                      ? '#1976d2'
                      : 'text.secondary',
                    border: `2px solid ${!isLoginPage 
                      ? alpha('#1976d2', 0.3) 
                      : 'transparent'}`,
                    transition: 'all 0.3s ease',
                  }}
                >
                  <PersonAdd sx={{ fontSize: 28 }} />
                </Avatar>
              </motion.div>
              
              <Typography
                variant="caption"
                fontWeight={!isLoginPage ? "bold" : "normal"}
                color={!isLoginPage ? "#1976d2" : "text.secondary"}
                sx={{ mt: 1 ,lineHeight: 1.2 }}
              >
                Register
              </Typography>
              
              <AnimatePresence>
                {!isLoginPage && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.3 }}
                    className="absolute -top-2 -right-2"
                  >
                    <AutoAwesome sx={{ 
                      fontSize: 16, 
                      color: '#1976d2',
                      filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.2))'
                    }} />
                  </motion.div>
                )}
              </AnimatePresence>
            </Box>
          </motion.div>
        </Box>

        {/* Status Text */}
        <Box textAlign="center" mt={2} mb={1}>
          <AnimatePresence mode="wait">
            <motion.div
              key={isLoginPage ? 'login' : 'register'}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
            >
              <Typography variant="caption" color="text.secondary">
                {isLoginPage 
                  ? "Already have an account? Welcome back to your seller dashboard!" 
                  : "New to our platform? Start your journey as a seller today!"}
              </Typography>
            </motion.div>
          </AnimatePresence>
        </Box>

        {/* Subtext with animation */}
        <Box textAlign="center">
          <motion.div
            animate={{
              opacity: [0.4, 1, 0.4],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              repeatType: "reverse"
            }}
          >
            <Typography variant="caption" color="text.secondary">
              {isLoginPage 
                ? "Click to switch to registration" 
                : "Click to switch to login"}
            </Typography>
          </motion.div>
        </Box>

        {/* Connecting line */}
        <motion.div
          className="absolute top-1/2 left-1/4 right-1/4 h-0.5 -translate-y-1/2"
          animate={{
            background: isLoginPage
              ? 'linear-gradient(90deg, transparent 0%, #667eea 50%, transparent 100%)'
              : 'linear-gradient(90deg, transparent 0%, #9c27b0 50%, transparent 100%)',
          }}
          transition={{ duration: 0.4 }}
        >
          {/* Animated dots on line */}
          <motion.div
            className="absolute w-2 h-2 rounded-full -translate-y-1/2"
            animate={{
              left: isLoginPage ? '25%' : '75%',
              background: isLoginPage ? '#667eea' : '#9c27b0',
              boxShadow: isHovering 
                ? `0 0 10px ${isLoginPage ? '#667eea' : '#9c27b0'}`
                : '0 0 0px'
            }}
            transition={{ 
              type: "spring",
              stiffness: 200,
              damping: 20
            }}
          />
        </motion.div>
      </Paper>
    </Box>
  );
  return (
    <>
      <div className="grid md:gap-10 grid-cols-3 min-h-screen">
        <section className="lg:col-span-1 md:col-span-2 col-span-3 p-10 shadow-lg rounded-b-md">
      <AnimatePresence mode="wait">
        <motion.div
          key={isLoginPage ? 'login' : 'register'}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ 
            duration: 0.4,
            ease: "easeInOut"
          }}
        >
          {!isLoginPage ? (
            <SellerAccountForm setIsLoginPage={setIsLoginPage} />
          ) : (
            <SellerLoginForm />
          )}
        </motion.div>
      </AnimatePresence>

      {renderToggleSection()}
        </section>

       <BecomeSellerRightPage />

        {/* Notification Snackbar */}
        <Snackbar
          anchorOrigin={{ vertical: "top", horizontal: "right" }}
          open={snackbarOpen}
          autoHideDuration={4000}
          onClose={handleCloseSnackbar}
        >
          <Alert
            onClose={handleCloseSnackbar}
            severity={snackbarSeverity}
            variant="filled"
            sx={{ width: '100%' }}
          >
            {snackbarMessage}
          </Alert>
        </Snackbar>
      </div>

      {/* Success Dialog */}
      <SellerSuccessDialog
        dialogOpen={dialogOpen}
        setDialogOpen={setDialogOpen}
        setIsLoginPage={setIsLoginPage}
        countdown={countdown}
      />
    </>
  );
};

export default BecomeSeller;