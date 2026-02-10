import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  Box,
  Typography,
  Grid,
  Avatar,
  Button,
  Slider,
  Alert,
  Tabs,
  Tab,
  Chip,
} from "@mui/material";
import {
  Crop as CropIcon,
  ZoomIn as ZoomInIcon,
  ZoomOut as ZoomOutIcon,
  CenterFocusStrong as CenterFocusStrongIcon,
  FitScreen as FitScreenIcon,
  CropFree as CropFreeIcon,
  GridView as GridViewIcon,
  AspectRatio as AspectRatioIcon,
  Image as ImageIcon,
} from "@mui/icons-material";
import { useSelector } from "react-redux";

const CropStep = ({ images, onCropChange, gridSize }) => {
  const imageMap = useSelector((state) => state.homeBanner.images);
  const [selectedTab, setSelectedTab] = useState(0);
  const [cropSettings, setCropSettings] = useState({});
  const [imageDimensions, setImageDimensions] = useState({});

  /* --------------------- GRID CONFIGURATION --------------------- */
  const gridConfig = useMemo(() => {
    if (gridSize && gridSize.cols && gridSize.rows) {
      return {
        cols: gridSize.cols,
        rows: gridSize.rows,
        label: `${gridSize.cols}×${gridSize.rows} Grid`,
        aspectRatio: gridSize.cols / gridSize.rows
      };
    }
    
    // Default grid configuration (3x2)
    return {
      cols: 3,
      rows: 2,
      label: "3×2 Grid",
      aspectRatio: 1.5
    };
  }, [gridSize]);

  /* --------------------- GET IMAGE URL --------------------- */
  const getImageUrl = useCallback((image) => {
    if (!image) return null;
    
    // For new images with preview
    if (image.preview) return image.preview;
    
    // For existing images, get from imageMap using ID
    const imageId = image.id || image.imageId || image.url;
    if (imageId && imageMap[imageId]) {
      return imageMap[imageId];
    }
    
    // Fallback to any available URL property
    return image.url || image.imageUrl || image.displayUrl || null;
  }, [imageMap]);

  /* --------------------- DEFAULT SETTINGS --------------------- */
  const getDefaultSettings = useCallback((index) => ({
    x: 50,
    y: 50,
    zoom: 100,
    gridX: 2.5,  // Default to center of 3x2 grid
    gridY: 1,
  }), []);

  /* --------------------- CALCULATE GRID POSITION --------------------- */
  const calculateGridPosition = useCallback((xPercent, yPercent) => ({
    gridX: (xPercent / 100) * gridConfig.cols,
    gridY: (yPercent / 100) * gridConfig.rows
  }), [gridConfig]);

  /* --------------------- INITIALIZE CROP SETTINGS --------------------- */
  useEffect(() => {
    if (images.length > 0) {
      const initialSettings = {};
      images.forEach((image, index) => {
        if (image.cropSettings) {
          initialSettings[index] = {
            ...image.cropSettings,
            ...calculateGridPosition(
              image.cropSettings.x || 50,
              image.cropSettings.y || 50
            )
          };
        } else {
          initialSettings[index] = getDefaultSettings(index);
        }
      });
      setCropSettings(initialSettings);
    }
  }, [images, getDefaultSettings, calculateGridPosition]);

  /* --------------------- LOAD IMAGE DIMENSIONS --------------------- */
  useEffect(() => {
    const currentImage = images[selectedTab];
    if (!currentImage) return;

    const imageUrl = getImageUrl(currentImage);
    if (!imageUrl) return;

    const img = new Image();
    img.src = imageUrl;
    
    img.onload = () => {
      setImageDimensions(prev => ({
        ...prev,
        [selectedTab]: {
          width: img.width,
          height: img.height,
          naturalWidth: img.naturalWidth,
          naturalHeight: img.naturalHeight,
          aspectRatio: img.naturalWidth / img.naturalHeight,
        }
      }));

      // Auto-adjust if no crop settings
      if (!cropSettings[selectedTab]) {
        autoAdjustForGrid(img.naturalWidth / img.naturalHeight, selectedTab);
      }
    };
    
    img.onerror = () => {
      console.warn(`Failed to load image for tab ${selectedTab}`);
    };
  }, [selectedTab, images, getImageUrl, cropSettings]);

  /* --------------------- AUTO ADJUST --------------------- */
  const autoAdjustForGrid = useCallback((imgAspectRatio, index) => {
    const gridAspectRatio = gridConfig.aspectRatio;
    let newZoom = 100;

    if (imgAspectRatio > gridAspectRatio) {
      newZoom = Math.min(200, Math.max(60, (gridAspectRatio / imgAspectRatio) * 100));
    } else {
      newZoom = Math.min(200, Math.max(60, (imgAspectRatio / gridAspectRatio) * 100));
    }

    const newSettings = {
      ...getDefaultSettings(index),
      zoom: newZoom,
    };

    setCropSettings(prev => ({
      ...prev,
      [index]: newSettings
    }));
    onCropChange(index, newSettings);
  }, [gridConfig, getDefaultSettings, onCropChange]);

  /* --------------------- HANDLERS --------------------- */
  const handleTabChange = useCallback((event, newValue) => {
    setSelectedTab(newValue);
  }, []);

  const handleSliderChange = useCallback((field, value) => {
    const current = cropSettings[selectedTab] || getDefaultSettings(selectedTab);
    
    const newSettings = {
      ...current,
      [field]: value,
      ...(field === 'x' || field === 'y' 
        ? calculateGridPosition(
            field === 'x' ? value : current.x,
            field === 'y' ? value : current.y
          )
        : {}
      ),
    };
    
    setCropSettings(prev => ({
      ...prev,
      [selectedTab]: newSettings
    }));
    onCropChange(selectedTab, newSettings);
  }, [selectedTab, cropSettings, getDefaultSettings, calculateGridPosition, onCropChange]);

  const handleCropAction = useCallback((type) => {
    const current = cropSettings[selectedTab] || getDefaultSettings(selectedTab);
    const imgData = imageDimensions[selectedTab];
    
    let newSettings = { ...current };
    
    switch (type) {
      case 'grid-fit':
        if (imgData) {
          const imgAspect = imgData.aspectRatio;
          const gridAspect = gridConfig.aspectRatio;
          newSettings.zoom = imgAspect > gridAspect
            ? Math.min(200, Math.max(60, (gridAspect / imgAspect) * 100))
            : Math.min(200, Math.max(60, (imgAspect / gridAspect) * 100));
        }
        newSettings.x = 50;
        newSettings.y = 50;
        break;
        
      case 'fill-grid':
        newSettings.zoom = 130;
        newSettings.x = 50;
        newSettings.y = 50;
        break;
        
      case 'center':
        newSettings.x = 50;
        newSettings.y = 50;
        break;
        
      default:
        break;
    }
    
    newSettings = {
      ...newSettings,
      ...calculateGridPosition(newSettings.x, newSettings.y)
    };
    
    setCropSettings(prev => ({
      ...prev,
      [selectedTab]: newSettings
    }));
    onCropChange(selectedTab, newSettings);
  }, [selectedTab, cropSettings, imageDimensions, gridConfig, getDefaultSettings, calculateGridPosition, onCropChange]);

  const applyPreset = useCallback((preset) => {
    const current = cropSettings[selectedTab] || getDefaultSettings(selectedTab);
    
    const newSettings = {
      ...current,
      ...preset,
      ...((preset.x !== undefined || preset.y !== undefined)
        ? calculateGridPosition(
            preset.x !== undefined ? preset.x : current.x,
            preset.y !== undefined ? preset.y : current.y
          )
        : {}
      ),
    };
    
    setCropSettings(prev => ({
      ...prev,
      [selectedTab]: newSettings
    }));
    onCropChange(selectedTab, newSettings);
  }, [selectedTab, cropSettings, getDefaultSettings, calculateGridPosition, onCropChange]);

  /* --------------------- RENDER HELPERS --------------------- */
  const getCurrentSettings = useCallback(() => {
    return cropSettings[selectedTab] || getDefaultSettings(selectedTab);
  }, [selectedTab, cropSettings, getDefaultSettings]);

  const currentSettings = getCurrentSettings();
  const currentImage = images[selectedTab];
  const imageUrl = getImageUrl(currentImage);

  if (images.length === 0) {
    return (
      <Alert severity="warning" icon={<ImageIcon />}>
        No images to crop. Please go back and upload images first.
      </Alert>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Box>
          <Typography variant="subtitle2" gutterBottom fontWeight="medium">
            Adjust Image Position
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Position images within the grid layout
          </Typography>
        </Box>
        <Chip 
          icon={<GridViewIcon />} 
          label={gridConfig.label}
          color="primary"
          variant="outlined"
          size="small"
        />
      </Box>

      {/* Image Tabs */}
      <Tabs 
        value={selectedTab} 
        onChange={handleTabChange} 
        sx={{ mb: 2 }}
        variant="scrollable"
        scrollButtons="auto"
      >
        {images.map((image, index) => (
          <Tab 
            key={index}
            icon={
              <Avatar 
                src={getImageUrl(image)}
                sx={{ 
                  width: 28, 
                  height: 28,
                  border: selectedTab === index ? '2px solid #1976d2' : '1px solid #e0e0e0'
                }}
              />
            }
            label={`Img ${index + 1}`}
          />
        ))}
      </Tabs>

      <Grid container spacing={3}>
        {/* Preview Column */}
        <Grid item xs={12} md={6}>
          <Typography variant="body2" gutterBottom color="text.secondary">
            Click image to set position
          </Typography>
          
          <Box
            sx={{ 
              position: 'relative', 
              width: '100%', 
              height: '280px',
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 2,
              overflow: 'hidden',
              backgroundColor: 'grey.50',
              cursor: 'crosshair'
            }}
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const x = ((e.clientX - rect.left) / rect.width) * 100;
              const y = ((e.clientY - rect.top) / rect.height) * 100;
              
              const snappedX = Math.round(Math.max(0, Math.min(100, x)) / 5) * 5;
              const snappedY = Math.round(Math.max(0, Math.min(100, y)) / 5) * 5;
              
              handleSliderChange('x', snappedX);
              handleSliderChange('y', snappedY);
            }}
          >
            {imageUrl ? (
              <img
                src={imageUrl}
                alt={`Crop preview ${selectedTab + 1}`}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition: `${currentSettings.x}% ${currentSettings.y}%`,
                  transform: `scale(${currentSettings.zoom / 100})`,
                  transformOrigin: 'center',
                }}
              />
            ) : (
              <Box sx={{ 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                height: '100%' 
              }}>
                <ImageIcon sx={{ fontSize: 48, color: 'grey.400' }} />
              </Box>
            )}
            
            {/* Grid overlay */}
            <Box sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              backgroundImage: `
                repeating-linear-gradient(to right, transparent, transparent ${100/gridConfig.cols - 0.2}%, rgba(255,255,255,0.3) ${100/gridConfig.cols - 0.2}%, rgba(255,255,255,0.3) ${100/gridConfig.cols}%),
                repeating-linear-gradient(to bottom, transparent, transparent ${100/gridConfig.rows - 0.2}%, rgba(255,255,255,0.3) ${100/gridConfig.rows - 0.2}%, rgba(255,255,255,0.3) ${100/gridConfig.rows}%)
              `,
              pointerEvents: 'none',
            }} />
            
            {/* Position indicator */}
            <Box
              sx={{
                position: 'absolute',
                top: `${currentSettings.y}%`,
                left: `${currentSettings.x}%`,
                transform: 'translate(-50%, -50%)',
                width: '12px',
                height: '12px',
                backgroundColor: 'primary.main',
                border: '2px solid white',
                borderRadius: '50%',
                boxShadow: 2,
                pointerEvents: 'none',
              }}
            />
          </Box>
          
          {/* Position Info */}
          <Box sx={{ 
            mt: 1, 
            p: 1.5, 
            bgcolor: 'grey.50', 
            borderRadius: 1,
            display: 'flex',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 1
          }}>
            <Box>
              <Typography variant="caption" color="text.secondary" display="block">
                Position
              </Typography>
              <Typography variant="body2" fontWeight="medium">
                {currentSettings.x.toFixed(0)}%, {currentSettings.y.toFixed(0)}%
              </Typography>
            </Box>
            <Box>
              <Typography variant="caption" color="text.secondary" display="block">
                Grid Cell
              </Typography>
              <Typography variant="body2" fontWeight="medium">
                {currentSettings.gridX?.toFixed(1) || '0.0'}, {currentSettings.gridY?.toFixed(1) || '0.0'}
              </Typography>
            </Box>
            <Box>
              <Typography variant="caption" color="text.secondary" display="block">
                Zoom
              </Typography>
              <Typography variant="body2" fontWeight="medium">
                {currentSettings.zoom}%
              </Typography>
            </Box>
          </Box>
        </Grid>

        {/* Controls Column */}
        <Grid item xs={12} md={6}>
          <Typography variant="body2" gutterBottom fontWeight="medium">
            Adjustment Controls
          </Typography>

          {/* Quick Actions */}
          <Box sx={{ mb: 3 }}>
            <Typography variant="caption" color="text.secondary" display="block" gutterBottom>
              Quick Actions
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              <Button
                size="small"
                variant="contained"
                startIcon={<FitScreenIcon />}
                onClick={() => handleCropAction('grid-fit')}
                fullWidth
                sx={{ flex: 1, minWidth: '140px' }}
              >
                Fit to Grid
              </Button>
              <Button
                size="small"
                variant="outlined"
                startIcon={<CenterFocusStrongIcon />}
                onClick={() => handleCropAction('center')}
                fullWidth
                sx={{ flex: 1, minWidth: '140px' }}
              >
                Center
              </Button>
            </Box>
          </Box>

          {/* Position Controls */}
          <Box sx={{ mb: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="body2" color="text.secondary">
                Horizontal
              </Typography>
              <Typography variant="body2" fontWeight="medium">
                {currentSettings.x}%
              </Typography>
            </Box>
            <Slider
              value={currentSettings.x}
              onChange={(e, value) => handleSliderChange('x', value)}
              size="small"
              min={0}
              max={100}
            />
          </Box>

          <Box sx={{ mb: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="body2" color="text.secondary">
                Vertical
              </Typography>
              <Typography variant="body2" fontWeight="medium">
                {currentSettings.y}%
              </Typography>
            </Box>
            <Slider
              value={currentSettings.y}
              onChange={(e, value) => handleSliderChange('y', value)}
              size="small"
              min={0}
              max={100}
            />
          </Box>

          <Box sx={{ mb: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="body2" color="text.secondary">
                Zoom
              </Typography>
              <Typography variant="body2" fontWeight="medium">
                {currentSettings.zoom}%
              </Typography>
            </Box>
            <Slider
              value={currentSettings.zoom}
              onChange={(e, value) => handleSliderChange('zoom', value)}
              size="small"
              min={10}
              max={300}
              step={5}
            />
            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1, mt: 1 }}>
              <Button
                size="small"
                startIcon={<ZoomOutIcon />}
                onClick={() => applyPreset({ zoom: Math.max(10, currentSettings.zoom - 25) })}
              >
                Zoom Out
              </Button>
              <Button
                size="small"
                startIcon={<ZoomInIcon />}
                onClick={() => applyPreset({ zoom: Math.min(300, currentSettings.zoom + 25) })}
              >
                Zoom In
              </Button>
              <Button
                size="small"
                startIcon={<AspectRatioIcon />}
                onClick={() => applyPreset({ zoom: 100 })}
              >
                Reset
              </Button>
            </Box>
          </Box>

          {/* Image Info */}
          {imageDimensions[selectedTab] && (
            <Alert severity="info" icon={<ImageIcon />}>
              <Typography variant="caption" component="div">
                Image: {imageDimensions[selectedTab].naturalWidth}×{imageDimensions[selectedTab].naturalHeight}px
              </Typography>
            </Alert>
          )}
        </Grid>
      </Grid>
    </Box>
  );
};

export default CropStep;