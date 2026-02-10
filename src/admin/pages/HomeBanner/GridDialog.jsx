import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  IconButton,
  Alert,
  CircularProgress,
  Grid,
} from "@mui/material";
import {
  Close as CloseIcon,
  Edit as EditIcon,
  CheckCircle as CheckCircleIcon,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import GridSectionDialog from "./GridSectionDialog";
import { createHomeBanner, updateHomeBanner, fetchAdminHomeBanners } from "../../../Redux Toolkit/Admin/HomeBannerSlice"; // Import Redux actions

const GRID_LAYOUT = [
  { id: 1, cols: 3, rows: 12, label: "Large Banner" },
  { id: 2, cols: 2, rows: 6, label: "Medium Box" },
  { id: 3, cols: 4, rows: 6, label: "Wide Banner" },
  { id: 4, cols: 3, rows: 12, label: "Large Banner" },
  { id: 5, cols: 4, rows: 6, label: "Wide Banner" },
  { id: 6, cols: 2, rows: 6, label: "Medium Box" },
];

const GridDialog = ({ open, onClose, gridData = [] }) => {
  const dispatch = useDispatch();
  const { loading, error, success, gridBanners } = useSelector((state) => state.homeBanner);

  const [gridSections, setGridSections] = useState(
    GRID_LAYOUT.map((layout) => ({
      ...layout,
      images: [],
      categoryId: "",
      categoryName: "",
      isComplete: false,
    }))
  );

  const [selectedSection, setSelectedSection] = useState(null);
  const [sectionDialogOpen, setSectionDialogOpen] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [saveError, setSaveError] = useState(null);

  // Initialize with existing data from Redux
  useEffect(() => {
    if (gridBanners && gridBanners.length > 0) {
      console.log("📥 Initializing grid sections with data:", gridBanners);
      
      const updatedSections = [...gridSections];
      
      gridBanners.forEach((banner) => {
        const sectionIndex = updatedSections.findIndex(s => s.id === banner.position);
        
        if (sectionIndex !== -1) {
          console.log(`📥 Setting section ${banner.position} with banner:`, banner);
          
          updatedSections[sectionIndex] = {
            ...updatedSections[sectionIndex],
            images: banner.images ? banner.images.map(img => ({
              url: img,
              isNew: false,
              cropSettings: { x: 50, y: 50, zoom: 100 }
            })) : [],
            categoryId: banner.categoryId || "",
            categoryName: banner.categoryName || banner.name || "",
            isComplete: true,
          };
        }
      });
      
      setGridSections(updatedSections);
    }
  }, [gridBanners]);

  // Fetch grid banners when dialog opens
  useEffect(() => {
    if (open) {
      console.log("🔍 Fetching grid banners...");
      dispatch(fetchAdminHomeBanners());
    }
  }, [open, dispatch]);

  const handleOpenSectionDialog = (section) => {
    console.log("📝 Opening section dialog for:", section);
    setSelectedSection(section);
    setSectionDialogOpen(true);
    setSaveError(null);
  };

  const handleSaveSection = async (sectionData) => {
    console.log("💾 handleSaveSection called with data:", sectionData);
    console.log("📌 Selected section ID:", selectedSection?.id);
    
    setSaveError(null);
    
    try {
      // 🚨 CRITICAL: Prepare data for API - MUST include section field
      const bannerData = {
        categoryId: sectionData.categoryId,
        categoryName: sectionData.categoryName,
        position: selectedSection.id, // Grid position 1-6
        active: true,
        section: "GRID", // ⚠️ MUST INCLUDE THIS
      };

      console.log("📤 Banner data for API:", bannerData);
      
      // Get new images to upload
      const newImages = sectionData.images
        ?.filter(img => img.isNew && img.file)
        .map(img => img.file) || [];

      console.log("🖼️ New images to upload:", newImages.length);

      // Check if this position already has a banner
      const existingBanner = gridBanners?.find(b => 
        b.section === "GRID" && b.position === selectedSection.id
      );

      let result;
      if (existingBanner && existingBanner.id) {
        console.log("🔄 Updating existing banner ID:", existingBanner.id);
        // Update existing banner
        result = await dispatch(updateHomeBanner({
          id: existingBanner.id,
          data: bannerData,
          images: newImages
        })).unwrap();
      } else {
        console.log("🆕 Creating new banner");
        // Create new banner
        result = await dispatch(createHomeBanner({
          data: bannerData,
          images: newImages
        })).unwrap();
      }

      console.log("✅ API save result:", result);

      // Update local state
      setGridSections(prev =>
        prev.map(section =>
          section.id === selectedSection.id
            ? {
                ...section,
                ...sectionData,
                isComplete: true,
              }
            : section
        )
      );

      // Refresh data from backend
      await dispatch(fetchAdminHomeBanners());
      
      console.log("✅ Section saved successfully!");
      
    } catch (error) {
      console.error("❌ Error saving section:", error);
      setSaveError(error.message || "Failed to save section");
      throw error; // Re-throw so GridSectionDialog can show error
    }
  };

  const handleSubmit = async () => {
    // Check if all sections are complete
    const incompleteSections = gridSections.filter(s => !s.isComplete);
    if (incompleteSections.length > 0) {
      alert(`Please complete ${incompleteSections.length} section(s) before saving.`);
      return;
    }

    try {
      console.log("💾 Saving all grid sections to database...");
      
      // Refresh data to ensure everything is saved
      await dispatch(fetchAdminHomeBanners());
      
      setShowSuccess(true);
      setTimeout(() => {
        onClose(true);
      }, 1500);
    } catch (err) {
      console.error('❌ Error saving grid:', err);
      setSaveError(err.message || "Failed to save grid");
    }
  };

  const handleClose = () => {
    onClose();
  };

  const renderGridPreview = () => {
    return (
      <Box sx={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(12, 1fr)',
        gridTemplateRows: 'repeat(12, 1fr)',
        gap: 2,
        width: '100%',
        height: '400px',
        p: 2,
        backgroundColor: '#f9f9f9',
        borderRadius: 2,
      }}>
        {gridSections.map((section) => (
          <Box
            key={section.id}
            sx={{
              gridColumn: `span ${section.cols}`,
              gridRow: `span ${section.rows}`,
              border: section.isComplete ? '2px solid #4caf50' : '2px dashed #999',
              borderRadius: 2,
              p: 1,
              backgroundColor: 'white',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              position: 'relative',
              '&:hover': {
                backgroundColor: '#f5f5f5',
              },
            }}
            onClick={() => handleOpenSectionDialog(section)}
          >
            {/* Status indicator */}
            {section.isComplete ? (
              <CheckCircleIcon 
                sx={{ 
                  position: 'absolute',
                  top: 4,
                  right: 4,
                  color: '#4caf50',
                  fontSize: '1.2rem'
                }} 
              />
            ) : (
              <EditIcon 
                sx={{ 
                  position: 'absolute',
                  top: 4,
                  right: 4,
                  color: '#666',
                  fontSize: '1.2rem'
                }} 
              />
            )}

            {/* Position number */}
            <Box sx={{
              position: 'absolute',
              top: 4,
              left: 4,
              backgroundColor: section.isComplete ? '#4caf50' : '#666',
              color: 'white',
              borderRadius: '50%',
              width: 24,
              height: 24,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.75rem',
              fontWeight: 'bold',
            }}>
              {section.id}
            </Box>

            {/* Content */}
            <Box sx={{ textAlign: 'center' }}>
              {section.images.length > 0 ? (
                <img
                  src={section.images[0]?.url || section.images[0]?.preview}
                  alt={`Section ${section.id}`}
                  style={{
                    width: '100%',
                    height: '80%',
                    objectFit: 'cover',
                    objectPosition: `${section.images[0]?.cropSettings?.x || 50}% ${section.images[0]?.cropSettings?.y || 50}%`,
                    borderRadius: '8px'
                  }}
                />
              ) : (
                <Typography variant="caption" color="textSecondary" sx={{ mb: 1 }}>
                  {section.label}
                </Typography>
              )}
              
              <Typography variant="caption" sx={{ display: 'block', mt: 1 }}>
                {section.categoryName || 'Click to setup'}
              </Typography>
              
              <Typography variant="caption" color="textSecondary" sx={{ display: 'block' }}>
                {section.images.length} image(s)
              </Typography>
            </Box>
          </Box>
        ))}
      </Box>
    );
  };

  return (
    <>
      <Dialog
        open={open}
        onClose={handleClose}
        maxWidth="lg"
        fullWidth
        PaperProps={{
          sx: { borderRadius: 2, maxHeight: '90vh' },
        }}
      >
        <DialogTitle sx={{ m: 0, p: 2, pb: 1 }}>
          <Box display="flex" justifyContent="space-between" alignItems="center">
            <Typography variant="h6" fontWeight="bold">
              Setup Homepage Grid
            </Typography>
            <IconButton onClick={handleClose} size="small">
              <CloseIcon />
            </IconButton>
          </Box>
          <Typography variant="body2" color="textSecondary">
            Click on each grid section to setup images. Green checkmarks indicate completed sections.
          </Typography>
        </DialogTitle>

        <DialogContent dividers sx={{ overflowY: 'auto' }}>
          {showSuccess && (
            <Alert severity="success" sx={{ mb: 2 }}>
              Grid layout saved successfully!
            </Alert>
          )}

          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          {saveError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {saveError}
            </Alert>
          )}

          {/* Progress indicator */}
          <Box sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
            <Typography variant="body2">
              Progress: {gridSections.filter(s => s.isComplete).length} of {gridSections.length} sections complete
            </Typography>
            <Box sx={{ flex: 1, height: 8, backgroundColor: '#e0e0e0', borderRadius: 4 }}>
              <Box 
                sx={{ 
                  height: '100%', 
                  backgroundColor: '#4caf50', 
                  borderRadius: 4,
                  width: `${(gridSections.filter(s => s.isComplete).length / gridSections.length) * 100}%`
                }} 
              />
            </Box>
          </Box>

          {/* Debug Info - Remove in production */}
          <Alert severity="info" sx={{ mb: 2 }}>
            <Typography variant="body2">
              <strong>Debug Info:</strong>
              <br />
              • Grid banners loaded: {gridBanners?.length || 0}
              <br />
              • First banner section: {gridBanners?.[0]?.section || "None"}
              <br />
              • Check browser console for detailed logs
            </Typography>
          </Alert>

          {/* Grid Preview */}
          <Box sx={{ mb: 3 }}>
            <Typography variant="subtitle1" gutterBottom fontWeight="bold">
              Homepage Grid Preview
            </Typography>
            {renderGridPreview()}
          </Box>

          {/* Instructions */}
          <Alert severity="info" sx={{ mt: 2 }}>
            <Typography variant="body2">
              <strong>Simple 3-Step Process for Each Section:</strong>
              <br />1. Click on any grid section above
              <br />2. Follow the 3 steps: Category → Upload → Crop
              <br />3. Save when all sections have green checkmarks
              <br />
              <br />
              <strong>Tip:</strong> Complete one section at a time
            </Typography>
          </Alert>

          {/* Section Status */}
          <Box sx={{ mt: 3 }}>
            <Typography variant="subtitle2" gutterBottom fontWeight="bold">
              Section Status
            </Typography>
            <Grid container spacing={1}>
              {gridSections.map((section) => (
                <Grid item xs={6} sm={4} key={section.id}>
                  <Box
                    sx={{
                      p: 1,
                      border: '1px solid',
                      borderColor: section.isComplete ? '#4caf50' : '#e0e0e0',
                      borderRadius: 1,
                      backgroundColor: section.isComplete ? '#f1f8e9' : 'white',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1,
                      cursor: 'pointer',
                      '&:hover': {
                        backgroundColor: section.isComplete ? '#e8f5e9' : '#f5f5f5',
                      },
                    }}
                    onClick={() => handleOpenSectionDialog(section)}
                  >
                    {section.isComplete ? (
                      <CheckCircleIcon sx={{ color: '#4caf50', fontSize: '1rem' }} />
                    ) : (
                      <EditIcon sx={{ color: '#666', fontSize: '1rem' }} />
                    )}
                    <Typography variant="caption">
                      Section {section.id}: {section.categoryName || 'Not set'}
                    </Typography>
                  </Box>
                </Grid>
              ))}
            </Grid>
          </Box>
        </DialogContent>

        <DialogActions sx={{ p: 2 }}>
          <Button onClick={handleClose} disabled={loading}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            variant="contained"
            color="primary"
            disabled={loading || gridSections.filter(s => !s.isComplete).length > 0}
            startIcon={loading && <CircularProgress size={20} />}
          >
            {loading ? 'Saving...' : 'Save All Sections'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Section Dialog */}
      {selectedSection && (
        <GridSectionDialog
          open={sectionDialogOpen}
          onClose={() => setSectionDialogOpen(false)}
          sectionData={selectedSection}
          onSave={handleSaveSection}
          gridSize={{ cols: selectedSection.cols, rows: selectedSection.rows }}
        />
      )}
    </>
  );
};

export default GridDialog;