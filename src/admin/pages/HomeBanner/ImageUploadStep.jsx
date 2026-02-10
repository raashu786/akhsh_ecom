import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import {
  Box,
  Typography,
  Button,
  Grid,
  Avatar,
  IconButton,
  Alert,
  Chip,
  CircularProgress,
} from "@mui/material";
import {
  AddPhotoAlternate as AddPhotoIcon,
  Delete as DeleteIcon,
  Error as ErrorIcon,
  Image as ImageIcon,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { fetchHomeBannerImage } from "../../../Redux Toolkit/Admin/HomeBannerSlice";

const MAX_IMAGES = 10;

const ImageUploadStep = ({
  existingImages = [],
  onImagesUploaded,
  onImageRemoved,
  gridSize,
  error,
}) => {
  const dispatch = useDispatch();
  const imageMap = useSelector((state) => state.homeBanner.images);
  
  const [images, setImages] = useState([]);
  const [loadingImages, setLoadingImages] = useState([]);
  const fileInputRef = useRef(null);
  const initializedRef = useRef(false);

  /* --------------------- MEMOIZED VALUES --------------------- */
  const imageIds = useMemo(() => 
    existingImages?.map(img => img.url || img.imageId) || [],
    [existingImages]
  );

  const loadedCount = useMemo(() => 
    images.filter(img => img.displayUrl).length,
    [images]
  );

  /* --------------------- IMAGE FETCHING --------------------- */
  useEffect(() => {
    if (imageIds.length > 0 && !initializedRef.current) {
      const normalizedImages = imageIds.map((imageId, index) => {
        const existingUrl = imageId ? imageMap[imageId] : null;
        
        return {
          id: imageId?.toString() || `image-${index}`,
          imageId: imageId?.toString(),
          isNew: false,
          displayUrl: existingUrl || null,
          status: existingUrl ? 'loaded' : 'loading',
          cropSettings: existingImages[index]?.cropSettings || null,
        };
      });
      
      setImages(normalizedImages);
      initializedRef.current = true;

      // Fetch images that aren't already loaded
      const imagesToFetch = normalizedImages.filter(img => !img.displayUrl && img.imageId);
      if (imagesToFetch.length > 0) {
        setLoadingImages(imagesToFetch.map(img => img.imageId));
        imagesToFetch.forEach(img => {
          dispatch(fetchHomeBannerImage(img.imageId));
        });
      }
    } else if (!imageIds.length) {
      setImages([]);
      initializedRef.current = false;
    }
  }, [imageIds, dispatch, imageMap]);

  /* --------------------- UPDATE IMAGES ON MAP CHANGE --------------------- */
  useEffect(() => {
    if (images.length > 0) {
      const updatedImages = images.map(img => {
        if (img.imageId && imageMap[img.imageId] && !img.displayUrl) {
          return {
            ...img,
            displayUrl: imageMap[img.imageId],
            status: 'loaded'
          };
        }
        return img;
      });
      
      const wasUpdated = updatedImages.some((img, index) => 
        img.displayUrl !== images[index]?.displayUrl
      );
      
      if (wasUpdated) {
        setImages(updatedImages);
        const stillLoading = updatedImages.filter(img => img.status === 'loading').length;
        if (stillLoading === 0) {
          setLoadingImages([]);
        }
      }
    }
  }, [imageMap, images]);

  /* --------------------- HANDLERS --------------------- */
  const handleImageUpload = useCallback((event) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;

    if (images.length + files.length > MAX_IMAGES) {
      alert(`Maximum ${MAX_IMAGES} images allowed`);
      return;
    }

    const newImages = files.map((file, index) => {
      const preview = URL.createObjectURL(file);
      const tempId = `new-${Date.now()}-${index}`;
      
      return {
        id: tempId,
        file: file,
        isNew: true,
        displayUrl: preview,
        status: 'loaded',
        cropSettings: null,
      };
    });

    const updatedImages = [...images, ...newImages];
    setImages(updatedImages);
    onImagesUploaded?.(newImages);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }, [images, onImagesUploaded]);

  const handleRemoveImage = useCallback((index) => {
    const img = images[index];
    
    if (img?.isNew && img.displayUrl?.startsWith('blob:')) {
      URL.revokeObjectURL(img.displayUrl);
    }

    const updatedImages = images.filter((_, i) => i !== index);
    setImages(updatedImages);
    onImageRemoved?.(updatedImages);
  }, [images, onImageRemoved]);

  /* --------------------- IMAGE PREVIEW COMPONENT --------------------- */
  const ImagePreview = useCallback(({ image, index }) => {
    const isImageLoading = loadingImages.includes(image.imageId);
    
    return (
      <Grid item xs={6} sm={4} md={3}>
        <Box sx={{ 
          position: "relative",
          border: index === 0 ? '2px solid #1976d2' : '1px solid #e0e0e0',
          borderRadius: 2,
          p: 1,
          bgcolor: index === 0 ? '#f0f7ff' : 'transparent'
        }}>
          <Box sx={{ 
            position: "relative", 
            height: 120,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            {isImageLoading ? (
              <CircularProgress size={30} />
            ) : image.displayUrl ? (
              <Avatar
                variant="rounded"
                src={image.displayUrl}
                sx={{ 
                  width: "100%", 
                  height: "100%", 
                  borderRadius: 1,
                  objectFit: 'cover'
                }}
              />
            ) : (
              <Avatar
                variant="rounded"
                sx={{ 
                  width: "100%", 
                  height: "100%", 
                  borderRadius: 1,
                  bgcolor: 'grey.100',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexDirection: 'column'
                }}
              >
                <ImageIcon color="disabled" />
                <Typography variant="caption" color="textSecondary" sx={{ mt: 0.5 }}>
                  No Image
                </Typography>
              </Avatar>
            )}

            {index === 0 && (
              <Chip
                label="Main"
                size="small"
                color="primary"
                sx={{
                  position: "absolute",
                  top: 6,
                  left: 6,
                  fontSize: 10,
                  height: 20,
                  fontWeight: 'bold',
                }}
              />
            )}

            <IconButton
              size="small"
              onClick={() => handleRemoveImage(index)}
              disabled={isImageLoading}
              sx={{
                position: "absolute",
                top: 4,
                right: 4,
                bgcolor: "rgba(255,255,255,0.9)",
                '&:hover': { bgcolor: "rgba(255,255,255,1)" },
                '&:disabled': { opacity: 0.5 }
              }}
            >
              <DeleteIcon fontSize="small" />
            </IconButton>
          </Box>
          
          <Box sx={{ 
            display: 'flex', 
            justifyContent: 'space-between',
            alignItems: 'center',
            mt: 0.5 
          }}>
            <Typography 
              variant="caption" 
              color="textSecondary"
              sx={{ 
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap'
              }}
            >
              {image.isNew ? 'New Upload' : `ID: ${image.imageId}`}
            </Typography>
            
            {isImageLoading && (
              <Chip label="Loading" size="small" color="info" variant="outlined" />
            )}
          </Box>
        </Box>
      </Grid>
    );
  }, [handleRemoveImage, loadingImages]);

  /* --------------------- CLEANUP --------------------- */
  useEffect(() => {
    return () => {
      images.forEach((img) => {
        if (img.isNew && img.displayUrl?.startsWith('blob:')) {
          URL.revokeObjectURL(img.displayUrl);
        }
      });
    };
  }, [images]);

  /* --------------------- RENDER --------------------- */
  return (
    <Box>
      <Typography variant="subtitle2" gutterBottom fontWeight="medium">
        Upload Images
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Box sx={{ textAlign: "center", mb: 3 }}>
        <Button
          variant="contained"
          component="label"
          startIcon={<AddPhotoIcon />}
          sx={{ mb: 2 }}
          disabled={loadingImages.length > 0}
        >
          {loadingImages.length > 0 ? 'Loading Images...' : 'Select Images'}
          <input
            ref={fileInputRef}
            hidden
            type="file"
            multiple
            accept="image/*"
            onChange={handleImageUpload}
          />
        </Button>
        <Typography variant="caption" color="textSecondary" display="block">
          Upload up to {MAX_IMAGES} images. First image will be used as main.
        </Typography>
      </Box>

      {images.length > 0 ? (
        <>
          <Grid container spacing={2}>
            {images.map((image, index) => (
              <ImagePreview key={image.id} image={image} index={index} />
            ))}
          </Grid>
          
          <Box sx={{ 
            display: 'flex', 
            justifyContent: 'space-between',
            alignItems: 'center',
            mt: 2 
          }}>
            <Typography variant="caption" color="textSecondary">
              {loadedCount}/{images.length} images loaded
            </Typography>
            
            <Chip
              label={`${images.length}/${MAX_IMAGES}`}
              size="small"
              color="primary"
              variant="outlined"
            />
          </Box>
        </>
      ) : loadingImages.length > 0 ? (
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', p: 3 }}>
          <CircularProgress />
          <Typography variant="body2" color="textSecondary" sx={{ mt: 2 }}>
            Loading images...
          </Typography>
        </Box>
      ) : (
        <Alert severity="info" icon={<ImageIcon />}>
          No images uploaded. Click "Select Images" to add images for this grid section.
        </Alert>
      )}
    </Box>
  );
};

export default ImageUploadStep;