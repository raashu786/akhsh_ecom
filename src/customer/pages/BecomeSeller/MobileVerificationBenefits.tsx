import React, { useState } from 'react';
import { 
  Box, 
  Typography, 
  IconButton, 
  Paper,
  useTheme,
  useMediaQuery,
  Fade
} from '@mui/material';
import { 
  KeyboardArrowUp, 
  KeyboardArrowDown,
  VerifiedUser,
  Notifications,
  FastForward,
  Security
} from '@mui/icons-material';

const MobileVerificationBenefits = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const benefits = [
    {
      title: "Secure Account Access",
      description: "Ensures secure account access through OTP-based authentication",
      icon: <VerifiedUser />,
      color: theme.palette.info.main
    },
    {
      title: "Timely Updates",
      description: "Enables timely delivery of important order and service updates",
      icon: <Notifications />,
      color: theme.palette.success.main
    },
    {
      title: "Faster Checkout",
      description: "Facilitates a faster and more seamless checkout experience",
      icon: <FastForward />,
      color: theme.palette.warning.main
    },
    {
      title: "Enhanced Security",
      description: "Strengthens overall account security and fraud prevention",
      icon: <Security />,
      color: theme.palette.error.main
    }
  ];

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % benefits.length);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + benefits.length) % benefits.length);
  };

  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 2, md: 3 },
        borderRadius: 2,
        border: `1px solid ${theme.palette.divider}`,
        bgcolor: 'background.paper',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      {/* Header Section */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          mb: 2
        }}
      >
        <Box>
          <Typography
            variant="h6"
            fontWeight={600}
            color="primary.main"
            gutterBottom
          >
            Why mobile number verification is required
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {currentIndex + 1} of {benefits.length} benefits
          </Typography>
        </Box>

        {/* Navigation Controls */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
          <IconButton
            size="small"
            onClick={handlePrev}
            disabled={currentIndex === 0}
            sx={{
              borderRadius: 1,
              bgcolor: theme.palette.action.hover,
              '&:hover': {
                bgcolor: theme.palette.action.selected
              }
            }}
          >
            <KeyboardArrowUp />
          </IconButton>
          <IconButton
            size="small"
            onClick={handleNext}
            disabled={currentIndex === benefits.length - 1}
            sx={{
              borderRadius: 1,
              bgcolor: theme.palette.action.hover,
              '&:hover': {
                bgcolor: theme.palette.action.selected
              }
            }}
          >
            <KeyboardArrowDown />
          </IconButton>
        </Box>
      </Box>

      {/* Main Content - Carousel Style */}
      <Fade in key={currentIndex}>
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: 'flex-start',
            gap: 2,
            p: 2,
            borderRadius: 2,
            bgcolor: theme.palette.grey[50],
            border: `1px solid ${theme.palette.divider}`,
            minHeight: 120
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              minWidth: 56,
              height: 56,
              borderRadius: 2,
              bgcolor: `${benefits[currentIndex].color}15`,
              color: benefits[currentIndex].color
            }}
          >
            {benefits[currentIndex].icon}
          </Box>

          <Box>
            <Typography
              variant="subtitle1"
              fontWeight={600}
              color="text.primary"
              gutterBottom
            >
              {benefits[currentIndex].title}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {benefits[currentIndex].description}
            </Typography>
          </Box>
        </Box>
      </Fade>

      {/* Progress Dots */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 1,
          mt: 2
        }}
      >
        {benefits.map((_, index) => (
          <Box
            key={index}
            onClick={() => setCurrentIndex(index)}
            sx={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              bgcolor: currentIndex === index 
                ? theme.palette.primary.main 
                : theme.palette.action.disabledBackground,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              '&:hover': {
                bgcolor: currentIndex === index 
                  ? theme.palette.primary.dark 
                  : theme.palette.action.disabled
              }
            }}
          />
        ))}
      </Box>

      {/* Alternative: Compact List View */}
      {!isMobile && (
        <Box sx={{ mt: 3, pt: 2, borderTop: `1px solid ${theme.palette.divider}` }}>
          <Typography variant="caption" color="text.secondary" fontWeight={500}>
            All benefits at a glance:
          </Typography>
          <Box component="ul" sx={{ pl: 2, mb: 0, mt: 1 }}>
            {benefits.map((benefit, index) => (
              <Box
                component="li"
                key={index}
                sx={{
                  typography: 'body2',
                  color: currentIndex === index ? 'primary.main' : 'text.secondary',
                  fontWeight: currentIndex === index ? 600 : 400,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                  mb: 0.5,
                  cursor: 'pointer',
                  '&:hover': {
                    color: 'primary.main'
                  }
                }}
                onClick={() => setCurrentIndex(index)}
              >
                <Box
                  sx={{
                    width: 4,
                    height: 4,
                    borderRadius: '50%',
                    bgcolor: currentIndex === index ? 'primary.main' : 'transparent',
                    border: `1px solid ${currentIndex === index ? 'primary.main' : theme.palette.text.secondary}`
                  }}
                />
                {benefit.description}
              </Box>
            ))}
          </Box>
        </Box>
      )}
    </Paper>
  );
};

export default MobileVerificationBenefits;