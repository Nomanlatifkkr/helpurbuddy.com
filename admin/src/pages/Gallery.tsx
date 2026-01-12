import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  TextField,
  Stack,
  Alert,
  CircularProgress,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Card,
  CardMedia,
  CardContent,
  Input,
} from '@mui/material';
import { Search, Add, Refresh, Close, Warning, CloudUpload } from '@mui/icons-material';
import GalleryGrid from '../components/gallery/GalleryGrid';
import { galleryAPI, type GalleryItem } from '../lib/api/galleryAPI';

const Gallery = () => {
  // Gallery data states
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedItem, setSelectedItem] = useState<GalleryItem | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [isAdmin, setIsAdmin] = useState(false);

  // Modal states
  const [openAdd, setOpenAdd] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [openDelete, setOpenDelete] = useState(false);
  const [openView, setOpenView] = useState(false);

  // Add form states
  const [addFormData, setAddFormData] = useState({
    title: '',
    description: '',
    category: '',
  });
  const [addImageFile, setAddImageFile] = useState<File | null>(null);
  const [addImagePreview, setAddImagePreview] = useState<string>('');
  const [addErrors, setAddErrors] = useState<Record<string, string>>({});

  // Edit form states
  const [editFormData, setEditFormData] = useState({
    title: '',
    description: '',
    category: '',
  });
  const [editImageFile, setEditImageFile] = useState<File | null>(null);
  const [editImagePreview, setEditImagePreview] = useState<string>('');
  const [editErrors, setEditErrors] = useState<Record<string, string>>({});

  // Delete loading state
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Categories for filter
  const [categories, setCategories] = useState<string[]>([]);

  // Load user from localStorage
  useEffect(() => {
    const userData = localStorage.getItem('admin_user');
    if (userData) {
      try {
        const user = JSON.parse(userData);
        setIsAdmin(user.role === 'admin');
      } catch (error) {
        console.error('Error parsing user data:', error);
      }
    }
  }, []);

  // Fetch gallery data
  const fetchGallery = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await galleryAPI.getAllGallery(
        selectedCategory || undefined,
        searchTerm || undefined
      );
      setGallery(response.gallery);
    } catch (err: any) {
      setError(err.message || 'Failed to load gallery');
      console.error('Error fetching gallery:', err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch categories
  const fetchCategories = async () => {
    try {
      const response = await galleryAPI.getCategories();
      setCategories(response.categories);
    } catch (err: any) {
      console.error('Error fetching categories:', err);
    }
  };

  useEffect(() => {
    fetchGallery();
    fetchCategories();
  }, [selectedCategory]);

  // Search handlers
  const handleSearch = () => fetchGallery();
  const handleRefresh = () => {
    setSearchTerm('');
    setSelectedCategory('');
    fetchGallery();
  };

  // Get unique categories for filter chips
  const getGalleryCategories = () => {
    const uniqueCategories = Array.from(new Set(gallery.map(item => item.category)));
    return uniqueCategories.sort();
  };

  // ===============================
  // ADD MODAL FUNCTIONS
  // ===============================
  const handleAddOpen = () => {
    setAddFormData({ title: '', description: '', category: '' });
    setAddImageFile(null);
    setAddImagePreview('');
    setAddErrors({});
    setOpenAdd(true);
  };

  const handleAddChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setAddFormData(prev => ({ ...prev, [name]: value }));
    if (addErrors[name]) setAddErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handleAddImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setAddErrors(prev => ({ ...prev, image: 'Please select an image file' }));
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setAddErrors(prev => ({ ...prev, image: 'Image size should be less than 5MB' }));
        return;
      }
      setAddImageFile(file);
      setAddErrors(prev => ({ ...prev, image: '' }));
      const reader = new FileReader();
      reader.onloadend = () => setAddImagePreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const validateAddForm = () => {
    const newErrors: Record<string, string> = {};
    if (!addFormData.title.trim()) newErrors.title = 'Title is required';
    else if (addFormData.title.length > 100) newErrors.title = 'Title cannot exceed 100 characters';
    if (!addFormData.description.trim()) newErrors.description = 'Description is required';
    else if (addFormData.description.length > 100) newErrors.description = 'Description cannot exceed 100 characters';
    if (!addFormData.category.trim()) newErrors.category = 'Category is required';
    if (!addImageFile) newErrors.image = 'Image is required';
    setAddErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleCreate = async () => {
    if (validateAddForm() && addImageFile) {
      try {
        const response = await galleryAPI.createGalleryItem({
          title: addFormData.title,
          description: addFormData.description,
          category: addFormData.category,
          image: addImageFile,
        });
        setGallery(prev => [response.gallery, ...prev]);
        setOpenAdd(false);
        setError('');
        fetchCategories();
      } catch (err: any) {
        setError(err.message || 'Failed to create gallery item');
      }
    }
  };

  const handleAddClose = () => {
    setOpenAdd(false);
    setAddFormData({ title: '', description: '', category: '' });
    setAddImageFile(null);
    setAddImagePreview('');
    setAddErrors({});
  };

  // ===============================
  // EDIT MODAL FUNCTIONS
  // ===============================
  const handleEditOpen = (item: GalleryItem) => {
    setSelectedItem(item);
    setEditFormData({
      title: item.title,
      description: item.description,
      category: item.category,
    });
    setEditImagePreview(item.imageUrl);
    setEditImageFile(null);
    setEditErrors({});
    setOpenEdit(true);
  };

  const handleEditChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setEditFormData(prev => ({ ...prev, [name]: value }));
    if (editErrors[name]) setEditErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handleEditImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setEditErrors(prev => ({ ...prev, image: 'Please select an image file' }));
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setEditErrors(prev => ({ ...prev, image: 'Image size should be less than 5MB' }));
        return;
      }
      setEditImageFile(file);
      setEditErrors(prev => ({ ...prev, image: '' }));
      const reader = new FileReader();
      reader.onloadend = () => setEditImagePreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const validateEditForm = () => {
    const newErrors: Record<string, string> = {};
    if (!editFormData.title.trim()) newErrors.title = 'Title is required';
    else if (editFormData.title.length > 100) newErrors.title = 'Title cannot exceed 100 characters';
    if (!editFormData.description.trim()) newErrors.description = 'Description is required';
    else if (editFormData.description.length > 100) newErrors.description = 'Description cannot exceed 100 characters';
    if (!editFormData.category.trim()) newErrors.category = 'Category is required';
    setEditErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleUpdate = async () => {
    if (!selectedItem || !validateEditForm()) return;
    
    try {
      const response = await galleryAPI.updateGalleryItem(selectedItem._id, {
        title: editFormData.title,
        description: editFormData.description,
        category: editFormData.category,
        image: editImageFile || undefined,
      });
      setGallery(prev => prev.map(item => item._id === selectedItem._id ? response.gallery : item));
      setOpenEdit(false);
      setSelectedItem(null);
      setError('');
      fetchCategories();
    } catch (err: any) {
      setError(err.message || 'Failed to update gallery item');
    }
  };

  const handleEditClose = () => {
    setOpenEdit(false);
    setSelectedItem(null);
    setEditFormData({ title: '', description: '', category: '' });
    setEditImageFile(null);
    setEditImagePreview('');
    setEditErrors({});
  };

  // ===============================
  // DELETE MODAL FUNCTIONS
  // ===============================
  const handleDeleteOpen = (item: GalleryItem) => {
    setSelectedItem(item);
    setOpenDelete(true);
  };

  const handleDelete = async () => {
    if (!selectedItem) return;
    
    try {
      setDeleteLoading(true);
      await galleryAPI.deleteGalleryItem(selectedItem._id);
      setGallery(prev => prev.filter(item => item._id !== selectedItem._id));
      setOpenDelete(false);
      setSelectedItem(null);
      setError('');
      fetchCategories();
    } catch (err: any) {
      setError(err.message || 'Failed to delete gallery item');
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleDeleteClose = () => {
    setOpenDelete(false);
    setSelectedItem(null);
    setDeleteLoading(false);
  };

  // ===============================
  // VIEW MODAL FUNCTIONS
  // ===============================
  const handleViewOpen = (item: GalleryItem) => {
    setSelectedItem(item);
    setOpenView(true);
  };

  const handleViewClose = () => {
    setOpenView(false);
    setSelectedItem(null);
  };

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3, alignItems: 'center' }}>
        <Typography variant="h5" fontWeight={700}>Gallery</Typography>
        {isAdmin && (
          <Button variant="contained" startIcon={<Add />} onClick={handleAddOpen}>
            Add Item
          </Button>
        )}
      </Box>

      {/* Search and Filter */}
      <Box sx={{ mb: 3, p: 2, bgcolor: 'background.paper', borderRadius: 2 }}>
        <Stack direction="row" spacing={2} alignItems="center">
          <TextField
            size="small"
            placeholder="Search gallery..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            sx={{ flexGrow: 1 }}
            InputProps={{ startAdornment: <Search sx={{ mr: 1, color: 'text.secondary' }} /> }}
          />
          <Button variant="outlined" onClick={handleSearch}>Search</Button>
          <Button variant="outlined" onClick={handleRefresh} startIcon={<Refresh />}>Reset</Button>
        </Stack>

        {/* Categories Filter */}
        {gallery.length > 0 && (
          <Stack direction="row" spacing={1} mt={2} flexWrap="wrap" gap={1}>
            <Chip label="All" color={!selectedCategory ? 'primary' : 'default'} onClick={() => setSelectedCategory('')} clickable />
            {getGalleryCategories().map(category => (
              <Chip key={category} label={category} color={selectedCategory === category ? 'primary' : 'default'} 
                onClick={() => setSelectedCategory(category)} clickable />
            ))}
          </Stack>
        )}
      </Box>

      {/* Error Alert */}
      {error && <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>{error}</Alert>}

      {/* Loading State */}
      {loading ? (
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
          <CircularProgress />
        </Box>
      ) : gallery.length === 0 ? (
        <Box textAlign="center" py={8}>
          <Typography variant="h6" color="text.secondary" gutterBottom>No gallery items found</Typography>
          <Typography variant="body2" color="text.secondary">
            {isAdmin ? 'Add your first gallery item using the "Add Item" button' : 'Check back later for gallery updates'}
          </Typography>
        </Box>
      ) : (
        <>
          {/* Gallery Stats */}
          <Box sx={{ mb: 2, display: 'flex', gap: 2 }}>
            <Chip label={`Total: ${gallery.length}`} variant="outlined" />
            <Chip label={`Categories: ${getGalleryCategories().length}`} variant="outlined" />
          </Box>

          {/* Gallery Grid */}
          <GalleryGrid
            gallery={gallery}
            onView={handleViewOpen}
            onEdit={isAdmin ? handleEditOpen : undefined}
            onDelete={isAdmin ? handleDeleteOpen : undefined}
            showAdminControls={isAdmin}
          />
        </>
      )}

      {/* =============================== */}
      {/* ADD MODAL */}
      {/* =============================== */}
      <Dialog open={openAdd} onClose={handleAddClose} maxWidth="sm" fullWidth>
        <DialogTitle>Add Gallery Item</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            {Object.keys(addErrors).length > 0 && <Alert severity="error">Please fix the errors below</Alert>}

            {/* Image Upload */}
            <Box>
              <Input accept="image/*" style={{ display: 'none' }} id="add-image-upload" type="file" onChange={handleAddImageChange} />
              <label htmlFor="add-image-upload">
                <Button component="span" variant="outlined" startIcon={<CloudUpload />} fullWidth sx={{ height: 200, mb: 1 }}>
                  {addImagePreview ? 'Change Image' : 'Upload Image'}
                </Button>
              </label>
              {addErrors.image && <Typography color="error" variant="caption" sx={{ mt: 1, display: 'block' }}>{addErrors.image}</Typography>}
              {addImagePreview && (
                <Box component="img" src={addImagePreview} alt="Preview" sx={{ width: '100%', height: 200, objectFit: 'cover', borderRadius: 1, mt: 1 }} />
              )}
              {!addImagePreview && (
                <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                  Supported formats: JPEG, PNG, GIF, WebP (Max 5MB)
                </Typography>
              )}
            </Box>

            {/* Title */}
            <TextField
              label="Title *"
              name="title"
              value={addFormData.title}
              onChange={handleAddChange}
              error={!!addErrors.title}
              helperText={addErrors.title || `${addFormData.title.length}/100 characters`}
              fullWidth
            />

            {/* Description */}
            <TextField
              label="Description *"
              name="description"
              value={addFormData.description}
              onChange={handleAddChange}
              error={!!addErrors.description}
              helperText={addErrors.description || `${addFormData.description.length}/100 characters`}
              multiline
              rows={2}
              fullWidth
            />

            {/* Category */}
            <TextField
              label="Category *"
              name="category"
              value={addFormData.category}
              onChange={handleAddChange}
              error={!!addErrors.category}
              helperText={addErrors.category || "Type category (e.g., Events, Campaigns, Donations)"}
              fullWidth
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleAddClose}>Cancel</Button>
          <Button onClick={handleCreate} variant="contained">Create</Button>
        </DialogActions>
      </Dialog>

      {/* =============================== */}
      {/* EDIT MODAL */}
      {/* =============================== */}
      <Dialog open={openEdit} onClose={handleEditClose} maxWidth="sm" fullWidth>
        <DialogTitle>Edit Gallery Item</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            {Object.keys(editErrors).length > 0 && <Alert severity="error">Please fix the errors below</Alert>}

            {/* Image Upload */}
            <Box>
              <Input accept="image/*" style={{ display: 'none' }} id="edit-image-upload" type="file" onChange={handleEditImageChange} />
              <label htmlFor="edit-image-upload">
                <Button component="span" variant="outlined" startIcon={<CloudUpload />} fullWidth sx={{ height: 200, mb: 1 }}>
                  {editImageFile ? 'Change Image' : 'Keep Current Image'}
                </Button>
              </label>
              {editErrors.image && <Typography color="error" variant="caption" sx={{ mt: 1, display: 'block' }}>{editErrors.image}</Typography>}
              {editImagePreview && (
                <Box component="img" src={editImagePreview.startsWith('data:') ? editImagePreview : editImagePreview} alt="Preview" 
                  sx={{ width: '100%', height: 200, objectFit: 'cover', borderRadius: 1, mt: 1 }} />
              )}
              {!editImageFile && selectedItem && (
                <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                  Current image will be kept if no new image is selected
                </Typography>
              )}
            </Box>

            {/* Title */}
            <TextField
              label="Title *"
              name="title"
              value={editFormData.title}
              onChange={handleEditChange}
              error={!!editErrors.title}
              helperText={editErrors.title || `${editFormData.title.length}/100 characters`}
              fullWidth
            />

            {/* Description */}
            <TextField
              label="Description *"
              name="description"
              value={editFormData.description}
              onChange={handleEditChange}
              error={!!editErrors.description}
              helperText={editErrors.description || `${editFormData.description.length}/100 characters`}
              multiline
              rows={2}
              fullWidth
            />

            {/* Category */}
            <TextField
              label="Category *"
              name="category"
              value={editFormData.category}
              onChange={handleEditChange}
              error={!!editErrors.category}
              helperText={editErrors.category || "Type category (e.g., Events, Campaigns, Donations)"}
              fullWidth
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleEditClose}>Cancel</Button>
          <Button onClick={handleUpdate} variant="contained">Update</Button>
        </DialogActions>
      </Dialog>

      {/* =============================== */}
      {/* DELETE MODAL */}
      {/* =============================== */}
      <Dialog open={openDelete} onClose={handleDeleteClose} maxWidth="xs">
        <DialogTitle>Delete Gallery Item</DialogTitle>
        <DialogContent>
          <Box sx={{ textAlign: 'center', mb: 2 }}>
            <Warning sx={{ fontSize: 60, color: 'error.main', mb: 2 }} />
          </Box>
          <Alert severity="warning" sx={{ mb: 2 }}>This action cannot be undone!</Alert>
          <Typography variant="body1" gutterBottom>Are you sure you want to delete:</Typography>
          <Box sx={{ bgcolor: 'grey.100', p: 2, borderRadius: 1, mt: 2, mb: 2 }}>
            <Typography variant="subtitle1" fontWeight="bold">{selectedItem?.title}</Typography>
            <Typography variant="body2" color="text.secondary">Category: {selectedItem?.category}</Typography>
            <Typography variant="body2" color="text.secondary">
              Added: {selectedItem && new Date(selectedItem.createdAt).toLocaleDateString()}
            </Typography>
          </Box>
          <Typography variant="caption" color="text.secondary">The image will be permanently deleted from Cloudinary.</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDeleteClose} disabled={deleteLoading}>Cancel</Button>
          <Button onClick={handleDelete} color="error" variant="contained" disabled={deleteLoading}>
            {deleteLoading ? 'Deleting...' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* =============================== */}
      {/* VIEW MODAL */}
      {/* =============================== */}
      <Dialog open={openView} onClose={handleViewClose} maxWidth="md" fullWidth>
        <DialogTitle>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            {selectedItem?.title}
            <IconButton onClick={handleViewClose} size="small"><Close /></IconButton>
          </Box>
        </DialogTitle>
        <DialogContent>
          <Card>
            <CardMedia component="img" height="400" image={selectedItem?.imageUrl} alt={selectedItem?.title} sx={{ objectFit: 'cover' }} />
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                <Typography variant="h6" component="div">
                  Category: <Chip label={selectedItem?.category} color="primary" size="small" />
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {selectedItem && new Date(selectedItem.createdAt).toLocaleDateString()}
                </Typography>
              </Box>
              <Typography variant="body1" paragraph>{selectedItem?.description}</Typography>
            </CardContent>
          </Card>
        </DialogContent>
      </Dialog>
    </Box>
  );
};

export default Gallery;