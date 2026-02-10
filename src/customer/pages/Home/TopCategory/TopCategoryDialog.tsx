// TopCategoryDialog.tsx - Updated with Image Editor
import React, { useState, useEffect, useRef } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Box,
  FormControl,
  Alert,
  IconButton,
  CircularProgress,
  Typography,
} from '@mui/material';
import { 
  Add as AddIcon, 
  Edit as EditIcon, 
  Delete as DeleteIcon,
  Crop as CropIcon 
} from '@mui/icons-material';
import CategoryDropdownRow from './CategoryDropdownRow';
import ImageEditorModal from './ImageEditorModal';

interface MenuCategory {
  id: number;
  name: string;
  level: number;
  isActive?: boolean;
}

interface TopCategoryInput {
  title: string;
  menuCategoryId: number;
  image?: File | null;
}

interface TopCategoryDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: TopCategoryInput) => Promise<void>;
  editingCategory?: {
    id: number;
    title: string;
    menuCategoryId: number;
    menuCategoryName: string;
    imageUrl?: string;
  } | null;
  menuCategories: MenuCategory[];
  loading?: boolean;
}

const TopCategoryDialog: React.FC<TopCategoryDialogProps> = ({
  open,
  onClose,
  onSubmit,
  editingCategory,
  menuCategories,
  loading = false,
}) => {
  const [formData, setFormData] = useState<TopCategoryInput>({
    title: '',
    menuCategoryId: 0,
    image: null,
  });
  const [errors, setErrors] = useState<{
    title?: string;
    menuCategoryId?: string;
    image?: string;
  }>({});
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [showImageEditor, setShowImageEditor] = useState(false);
  const [isImageEdited, setIsImageEdited] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Initialize form when dialog opens or editing category changes
  useEffect(() => {
  if (editingCategory) {
    setFormData({
      title: editingCategory.title,
      menuCategoryId: editingCategory.menuCategoryId, // Make sure this is set
      image: null,
    });
    
    // If editing and there's an existing image URL, set it as preview
    if (editingCategory.imageUrl) {
      setImagePreview(editingCategory.imageUrl);
    } else {
      setImagePreview(null);
    }
    
    setErrors({});
    setIsImageEdited(false);
    
    console.log('Edit mode - Category ID:', editingCategory.menuCategoryId); // Debug log
    
  } else {
    setFormData({
      title: '',
      menuCategoryId: 0, // Reset to 0 for new entries
      image: null,
    });
    setImagePreview(null);
    setErrors({});
    setIsImageEdited(false);
  }
}, [editingCategory, open]);

  const validateForm = () => {
    const newErrors: typeof errors = {};
    
    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    }
    
    if (!formData.menuCategoryId || formData.menuCategoryId <= 0) {
      newErrors.menuCategoryId = 'Please select a menu category';
    }
    
    // Only require image for new entries, not for edits
    if (!editingCategory && !formData.image) {
      newErrors.image = 'Image is required for new top categories';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (validateForm()) {
      try {
        await onSubmit(formData);
        handleClose();
      } catch (error) {
        // Error is handled by parent component
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      
      // Validate file type
      const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
      if (!validTypes.includes(file.type)) {
        setErrors(prev => ({
          ...prev,
          image: 'Invalid file type. Please upload JPG, PNG, GIF or WebP'
        }));
        return;
      }
      
      // Validate file size (5MB)
      if (file.size > 5 * 1024 * 1024) {
        setErrors(prev => ({
          ...prev,
          image: 'File size must be less than 5MB'
        }));
        return;
      }
      
      setFormData(prev => ({ ...prev, image: file }));
      const previewUrl = URL.createObjectURL(file);
      setImagePreview(previewUrl);
      setErrors(prev => ({ ...prev, image: undefined }));
      setIsImageEdited(false);
      
      // Open editor automatically for new uploads
      setShowImageEditor(true);
    }
  };

  const handleEditImageClick = () => {
    if (imagePreview) {
      setShowImageEditor(true);
    }
  };

  const handleRemoveImage = () => {
    setFormData(prev => ({ ...prev, image: null }));
    
    // Revoke the object URL to prevent memory leaks
    if (imagePreview && imagePreview.startsWith('blob:')) {
      URL.revokeObjectURL(imagePreview);
    }
    
    setImagePreview(null);
    setIsImageEdited(false);
    
    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

 // In TopCategoryDialog.tsx, update the handleSaveEditedImage function:
const handleSaveEditedImage = async (croppedBlob: Blob) => {
  try {
    console.log('Received blob from editor:', croppedBlob);
    
    // Validate blob
    if (!croppedBlob || croppedBlob.size === 0) {
      throw new Error('Invalid image blob received');
    }

    // Convert blob to file
    const fileName = formData.image?.name || `edited-${Date.now()}.jpg`;
    const editedFile = new File([croppedBlob], fileName, {
      type: 'image/jpeg',
      lastModified: Date.now(),
    });

    console.log('Created file:', editedFile.name, 'size:', editedFile.size);

    // Create preview URL
    const newPreviewUrl = URL.createObjectURL(croppedBlob);
    
    console.log('Created preview URL');

    // Revoke old preview URL if it was a blob
    if (imagePreview && imagePreview.startsWith('blob:')) {
      console.log('Revoking old preview URL');
      URL.revokeObjectURL(imagePreview);
    }
    
    // Update state
    setFormData(prev => ({ ...prev, image: editedFile }));
    setImagePreview(newPreviewUrl);
    setIsImageEdited(true);
    setErrors(prev => ({ ...prev, image: undefined }));
    
    console.log('State updated successfully');
    
  } catch (error) {
    console.error('Error saving edited image:', error);
    setErrors(prev => ({ 
      ...prev, 
      image: 'Failed to save edited image. Please try again.' 
    }));
  }
};

  const handleClose = () => {
    // Revoke object URL to prevent memory leaks
    if (imagePreview && imagePreview.startsWith('blob:')) {
      URL.revokeObjectURL(imagePreview);
    }
    
    onClose();
    setFormData({ title: '', menuCategoryId: 0, image: null });
    setImagePreview(null);
    setErrors({});
    setIsImageEdited(false);
    setShowImageEditor(false);
    
    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <>
      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle>
          {editingCategory ? (
            <>
              <EditIcon sx={{ verticalAlign: 'middle', mr: 1 }} />
              Edit Top Product
            </>
          ) : (
            <>
              <AddIcon sx={{ verticalAlign: 'middle', mr: 1 }} />
              Add Top Product
            </>
          )}
        </DialogTitle>
        
        <DialogContent>
          <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 3 }}>
            {/* Title Field */}
            <TextField
              fullWidth
              label="Title *"
              value={formData.title}
              onChange={(e) => {
                setFormData(prev => ({ ...prev, title: e.target.value }));
                setErrors(prev => ({ ...prev, title: undefined }));
              }}
              error={!!errors.title}
              helperText={errors.title}
              disabled={loading}
            />
            
            {/* Menu Category Dropdown */}
           <FormControl fullWidth error={!!errors.menuCategoryId} disabled={loading}>
  <CategoryDropdownRow
    value={formData.menuCategoryId || null} // Ensure this is passed correctly
    onChange={(categoryId) => {
      console.log('Category selected:', categoryId); // Debug log
      setFormData(prev => ({ 
        ...prev, 
        menuCategoryId: categoryId || 0 
      }));
      setErrors(prev => ({ ...prev, menuCategoryId: undefined }));
    }}
  />
  {errors.menuCategoryId && (
    <Typography variant="caption" color="error" sx={{ mt: 0.5, display: 'block' }}>
      {errors.menuCategoryId}
    </Typography>
  )}
</FormControl>
            
            {/* Image Upload Section */}
            <Box>
              <Typography variant="body2" gutterBottom>
                {editingCategory ? 'Update Image (Optional)' : 'Upload Image *'}
                {isImageEdited && (
                  <Typography 
                    component="span" 
                    variant="caption" 
                    color="success.main"
                    sx={{ ml: 1 }}
                  >
                    (Edited)
                  </Typography>
                )}
              </Typography>
              
              {/* Hidden file input */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                style={{ display: 'none' }}
                id="category-image-upload"
              />
              
              {!imagePreview ? (
                <label htmlFor="category-image-upload">
                  <Button
                    variant="outlined"
                    component="span"
                    fullWidth
                    disabled={loading}
                  >
                    Choose Image File
                  </Button>
                </label>
              ) : (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  {/* Image Preview with Edit Controls */}
                  <Box sx={{ position: 'relative', textAlign: 'center' }}>
                    <img
                      src={imagePreview}
                      alt="Preview"
                      style={{
                        maxWidth: '100%',
                        maxHeight: '200px',
                        borderRadius: '8px',
                        objectFit: 'contain',
                      }}
                    />
                    
                    {/* Edit/Remove buttons overlay */}
                    <Box sx={{ 
                      position: 'absolute', 
                      top: 8, 
                      right: 8, 
                      display: 'flex', 
                      gap: 1,
                      backgroundColor: 'rgba(0, 0, 0, 0.5)',
                      borderRadius: '4px',
                      padding: '4px',
                    }}>
                      <IconButton
                        size="small"
                        onClick={handleEditImageClick}
                        sx={{ 
                          color: 'white',
                          '&:hover': { 
                            backgroundColor: 'rgba(255, 255, 255, 0.1)',
                          }
                        }}
                        disabled={loading}
                        title="Edit Image"
                      >
                        <CropIcon fontSize="small" />
                      </IconButton>
                      
                      <IconButton
                        size="small"
                        onClick={handleRemoveImage}
                        sx={{ 
                          color: 'white',
                          '&:hover': { 
                            backgroundColor: 'rgba(255, 255, 255, 0.1)',
                          }
                        }}
                        disabled={loading}
                        title="Remove Image"
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  </Box>
                  
                  {/* Action Buttons */}
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Button
                      variant="outlined"
                      onClick={handleEditImageClick}
                      startIcon={<CropIcon />}
                      disabled={loading}
                      fullWidth
                    >
                      Edit Image
                    </Button>
                    
                    <Button
                      variant="outlined"
                      color="error"
                      onClick={handleRemoveImage}
                      startIcon={<DeleteIcon />}
                      disabled={loading}
                      fullWidth
                    >
                      Remove
                    </Button>
                    
                    <label htmlFor="category-image-upload">
                      <Button
                        variant="outlined"
                        component="span"
                        disabled={loading}
                        fullWidth
                      >
                        Replace
                      </Button>
                    </label>
                  </Box>
                </Box>
              )}
              
              {errors.image && (
                <Typography variant="caption" color="error" sx={{ mt: 0.5, display: 'block' }}>
                  {errors.image}
                </Typography>
              )}
              
              <Alert severity="info" sx={{ mt: 1 }}>
                Supported: JPG, PNG, GIF, WebP • Max: 5MB
                <br />
                Click "Edit Image" to crop, zoom, rotate, or flip the image
              </Alert>
            </Box>
          </Box>
        </DialogContent>
        
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={handleClose} disabled={loading}>
            Cancel
          </Button>
          <Button 
            onClick={handleSubmit} 
            variant="contained"
            disabled={loading}
            startIcon={loading && <CircularProgress size={20} />}
          >
            {loading ? 'Saving...' : (editingCategory ? 'Update' : 'Create')}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Image Editor Modal */}
      {showImageEditor && imagePreview && (
  <ImageEditorModal
    open={showImageEditor}
    onClose={() => setShowImageEditor(false)}
    imageSrc={imagePreview}
    onSave={handleSaveEditedImage}
    initialShape="rect" // or "round" for circular avatars
  />
)}
    </>
  );
};

export default TopCategoryDialog;