import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Alert,
  Box,
} from '@mui/material';
import { Warning } from '@mui/icons-material';
import type { GalleryItem } from '../../lib/api/galleryAPI';

interface GalleryDeleteModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  galleryItem: GalleryItem | null;
  loading?: boolean;
}

const GalleryDeleteModal: React.FC<GalleryDeleteModalProps> = ({
  open,
  onClose,
  onConfirm,
  galleryItem,
  loading = false,
}) => {
  const handleClose = () => {
    onClose();
  };

  const handleConfirm = () => {
    onConfirm();
  };

  if (!galleryItem) return null;

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="xs">
      <DialogTitle>
        Delete Gallery Item
      </DialogTitle>
      
      <DialogContent>
        <Box sx={{ textAlign: 'center', mb: 2 }}>
          <Warning sx={{ fontSize: 60, color: 'error.main', mb: 2 }} />
        </Box>
        
        <Alert severity="warning" sx={{ mb: 2 }}>
          This action cannot be undone!
        </Alert>
        
        <Typography variant="body1" gutterBottom>
          Are you sure you want to delete the following gallery item?
        </Typography>
        
        <Box sx={{ 
          bgcolor: 'grey.100', 
          p: 2, 
          borderRadius: 1,
          mt: 2,
          mb: 2 
        }}>
          <Typography variant="subtitle1" fontWeight="bold">
            {galleryItem.title}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Category: {galleryItem.category}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Added: {new Date(galleryItem.createdAt).toLocaleDateString()}
          </Typography>
        </Box>
        
        <Typography variant="caption" color="text.secondary">
          The image will be permanently deleted from Cloudinary.
        </Typography>
      </DialogContent>

      <DialogActions>
        <Button 
          onClick={handleClose} 
          disabled={loading}
        >
          Cancel
        </Button>
        <Button 
          onClick={handleConfirm} 
          color="error" 
          variant="contained"
          disabled={loading}
        >
          {loading ? 'Deleting...' : 'Delete'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default GalleryDeleteModal;