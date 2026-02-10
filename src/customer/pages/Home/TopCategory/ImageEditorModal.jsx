import React, { useState, useCallback, useRef, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  IconButton,
  Slider,
  Typography,
  CircularProgress,
  Tabs,
  Tab,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Paper,
  Grid,
  Chip,
  Switch,
  FormControlLabel,
  Tooltip,
  Divider,
  Alert,
} from '@mui/material';
import {
  Crop as CropIcon,
  ZoomIn as ZoomInIcon,
  ZoomOut as ZoomOutIcon,
  RotateCcw  as RotateLeftIcon,
  RotateCw  as RotateRightIcon,
  XSquare  as CloseIcon,
  FlipHorizontal as FlipHorizontalIcon,
  FlipVertical as FlipVerticalIcon,
  Grid as GridIcon,
  Circle as CircleIcon,
  Square as SquareIcon,
  Download as DownloadIcon,
  RefreshCw as RefreshIcon,
  Contrast as ContrastIcon,
  Droplet as BrightnessIcon,
  Thermometer as TemperatureIcon,
  Sun as SaturationIcon,
  Palette as PaletteIcon,
  Image as ImageIcon,
  Check as CheckIcon,
  Ruler as RulerIcon,
  Eye as EyeIcon,
  EyeOff as EyeOffIcon,
} from 'lucide-react';
import Cropper from 'react-easy-crop';
import { ChromePicker } from 'react-color';

// Import all utility functions
import {
  getCroppedImg,
  applyFiltersToBlob,
  applyCircularMaskToBlob,
  addBackgroundToBlob,
  resizeBlob,
  getFilterStyle,
} from './ImageUtils';

// Aspect ratio presets
const ASPECT_RATIOS = [
  { label: 'Free', value: NaN },
  { label: 'Square (1:1)', value: 1 },
  { label: 'Portrait (2:3)', value: 2/3 },
  { label: 'Landscape (3:2)', value: 3/2 },
  { label: 'Instagram Post (4:5)', value: 4/5 },
  { label: 'Instagram Story (9:16)', value: 9/16 },
  { label: 'Banner (3:1)', value: 3/1 },
  { label: 'Custom', value: 'custom' },
];

// Filter presets
const FILTER_PRESETS = [
  { name: 'Original', filter: '' },
  { name: 'Vintage', filter: 'sepia(0.5) brightness(0.9) contrast(1.1)' },
  { name: 'Black & White', filter: 'grayscale(100%)' },
  { name: 'Cool', filter: 'brightness(1.1) hue-rotate(180deg)' },
  { name: 'Warm', filter: 'brightness(1.1) sepia(0.3)' },
  { name: 'High Contrast', filter: 'contrast(1.5) saturate(1.5)' },
  { name: 'Invert', filter: 'invert(100%)' },
];

