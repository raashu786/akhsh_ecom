import React, { useState, useEffect, useCallback } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  Stepper,
  IconButton,
  Step,
  StepLabel,
  TextField,
  InputAdornment,
  Alert,
  CircularProgress,
} from "@mui/material";
import { Close as CloseIcon, Category as CategoryIcon } from "@mui/icons-material";
import CategoryDropdownForGrid from "./CategoryDropdownForGrid";
import ImageUploadStep from "./ImageUploadStep";
import CropStep from "./CropStep";

const GridSectionDialog = ({ 
  open, 
  onClose, 
  sectionData, 
  onSave,
  gridSize 
}) => {
  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  
  const [formData, setFormData] = useState({
    categoryId: null,
    categoryName: "",
    images: [],
    position: 1,
  });

  const steps = ['Select Category', 'Upload Images', 'Adjust Crop'];

  /* --------------------- INITIALIZATION --------------------- */
  useEffect(() => {
    if (open) {
      if (sectionData) {
        setFormData({
          categoryId: sectionData.categoryId ? Number(sectionData.categoryId) : null,
          categoryName: sectionData.categoryName || "",
          images: Array.isArray(sectionData.images) ? sectionData.images.map(img => ({
            id: img.id || img.imageId,
            url: img.id || img.imageId || img.url,
            cropSettings: img.cropSettings || null,
          })) : [],
          position: sectionData.id || 1,
        });
      } else {
        setFormData({
          categoryId: null,
          categoryName: "",
          images: [],
          position: 1,
        });
      }
      
      setActiveStep(0);
      setErrors({});
      setLoading(false);
    }
  }, [open, sectionData]);

  /* --------------------- VALIDATION --------------------- */
  const validateStep = useCallback((step) => {
    const newErrors = {};
    
    if (step === 0) {
      if (!formData.categoryId) {
        newErrors.categoryId = "Please select a category";
      }
      if (!formData.categoryName?.trim()) {
        newErrors.categoryName = "Please enter a display name";
      }
    }
    
    if (step === 1) {
      if (formData.images.length === 0) {
        newErrors.images = "Please upload at least one image";
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData]);

  /* --------------------- HANDLERS --------------------- */
  const handleNext = useCallback(() => {
    if (!validateStep(activeStep)) {
      return;
    }
    
    if (activeStep === steps.length - 1) {
      handleSave();
    } else {
      setActiveStep(prev => prev + 1);
    }
  }, [activeStep, validateStep]);

  const handleBack = useCallback(() => {
    setActiveStep(prev => prev - 1);
  }, []);

  const handleCategoryChange = useCallback((categoryId) => {
    setFormData(prev => ({
      ...prev,
      categoryId: categoryId,
    }));
    setErrors(prev => ({ ...prev, categoryId: undefined }));
  }, []);

  const handleCategoryNameChange = useCallback((e) => {
    const name = e.target.value;
    setFormData(prev => ({
      ...prev,
      categoryName: name,
    }));
    if (name.trim()) {
      setErrors(prev => ({ ...prev, categoryName: undefined }));
    }
  }, []);

  const handleImagesUploaded = useCallback((newImages) => {
    setFormData(prev => ({
      ...prev,
      images: [...prev.images, ...newImages],
    }));
    setErrors(prev => ({ ...prev, images: undefined }));
  }, []);

  const handleImageRemoved = useCallback((updatedImages) => {
    setFormData(prev => ({
      ...prev,
      images: updatedImages,
    }));
  }, []);

  const handleCropChange = useCallback((imageIndex, cropSettings) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.map((img, index) => 
        index === imageIndex ? { ...img, cropSettings } : img
      ),
    }));
  }, []);

  const handleSave = useCallback(async () => {
    if (!validateStep(2)) {
      return;
    }
    
    setLoading(true);
    try {
      const dataToSave = {
        ...formData,
        section: "GRID",
        active: true,
      };
      
      await onSave(dataToSave);
      onClose();
    } catch (error) {
      setErrors({ submit: error.message || "Failed to save section" });
    } finally {
      setLoading(false);
    }
  }, [formData, onSave, onClose, validateStep]);

  const isNextButtonDisabled = useCallback(() => {
    switch (activeStep) {
      case 0:
        return !formData.categoryId || !formData.categoryName?.trim();
      case 1:
        return formData.images.length === 0;
      default:
        return false;
    }
  }, [activeStep, formData]);

  /* --------------------- STEP CONTENT --------------------- */
  const renderStepContent = useCallback((step) => {
    switch (step) {
      case 0:
        return (
          <Box sx={{ mt: 2 }}>
            <Typography variant="subtitle2" gutterBottom color="text.secondary">
              Select category for this grid section
            </Typography>
            
            {errors.submit && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {errors.submit}
              </Alert>
            )}
            
            <Alert severity="info" sx={{ mb: 2 }}>
              <Typography variant="body2">
                This will be saved as <strong>position {formData.position}</strong> in the grid layout
              </Typography>
            </Alert>
            
            <CategoryDropdownForGrid
              value={formData.categoryId}
              onChange={handleCategoryChange}
              error={errors.categoryId}
              disabled={loading}
            />
            
            {errors.categoryId && (
              <Alert severity="error" sx={{ mt: 1 }}>
                {errors.categoryId}
              </Alert>
            )}
            
            <TextField
              fullWidth
              sx={{ mt: 3 }}
              label="Display Name"
              value={formData.categoryName}
              onChange={handleCategoryNameChange}
              error={!!errors.categoryName}
              helperText={errors.categoryName || "Name displayed on the grid"}
              required
              placeholder="Enter display name"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <CategoryIcon fontSize="small" />
                  </InputAdornment>
                ),
              }}
            />
          </Box>
        );

      case 1:
        return (
          <ImageUploadStep
            existingImages={formData.images}
            onImagesUploaded={handleImagesUploaded}
            onImageRemoved={handleImageRemoved}
            gridSize={gridSize}
            error={errors.images}
          />
        );

      case 2:
        return (
          <CropStep
            images={formData.images}
            onCropChange={handleCropChange}
            gridSize={gridSize}
          />
        );

      default:
        return null;
    }
  }, [formData, errors, loading, handleCategoryChange, handleCategoryNameChange, 
      handleImagesUploaded, handleImageRemoved, handleCropChange, gridSize]);

  /* --------------------- RENDER --------------------- */
  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
    >
      <DialogTitle>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Typography variant="h6">
            {sectionData ? 'Edit' : 'Add'} Grid Section
          </Typography>
          <IconButton onClick={onClose} size="small">
            <CloseIcon />
          </IconButton>
        </Box>
        <Typography variant="body2" color="textSecondary">
          Position {formData.position} • {gridSize.cols}×{gridSize.rows} Grid
        </Typography>
      </DialogTitle>

      <DialogContent>
        <Stepper activeStep={activeStep} sx={{ mt: 2, mb: 3 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        {renderStepContent(activeStep)}
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button
          onClick={activeStep === 0 ? onClose : handleBack}
          disabled={loading}
        >
          {activeStep === 0 ? 'Cancel' : 'Back'}
        </Button>
        
        <Button
          onClick={handleNext}
          variant="contained"
          disabled={loading || isNextButtonDisabled()}
          startIcon={loading && <CircularProgress size={20} />}
          sx={{ minWidth: 100 }}
        >
          {loading ? 'Saving...' : 
           activeStep === steps.length - 1 ? 'Save Section' : 'Next'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default GridSectionDialog;