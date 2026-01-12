import React, { useState } from 'react';
import {
  Box,
  Typography,
  IconButton,
  CardMedia,
  Button,
} from '@mui/material';
import {
  CloudUpload,
  Delete,
  AddPhotoAlternate,
} from '@mui/icons-material';

interface ImageUploaderProps {
  label?: string;
  maxFiles?: number;
  maxSize?: number; // in MB
  acceptedFormats?: string[];
  onImagesChange: (files: File[]) => void;
  existingImages?: string[];
}

const ImageUploader: React.FC<ImageUploaderProps> = ({
  label = 'Upload Images',
  maxFiles = 10,
  maxSize = 5,
  acceptedFormats = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'],
  onImagesChange,
  existingImages = [],
}) => {
  const [previewImages, setPreviewImages] = useState<string[]>([]);
  const [files, setFiles] = useState<File[]>([]);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(event.target.files || []);
    
    // Validate files
    const validFiles = selectedFiles.filter(file => {
      // Check file type
      if (!acceptedFormats.includes(file.type)) {
        alert(`Invalid file type: ${file.name}. Allowed types: ${acceptedFormats.join(', ')}`);
        return false;
      }
      
      // Check file size
      if (file.size > maxSize * 1024 * 1024) {
        alert(`File too large: ${file.name}. Maximum size: ${maxSize}MB`);
        return false;
      }
      
      return true;
    });

    // Check total files
    if (files.length + validFiles.length > maxFiles) {
      alert(`Maximum ${maxFiles} images allowed`);
      return;
    }

    // Create previews
    const newPreviews = validFiles.map(file => URL.createObjectURL(file));
    setPreviewImages(prev => [...prev, ...newPreviews]);
    
    // Update files
    const newFiles = [...files, ...validFiles];
    setFiles(newFiles);
    
    // Call parent callback
    onImagesChange(newFiles);
  };

  const handleRemoveImage = (index: number) => {
    // Revoke object URL to prevent memory leaks
    URL.revokeObjectURL(previewImages[index]);
    
    // Remove from previews
    const newPreviews = previewImages.filter((_, i) => i !== index);
    setPreviewImages(newPreviews);
    
    // Remove from files
    const newFiles = files.filter((_, i) => i !== index);
    setFiles(newFiles);
    
    // Call parent callback
    onImagesChange(newFiles);
  };

  const handleRemoveExistingImage = (index: number) => {
    // This would typically call an API to delete from server
    alert('Existing images must be deleted via the edit form or API');
  };

  return (
    <Box>
      <Typography variant="subtitle1" fontWeight="bold" mb={2}>
        {label} ({previewImages.length + existingImages.length}/{maxFiles})
      </Typography>

      {/* Upload Area */}
      <Box
        sx={{
          border: '2px dashed',
          borderColor: 'divider',
          borderRadius: 2,
          p: 4,
          textAlign: 'center',
          mb: 2,
          cursor: 'pointer',
          '&:hover': {
            borderColor: 'primary.main',
            bgcolor: 'action.hover',
          },
        }}
        onClick={() => document.getElementById('image-upload')?.click()}
      >
        <CloudUpload sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
        <Typography variant="h6" gutterBottom>
          Drop images here or click to upload
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Upload up to {maxFiles} images (Max {maxSize}MB each)
        </Typography>
        <Typography variant="caption" color="text.secondary" display="block">
          Supported: {acceptedFormats.map(f => f.split('/')[1]).join(', ')}
        </Typography>
      </Box>

      <input
        id="image-upload"
        type="file"
        accept={acceptedFormats.join(',')}
        multiple
        onChange={handleFileSelect}
        style={{ display: 'none' }}
      />

      {/* Image Previews */}
      <Box display="flex" flexWrap="wrap" gap={2} mt={2}>
        {/* Existing Images */}
        {existingImages.map((url, index) => (
          <Box key={`existing-${index}`} position="relative">
            <CardMedia
              component="img"
              height="100"
              width="100"
              image={url}
              sx={{ borderRadius: 1, objectFit: 'cover' }}
            />
            <IconButton
              size="small"
              onClick={() => handleRemoveExistingImage(index)}
              sx={{
                position: 'absolute',
                top: -8,
                right: -8,
                bgcolor: 'white',
                border: '1px solid',
                borderColor: 'divider',
                '&:hover': { bgcolor: 'grey.100' },
              }}
            >
              <Delete fontSize="small" color="error" />
            </IconButton>
          </Box>
        ))}

        {/* New Images */}
        {previewImages.map((url, index) => (
          <Box key={`new-${index}`} position="relative">
            <CardMedia
              component="img"
              height="100"
              width="100"
              image={url}
              sx={{ borderRadius: 1, objectFit: 'cover' }}
            />
            <IconButton
              size="small"
              onClick={() => handleRemoveImage(index)}
              sx={{
                position: 'absolute',
                top: -8,
                right: -8,
                bgcolor: 'white',
                border: '1px solid',
                borderColor: 'divider',
                '&:hover': { bgcolor: 'grey.100' },
              }}
            >
              <Delete fontSize="small" color="error" />
            </IconButton>
          </Box>
        ))}
      </Box>

      {/* Upload Button */}
      <Button
        startIcon={<AddPhotoAlternate />}
        onClick={() => document.getElementById('image-upload')?.click()}
        variant="outlined"
        sx={{ mt: 2 }}
      >
        Add More Images
      </Button>
    </Box>
  );
};

export default ImageUploader;