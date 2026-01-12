import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Box,
  Alert,
  Typography,
} from '@mui/material';
import { CloudUpload } from '@mui/icons-material';
import type { GalleryItem } from '../../lib/api/galleryAPI';

interface GalleryEditModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: {
    title: string;
    description: string;
    category: string;
    image?: File;
  }) => void;
  galleryItem: GalleryItem | null;
}

const GalleryEditModal: React.FC<GalleryEditModalProps> = ({
  open,
  onClose,
  onSubmit,
  galleryItem,
}) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (galleryItem) {
      setFormData({
        title: galleryItem.title,
        description: galleryItem.description,
        category: galleryItem.category,
      });
      setImagePreview(galleryItem.imageUrl);
    } else {
      setFormData({ title: '', description: '', category: '' });
      setImagePreview('');
    }
    setImageFile(null);
    setErrors({});
  }, [galleryItem, open]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        setErrors(prev => ({ ...prev, image: 'Please select an image file' }));
        return;
      }

      // Validate file size (5MB)
      if (file.size > 5 * 1024 * 1024) {
        setErrors(prev => ({ ...prev, image: 'Image size should be less than 5MB' }));
        return;
      }

      setImageFile(file);
      setErrors(prev => ({ ...prev, image: '' }));

      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    } else if (formData.title.length > 100) {
      newErrors.title = 'Title cannot exceed 100 characters';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    } else if (formData.description.length > 100) {
      newErrors.description = 'Description cannot exceed 100 characters';
    }

    if (!formData.category.trim()) {
      newErrors.category = 'Category is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (validateForm()) {
      onSubmit({
        ...formData,
        image: imageFile || undefined,
      });
    }
  };

  const handleClose = () => {
    setFormData({ title: '', description: '', category: '' });
    setImageFile(null);
    setImagePreview('');
    setErrors({});
    onClose();
  };

  if (!galleryItem) return null;

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        Edit Gallery Item
      </DialogTitle>
      
      <DialogContent>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
          {Object.keys(errors).length > 0 && (
            <Alert severity="error">
              Please fix the errors below
            </Alert>
          )}

          {/* Image Upload */}
          <Box>
            <input
              accept="image/*"
              style={{ display: 'none' }}
              id="edit-gallery-image-upload"
              type="file"
              onChange={handleImageChange}
            />
            <label htmlFor="edit-gallery-image-upload">
              <Button
                component="span"
                variant="outlined"
                startIcon={<CloudUpload />}
                fullWidth
                sx={{ height: 200, mb: 1 }}
              >
                Change Image
              </Button>
            </label>
            
            {errors.image && (
              <Typography color="error" variant="caption" sx={{ mt: 1, display: 'block' }}>
                {errors.image}
              </Typography>
            )}
            
            {imagePreview && (
              <Box
                component="img"
                src={imagePreview.startsWith('data:') ? imagePreview : imagePreview}
                alt="Preview"
                sx={{
                  width: '100%',
                  height: 200,
                  objectFit: 'cover',
                  borderRadius: 1,
                  mt: 1,
                }}
              />
            )}
            
            {!imageFile && galleryItem && (
              <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                Current image will be kept if no new image is selected
              </Typography>
            )}
          </Box>

          {/* Title */}
          <TextField
            label="Title *"
            name="title"
            value={formData.title}
            onChange={handleChange}
            error={!!errors.title}
            helperText={errors.title || `${formData.title.length}/100 characters`}
            fullWidth
          />

          {/* Description */}
          <TextField
            label="Description *"
            name="description"
            value={formData.description}
            onChange={handleChange}
            error={!!errors.description}
            helperText={errors.description || `${formData.description.length}/100 characters`}
            multiline
            rows={2}
            fullWidth
          />

          {/* Category */}
          <TextField
            label="Category *"
            name="category"
            value={formData.category}
            onChange={handleChange}
            error={!!errors.category}
            helperText={errors.category || "Type the category (e.g., Events, Campaigns, Donations)"}
            fullWidth
          />
        </Box>
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose}>Cancel</Button>
        <Button onClick={handleSubmit} variant="contained">
          Update
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default GalleryEditModal;