const ImageEditorModal = ({
  open,
  onClose,
  imageSrc,
  onSave,
  initialShape = 'rect',
}) => {
  // State for cropping
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  
  // State for shape and aspect ratio
  const [shape, setShape] = useState(initialShape);
  const [aspectRatio, setAspectRatio] = useState(1);
  const [customAspect, setCustomAspect] = useState({ width: 1, height: 1 });
  
  // State for filters
  const [activeTab, setActiveTab] = useState(0);
  const [filters, setFilters] = useState({
    brightness: 100,
    contrast: 100,
    saturation: 100,
    hue: 0,
    blur: 0,
    opacity: 100,
  });
  
  // State for background
  const [showBackground, setShowBackground] = useState(true);
  const [backgroundColor, setBackgroundColor] = useState('#ffffff');
  const [backgroundOpacity, setBackgroundOpacity] = useState(100);
  const [removeBgEnabled, setRemoveBgEnabled] = useState(false);
  const [isRemovingBg, setIsRemovingBg] = useState(false);
  
  // State for dimensions
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
  const [maintainAspect, setMaintainAspect] = useState(true);
  
  // UI state
  const [loading, setLoading] = useState(false);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [showGrid, setShowGrid] = useState(true);
  const [flipHorizontal, setFlipHorizontal] = useState(false);
  const [flipVertical, setFlipVertical] = useState(false);
  
  const containerRef = useRef(null);

  const onCropComplete = useCallback((croppedArea, croppedAreaPixels) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  // Handle aspect ratio change
  const handleAspectRatioChange = (value) => {
    if (value === 'custom') {
      setAspectRatio(customAspect.width / customAspect.height);
    } else {
      setAspectRatio(value);
    }
  };

  // Apply custom dimensions
  const handleDimensionChange = (dim, value) => {
    const numValue = parseInt(value) || 0;
    
    if (maintainAspect && aspectRatio) {
      if (dim === 'width') {
        setDimensions({
          width: numValue,
          height: Math.round(numValue / aspectRatio),
        });
      } else {
        setDimensions({
          width: Math.round(numValue * aspectRatio),
          height: numValue,
        });
      }
    } else {
      setDimensions(prev => ({
        ...prev,
        [dim]: numValue,
      }));
    }
  };

  // Get CSS filter string
  const getFilterString = () => {
    return getFilterStyle(filters);
  };

  // Handle save with all modifications
  const handleSave = async () => {
    if (!croppedAreaPixels) {
      alert('Please select a crop area');
      return;
    }
    
    setLoading(true);
    try {
      
      
      // First crop the image
      let processedBlob = await getCroppedImg(
        imageSrc,
        croppedAreaPixels,
        rotation,
        { horizontal: flipHorizontal, vertical: flipVertical }
      );
      
   

      // Apply filters if any filter is modified from default
      const isFilterApplied = Object.values(filters).some(
        (value, idx) => value !== [100, 100, 100, 0, 0, 100][idx]
      );
      
      if (isFilterApplied) {
    
        processedBlob = await applyFiltersToBlob(processedBlob, filters);
       
      }

      // Apply circular mask if shape is round
      if (shape === 'round') {
       
        processedBlob = await applyCircularMaskToBlob(processedBlob);
        
      }

      // Add background if enabled and not transparent
      if (showBackground && backgroundColor !== 'transparent') {
 
        processedBlob = await addBackgroundToBlob(processedBlob, backgroundColor);
        
      }

      // Resize to dimensions if specified
      if (dimensions.width && dimensions.height) {
       
        processedBlob = await resizeBlob(processedBlob, dimensions.width, dimensions.height);
       
      }

      
      
      // Call the save callback with the blob
      await onSave(processedBlob);
      
      // ADDED: Close modal after successful save
      
      onClose();
      
    } catch (error) {
      
      alert(`Failed to process image: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Reset all modifications
  const handleReset = () => {
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setRotation(0);
    setShape(initialShape);
    setAspectRatio(1);
    setFilters({
      brightness: 100,
      contrast: 100,
      saturation: 100,
      hue: 0,
      blur: 0,
      opacity: 100,
    });
    setShowBackground(true);
    setBackgroundColor('#ffffff');
    setBackgroundOpacity(100);
    setRemoveBgEnabled(false);
    setFlipHorizontal(false);
    setFlipVertical(false);
    setDimensions({ width: 800, height: 600 });
  };

  // Quick filter buttons
  const FilterButton = ({ filter, label }) => (
    <Chip
      label={label}
      onClick={() => {
        if (filter.name === 'Original') {
          handleReset();
        } else {
          // Apply preset filter (simplified - would need to parse filter string)
          alert(`Filter "${label}" selected. Full implementation would parse the filter string.`);
        }
      }}
      sx={{
        m: 0.5,
        cursor: 'pointer',
        '&:hover': { opacity: 0.8 },
      }}
      size="small"
    />
  );

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      PaperProps={{
        sx: {
          height: '95vh',
          maxHeight: '95vh',
          width: '95vw',
          maxWidth: '95vw',
        },
      }}
    >
      <DialogTitle sx={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'space-between',
        borderBottom: 1,
        borderColor: 'divider',
        pb: 1,
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <CropIcon size={20} />
          <Typography variant="h6">Advanced Image Editor</Typography>
        </Box>
        <IconButton onClick={onClose} size="small" disabled={loading}>
          <CloseIcon size={20} />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ p: 0, display: 'flex', height: 'calc(95vh - 140px)' }}>
        {/* Left Panel - Editing Canvas */}
        <Box sx={{ 
          flex: 3, 
          display: 'flex', 
          flexDirection: 'column',
          borderRight: 1,
          borderColor: 'divider',
        }}>
          <Box sx={{ 
            flex: 1, 
            position: 'relative',
            backgroundColor: showBackground ? backgroundColor : 'transparent',
            backgroundImage: showBackground 
              ? `linear-gradient(45deg, ${backgroundColor}22 25%, transparent 25%), 
                 linear-gradient(-45deg, ${backgroundColor}22 25%, transparent 25%), 
                 linear-gradient(45deg, transparent 75%, ${backgroundColor}22 75%), 
                 linear-gradient(-45deg, transparent 75%, ${backgroundColor}22 75%)`
              : 'none',
            backgroundSize: '20px 20px',
            backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px',
          }} ref={containerRef}>
            <Cropper
              image={imageSrc}
              crop={crop}
              zoom={zoom}
              rotation={rotation}
              aspect={aspectRatio}
              onCropChange={setCrop}
              onZoomChange={setZoom}
              onCropComplete={onCropComplete}
              showGrid={showGrid}
              cropShape={shape}
              objectFit="contain"
              restrictPosition={true}
              zoomWithScroll={true}
              style={{
                containerStyle: {
                  backgroundColor: 'transparent',
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                },
                cropAreaStyle: {
                  border: '2px solid #2196f3',
                  borderRadius: shape === 'round' ? '50%' : '4px',
                  boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.5)',
                },
                mediaStyle: {
                  transform: `
                    scaleX(${flipHorizontal ? -1 : 1})
                    scaleY(${flipVertical ? -1 : 1})
                  `,
                  filter: getFilterString(),
                },
              }}
            />
          </Box>

          {/* Quick Controls Bar */}
          <Box sx={{ 
            p: 2, 
            borderTop: 1, 
            borderColor: 'divider',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 2,
          }}>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Tooltip title="Square (1:1)">
                <IconButton 
                  size="small" 
                  onClick={() => {
                    setAspectRatio(1);
                    setShape('rect');
                  }}
                >
                  <SquareIcon size={18} />
                </IconButton>
              </Tooltip>
              <Tooltip title="Circle">
                <IconButton 
                  size="small" 
                  onClick={() => {
                    setShape('round');
                    setAspectRatio(1);
                  }}
                >
                  <CircleIcon size={18} />
                </IconButton>
              </Tooltip>
              <Tooltip title="Toggle Grid">
                <IconButton 
                  size="small" 
                  onClick={() => setShowGrid(!showGrid)}
                >
                  {showGrid ? <GridIcon size={18} /> : <EyeOffIcon size={18} />}
                </IconButton>
              </Tooltip>
              <Divider orientation="vertical" flexItem />
              <Tooltip title="Flip Horizontal">
                <IconButton 
                  size="small" 
                  onClick={() => setFlipHorizontal(!flipHorizontal)}
                >
                  <FlipHorizontalIcon size={18} />
                </IconButton>
              </Tooltip>
              <Tooltip title="Flip Vertical">
                <IconButton 
                  size="small" 
                  onClick={() => setFlipVertical(!flipVertical)}
                >
                  <FlipVerticalIcon size={18} />
                </IconButton>
              </Tooltip>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <IconButton 
                size="small" 
                onClick={() => setZoom(prev => Math.max(prev - 0.1, 0.1))}
                disabled={loading}
              >
                <ZoomOutIcon size={18} />
              </IconButton>
              <Typography variant="body2" sx={{ minWidth: 50, textAlign: 'center' }}>
                {zoom.toFixed(1)}x
              </Typography>
              <IconButton 
                size="small" 
                onClick={() => setZoom(prev => Math.min(prev + 0.1, 5))}
                disabled={loading}
              >
                <ZoomInIcon size={18} />
              </IconButton>
              <Divider orientation="vertical" flexItem />
              <IconButton 
                size="small" 
                onClick={() => setRotation(prev => prev - 90)}
                disabled={loading}
              >
                <RotateLeftIcon size={18} />
              </IconButton>
              <Typography variant="body2" sx={{ minWidth: 50, textAlign: 'center' }}>
                {rotation}°
              </Typography>
              <IconButton 
                size="small" 
                onClick={() => setRotation(prev => prev + 90)}
                disabled={loading}
              >
                <RotateRightIcon size={18} />
              </IconButton>
            </Box>
          </Box>
        </Box>

        {/* Right Panel - Controls */}
        <Box sx={{ flex: 1, minWidth: 320, p: 2, overflow: 'auto' }}>
          <Tabs 
            value={activeTab} 
            onChange={(e, value) => setActiveTab(value)}
            variant="fullWidth"
            sx={{ mb: 2 }}
          >
            <Tab label="Crop" />
            <Tab label="Filters" />
            <Tab label="Background" />
            <Tab label="Dimensions" />
          </Tabs>

          {activeTab === 0 && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Typography variant="subtitle2" gutterBottom>
                Shape & Aspect Ratio
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
                <Chip
                  label="Rectangle"
                  onClick={() => setShape('rect')}
                  color={shape === 'rect' ? 'primary' : 'default'}
                  size="small"
                />
                <Chip
                  label="Circle"
                  onClick={() => setShape('round')}
                  color={shape === 'round' ? 'primary' : 'default'}
                  size="small"
                />
              </Box>

              <FormControl fullWidth size="small">
                <InputLabel>Aspect Ratio</InputLabel>
                <Select
                  value={aspectRatio === customAspect.width / customAspect.height ? 'custom' : aspectRatio}
                  label="Aspect Ratio"
                  onChange={(e) => handleAspectRatioChange(e.target.value)}
                >
                  {ASPECT_RATIOS.map((ratio) => (
                    <MenuItem key={ratio.label} value={ratio.value}>
                      {ratio.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              {aspectRatio === customAspect.width / customAspect.height && (
                <Grid container spacing={1}>
                  <Grid item xs={6}>
                    <TextField
                      label="Width"
                      type="number"
                      size="small"
                      fullWidth
                      value={customAspect.width}
                      onChange={(e) => setCustomAspect(prev => ({
                        ...prev,
                        width: parseInt(e.target.value) || 1,
                      }))}
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <TextField
                      label="Height"
                      type="number"
                      size="small"
                      fullWidth
                      value={customAspect.height}
                      onChange={(e) => setCustomAspect(prev => ({
                        ...prev,
                        height: parseInt(e.target.value) || 1,
                      }))}
                    />
                  </Grid>
                </Grid>
              )}

              <Divider sx={{ my: 2 }} />

              <Typography variant="subtitle2" gutterBottom>
                Quick Presets
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {ASPECT_RATIOS.slice(1, 5).map((ratio) => (
                  <Chip
                    key={ratio.label}
                    label={ratio.label}
                    onClick={() => {
                      setAspectRatio(ratio.value);
                      setShape('rect');
                    }}
                    size="small"
                    variant={aspectRatio === ratio.value ? 'filled' : 'outlined'}
                  />
                ))}
              </Box>
            </Box>
          )}

          {activeTab === 1 && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Typography variant="subtitle2" gutterBottom>
                Filter Presets
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 2 }}>
                {FILTER_PRESETS.map((filter) => (
                  <FilterButton key={filter.name} filter={filter} label={filter.name} />
                ))}
              </Box>

              <Divider />

              <Typography variant="subtitle2" gutterBottom>
                Manual Adjustments
              </Typography>
              
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Box>
                  <Typography variant="caption" display="block" gutterBottom>
                    Brightness: {filters.brightness}%
                  </Typography>
                  <Slider
                    value={filters.brightness}
                    onChange={(e, value) => setFilters(prev => ({ ...prev, brightness: value }))}
                    min={0}
                    max={200}
                    marks={[{ value: 100, label: 'Normal' }]}
                  />
                </Box>

                <Box>
                  <Typography variant="caption" display="block" gutterBottom>
                    Contrast: {filters.contrast}%
                  </Typography>
                  <Slider
                    value={filters.contrast}
                    onChange={(e, value) => setFilters(prev => ({ ...prev, contrast: value }))}
                    min={0}
                    max={200}
                    marks={[{ value: 100, label: 'Normal' }]}
                  />
                </Box>

                <Box>
                  <Typography variant="caption" display="block" gutterBottom>
                    Saturation: {filters.saturation}%
                  </Typography>
                  <Slider
                    value={filters.saturation}
                    onChange={(e, value) => setFilters(prev => ({ ...prev, saturation: value }))}
                    min={0}
                    max={200}
                    marks={[{ value: 100, label: 'Normal' }]}
                  />
                </Box>

                <Box>
                  <Typography variant="caption" display="block" gutterBottom>
                    Hue: {filters.hue}°
                  </Typography>
                  <Slider
                    value={filters.hue}
                    onChange={(e, value) => setFilters(prev => ({ ...prev, hue: value }))}
                    min={-180}
                    max={180}
                  />
                </Box>

                <Box>
                  <Typography variant="caption" display="block" gutterBottom>
                    Blur: {filters.blur}px
                  </Typography>
                  <Slider
                    value={filters.blur}
                    onChange={(e, value) => setFilters(prev => ({ ...prev, blur: value }))}
                    min={0}
                    max={20}
                  />
                </Box>
              </Box>
            </Box>
          )}

          {activeTab === 2 && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={showBackground}
                    onChange={(e) => setShowBackground(e.target.checked)}
                  />
                }
                label="Show Background"
              />

              {showBackground && (
                <>
                  <Typography variant="subtitle2" gutterBottom>
                    Background Color
                  </Typography>
                  <Box sx={{ position: 'relative' }}>
                    <Button
                      fullWidth
                      variant="outlined"
                      onClick={() => setShowColorPicker(!showColorPicker)}
                      sx={{
                        justifyContent: 'space-between',
                        backgroundColor: backgroundColor,
                        color: '#fff',
                        textShadow: '0 1px 2px rgba(0,0,0,0.5)',
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <PaletteIcon size={16} />
                        <span>{backgroundColor}</span>
                      </Box>
                      <Box
                        sx={{
                          width: 24,
                          height: 24,
                          borderRadius: '4px',
                          backgroundColor: backgroundColor,
                          border: '1px solid #fff',
                        }}
                      />
                    </Button>
                    
                    {showColorPicker && (
                      <Paper
                        sx={{
                          position: 'absolute',
                          top: '100%',
                          left: 0,
                          right: 0,
                          zIndex: 10,
                          mt: 1,
                          p: 1,
                        }}
                      >
                        <ChromePicker
                          color={backgroundColor}
                          onChange={(color) => setBackgroundColor(color.hex)}
                        />
                      </Paper>
                    )}
                  </Box>

                  <Box>
                    <Typography variant="caption" display="block" gutterBottom>
                      Background Opacity: {backgroundOpacity}%
                    </Typography>
                    <Slider
                      value={backgroundOpacity}
                      onChange={(e, value) => setBackgroundOpacity(value)}
                      min={0}
                      max={100}
                    />
                  </Box>
                </>
              )}
            </Box>
          )}

          {activeTab === 3 && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Typography variant="subtitle2" gutterBottom>
                Output Dimensions
              </Typography>
              
              <FormControlLabel
                control={
                  <Switch
                    checked={maintainAspect}
                    onChange={(e) => setMaintainAspect(e.target.checked)}
                  />
                }
                label="Maintain Aspect Ratio"
              />

              <Grid container spacing={1}>
                <Grid item xs={6}>
                  <TextField
                    label="Width (px)"
                    type="number"
                    size="small"
                    fullWidth
                    value={dimensions.width}
                    onChange={(e) => handleDimensionChange('width', e.target.value)}
                    InputProps={{
                      endAdornment: (
                        <Typography variant="caption" color="text.secondary">
                          px
                        </Typography>
                      ),
                    }}
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    label="Height (px)"
                    type="number"
                    size="small"
                    fullWidth
                    value={dimensions.height}
                    onChange={(e) => handleDimensionChange('height', e.target.value)}
                    InputProps={{
                      endAdornment: (
                        <Typography variant="caption" color="text.secondary">
                          px
                        </Typography>
                      ),
                    }}
                  />
                </Grid>
              </Grid>

              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 1 }}>
                {[800, 1024, 1920, 2560].map((size) => (
                  <Chip
                    key={size}
                    label={`${size}px`}
                    size="small"
                    onClick={() => setDimensions({ width: size, height: size })}
                    variant={dimensions.width === size ? 'filled' : 'outlined'}
                  />
                ))}
              </Box>
            </Box>
          )}

          <Divider sx={{ my: 2 }} />

          {/* Reset Button */}
          <Button
            variant="outlined"
            color="error"
            fullWidth
            onClick={handleReset}
            disabled={loading}
            startIcon={<RefreshIcon size={16} />}
          >
            Reset All
          </Button>
        </Box>
      </DialogContent>

      <DialogActions sx={{ 
        px: 3, 
        py: 2, 
        borderTop: 1, 
        borderColor: 'divider',
        justifyContent: 'space-between',
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography variant="caption" color="text.secondary">
            Output: {dimensions.width} × {dimensions.height}px
          </Typography>
          <Chip 
            label={shape === 'round' ? 'Circle' : 'Rectangle'} 
            size="small" 
            variant="outlined"
          />
        </Box>
        
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleSave}
            disabled={loading || !croppedAreaPixels}
            startIcon={loading ? <CircularProgress size={20} /> : <DownloadIcon size={16} />}
          >
            {loading ? 'Processing...' : 'Save Image'}
          </Button>
        </Box>
      </DialogActions>
    </Dialog>
  );
};

export default ImageEditorModal;