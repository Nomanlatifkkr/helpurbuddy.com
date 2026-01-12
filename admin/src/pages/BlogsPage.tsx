'use client';

import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Paper,
  Stack,
  Card,
  CardContent,
  Button,
  Grid,
  IconButton,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Switch,
  FormControlLabel,
  CircularProgress,
  Alert,
  SelectChangeEvent,
} from '@mui/material';
import {
  Article,
  TrendingUp,
  Category as CategoryIcon,
  Tag as TagIcon,
  Edit,
  Delete,
  Add,
  Image as ImageIcon,
} from '@mui/icons-material';
import { blogAPI } from '../lib/api/blogAPI';
import type { Blog } from '../types/BlogTypes';

// Types for form data
interface BlogFormData {
  title: string;
  description: string;
  content: string;
  category: string;
  tags: string[];
  isFeatured: boolean;
  isPublished: boolean;
  featuredImage?: File | null;
  mosaicImages: MosaicImage[];
  stats: {
    medicalAid: string;
    familiesHelped: string;
    healthcareCenters: string;
    mealsServed: string;
  };
  buttonLinks: {
    learnMore: string;
    donateNow: string;
    contactUs: string;
  };
}

interface MosaicImage {
  id: number;
  url: string;
  alt: string;
  cols: number;
  rows: number;
  file?: File;
}

// Initial form data
const initialFormData: BlogFormData = {
  title: '',
  description: '',
  content: '',
  category: 'featured',
  tags: [],
  isFeatured: false,
  isPublished: true,
  featuredImage: null,
  mosaicImages: [],
  stats: {
    medicalAid: '',
    familiesHelped: '',
    healthcareCenters: '',
    mealsServed: '',
  },
  buttonLinks: {
    learnMore: '',
    donateNow: '',
    contactUs: '',
  },
};

// Mosaic image card component
const MosaicImageCard = ({ image, onEdit, onDelete }: { 
  image: MosaicImage; 
  onEdit: () => void; 
  onDelete: () => void;
}) => {
  return (
    <Box
      sx={{
        position: 'relative',
        gridColumn: `span ${image.cols || 1}`,
        gridRow: `span ${image.rows || 1}`,
        borderRadius: 2,
        overflow: 'hidden',
        boxShadow: 2,
        bgcolor: 'grey.100',
        minHeight: '120px',
        '&:hover .actions': {
          opacity: 1,
        },
      }}
    >
      {image.url ? (
        <img
          src={image.url}
          alt={image.alt}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          }}
        />
      ) : (
        <Box
          sx={{
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: 'grey.200',
          }}
        >
          <ImageIcon sx={{ color: 'grey.400' }} />
        </Box>
      )}
      <Box
        sx={{
          position: 'absolute',
          bottom: 8,
          left: 8,
          backgroundColor: 'rgba(255, 255, 255, 0.9)',
          padding: '4px 12px',
          borderRadius: 4,
          fontSize: '0.75rem',
          fontWeight: 600,
          maxWidth: 'calc(100% - 16px)',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {image.alt || 'Untitled'}
      </Box>
      <Box
        className="actions"
        sx={{
          position: 'absolute',
          top: 8,
          right: 8,
          display: 'flex',
          gap: 1,
          opacity: 0,
          transition: 'opacity 0.3s',
        }}
      >
        <IconButton
          size="small"
          onClick={onEdit}
          sx={{ bgcolor: 'white', '&:hover': { bgcolor: 'grey.100' } }}
        >
          <Edit fontSize="small" />
        </IconButton>
        <IconButton
          size="small"
          onClick={onDelete}
          sx={{ bgcolor: 'white', '&:hover': { bgcolor: 'grey.100' } }}
        >
          <Delete fontSize="small" />
        </IconButton>
      </Box>
    </Box>
  );
};

// Blog management component
const BlogManager = () => {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [featuredBlog, setFeaturedBlog] = useState<Blog | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Dialog states
  const [openBlogDialog, setOpenBlogDialog] = useState(false);
  const [openImageDialog, setOpenImageDialog] = useState(false);
  const [editingBlog, setEditingBlog] = useState<Blog | null>(null);
  const [editingImageIndex, setEditingImageIndex] = useState<number | null>(null);
  
  // Form states
  const [formData, setFormData] = useState<BlogFormData>(initialFormData);
  const [imageFormData, setImageFormData] = useState({
    url: '',
    alt: '',
    cols: 1,
    rows: 1,
    file: null as File | null,
  });

  // Fetch blogs on mount
  useEffect(() => {
    fetchBlogs();
  }, []);

  const fetchBlogs = async () => {
    try {
      setLoading(true);
      const response = await blogAPI.getAllBlogs({ limit: 10, published: false });
      if (response.data.success) {
        setBlogs(response.data.data);
        // Find featured blog
        const featured = response.data.data.find((blog: Blog) => blog.isFeatured);
        setFeaturedBlog(featured || null);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to fetch blogs');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenBlogDialog = (blog?: Blog) => {
    if (blog) {
      setEditingBlog(blog);
      setFormData({
        title: blog.title,
        description: blog.description || '',
        content: blog.content || '',
        category: blog.category || 'featured',
        tags: blog.tags || [],
        isFeatured: blog.isFeatured || false,
        isPublished: blog.isPublished || true,
        featuredImage: null,
        mosaicImages: blog.mosaicImages || [],
        stats: blog.stats || initialFormData.stats,
        buttonLinks: blog.buttonLinks || initialFormData.buttonLinks,
      });
    } else {
      setEditingBlog(null);
      setFormData(initialFormData);
    }
    setOpenBlogDialog(true);
  };

  const handleCloseBlogDialog = () => {
    setOpenBlogDialog(false);
    setEditingBlog(null);
  };

  const handleOpenImageDialog = (index?: number) => {
    if (index !== undefined) {
      setEditingImageIndex(index);
      const image = formData.mosaicImages[index];
      setImageFormData({
        url: image.url,
        alt: image.alt,
        cols: image.cols,
        rows: image.rows,
        file: null,
      });
    } else {
      setEditingImageIndex(null);
      setImageFormData({
        url: '',
        alt: '',
        cols: 1,
        rows: 1,
        file: null,
      });
    }
    setOpenImageDialog(true);
  };

  const handleCloseImageDialog = () => {
    setOpenImageDialog(false);
    setEditingImageIndex(null);
  };

  const handleImageFormSubmit = () => {
    const newImages = [...formData.mosaicImages];
    
    if (editingImageIndex !== null) {
      // Update existing image
      newImages[editingImageIndex] = {
        ...newImages[editingImageIndex],
        ...imageFormData,
        id: newImages[editingImageIndex].id,
      };
    } else {
      // Add new image
      newImages.push({
        ...imageFormData,
        id: Date.now(),
      });
    }
    
    setFormData({ ...formData, mosaicImages: newImages });
    handleCloseImageDialog();
  };

  const handleDeleteImage = (index: number) => {
    const newImages = formData.mosaicImages.filter((_, i) => i !== index);
    setFormData({ ...formData, mosaicImages: newImages });
  };

  const handleFormChange = (field: keyof BlogFormData, value: any) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleNestedFormChange = (parent: 'stats' | 'buttonLinks', field: string, value: string) => {
    setFormData({
      ...formData,
      [parent]: {
        ...formData[parent],
        [field]: value,
      },
    });
  };

  const handleTagsChange = (event: SelectChangeEvent<string[]>) => {
    const value = event.target.value;
    setFormData({
      ...formData,
      tags: typeof value === 'string' ? value.split(',') : value,
    });
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>, field: 'featuredImage' | 'mosaicImage') => {
    const file = event.target.files?.[0];
    if (file) {
      if (field === 'featuredImage') {
        setFormData({ ...formData, featuredImage: file });
      } else {
        setImageFormData({
          ...imageFormData,
          file,
          url: URL.createObjectURL(file),
        });
      }
    }
  };

  const handleSubmit = async () => {
    try {
      const form = new FormData();
      
      // Append basic fields
      Object.entries(formData).forEach(([key, value]) => {
        if (key === 'stats' || key === 'buttonLinks' || key === 'mosaicImages') {
          form.append(key, JSON.stringify(value));
        } else if (key === 'tags' && Array.isArray(value)) {
          form.append(key, JSON.stringify(value));
        } else if (key === 'featuredImage' && value instanceof File) {
          form.append(key, value);
        } else if (value !== null && value !== undefined) {
          form.append(key, String(value));
        }
      });

      if (editingBlog) {
        await blogAPI.updateBlog(editingBlog._id!, form);
      } else {
        await blogAPI.createBlog(form);
      }

      fetchBlogs();
      handleCloseBlogDialog();
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to save blog');
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this blog?')) {
      try {
        await blogAPI.deleteBlog(id);
        fetchBlogs();
        setError(null);
      } catch (err: any) {
        setError(err.message || 'Failed to delete blog');
      }
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      {error && (
        <Alert severity="error" onClose={() => setError(null)} sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {/* Main Content */}
      <Box display="flex" flexDirection={{ xs: 'column', lg: 'row' }} gap={4}>
        {/* Left Side - Mosaic Grid */}
        <Box flex={{ lg: 7 }}>
          <Paper sx={{ p: 3, mb: 3 }}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
              <Typography variant="h6">
                Mosaic Images ({formData.mosaicImages.length} uploaded)
              </Typography>
              <Button
                variant="outlined"
                startIcon={<Add />}
                onClick={() => handleOpenImageDialog()}
                disabled={formData.mosaicImages.length >= 6}
              >
                Add Image
              </Button>
            </Box>
            
            {formData.mosaicImages.length === 0 ? (
              <Box
                sx={{
                  height: '300px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '2px dashed',
                  borderColor: 'grey.300',
                  borderRadius: 2,
                  bgcolor: 'grey.50',
                }}
              >
                <ImageIcon sx={{ fontSize: 48, color: 'grey.400', mb: 2 }} />
                <Typography color="text.secondary" gutterBottom>
                  No mosaic images added
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Add up to 6 images for the mosaic layout
                </Typography>
                <Button
                  variant="contained"
                  onClick={() => handleOpenImageDialog()}
                >
                  Add First Image
                </Button>
              </Box>
            ) : (
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(4, 1fr)',
                  gridAutoRows: '120px',
                  gap: 2,
                  minHeight: '500px',
                }}
              >
                {formData.mosaicImages.map((image, index) => (
                  <MosaicImageCard
                    key={image.id}
                    image={image}
                    onEdit={() => handleOpenImageDialog(index)}
                    onDelete={() => handleDeleteImage(index)}
                  />
                ))}
              </Box>
            )}
            
            <Typography variant="caption" color="text.secondary" sx={{ mt: 2, display: 'block' }}>
              Tip: Use a mix of portrait and landscape images. Recommended sizes: 2x2 for featured images, 1x2 for side images.
            </Typography>
          </Paper>
        </Box>

        {/* Right Side - Featured Blog Preview */}
        <Box flex={{ lg: 5 }}>
          <Paper sx={{ p: 3, position: 'sticky', top: 20 }}>
            <Box display="flex" justifyContent="space-between" alignItems="start" mb={3}>
              <Box>
                <Typography variant="h6" gutterBottom>
                  Featured Blog Preview
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {featuredBlog ? 'Currently featured on homepage' : 'No blog featured yet'}
                </Typography>
              </Box>
              {featuredBlog && (
                <IconButton onClick={() => handleOpenBlogDialog(featuredBlog)}>
                  <Edit />
                </IconButton>
              )}
            </Box>

            {featuredBlog ? (
              <>
                {featuredBlog.featuredImage?.url && (
                  <Box sx={{ mb: 3, borderRadius: 2, overflow: 'hidden' }}>
                    <img
                      src={featuredBlog.featuredImage.url}
                      alt={featuredBlog.title}
                      style={{
                        width: '100%',
                        height: '200px',
                        objectFit: 'cover',
                      }}
                    />
                  </Box>
                )}
                
                <Typography variant="h5" gutterBottom color="primary">
                  {featuredBlog.title}
                </Typography>
                <Typography variant="body1" paragraph>
                  {featuredBlog.description}
                </Typography>

                {/* Stats */}
                {featuredBlog.stats && (
                  <Box display="grid" gridTemplateColumns="1fr 1fr" gap={2} my={3} p={2} bgcolor="grey.50" borderRadius={1}>
                    {featuredBlog.stats.medicalAid && (
                      <Box textAlign="center">
                        <Typography variant="h6" color="primary">
                          {featuredBlog.stats.medicalAid}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Medical Aid
                        </Typography>
                      </Box>
                    )}
                    {featuredBlog.stats.familiesHelped && (
                      <Box textAlign="center">
                        <Typography variant="h6" color="success.main">
                          {featuredBlog.stats.familiesHelped}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Families Helped
                        </Typography>
                      </Box>
                    )}
                  </Box>
                )}

                {/* Action Buttons */}
                {featuredBlog.buttonLinks && (
                  <Stack spacing={2} mt={3}>
                    {featuredBlog.buttonLinks.learnMore && (
                      <Button variant="contained" color="primary" fullWidth>
                        Learn More
                      </Button>
                    )}
                    {featuredBlog.buttonLinks.donateNow && (
                      <Button variant="contained" color="secondary" fullWidth>
                        Donate Now
                      </Button>
                    )}
                    {featuredBlog.buttonLinks.contactUs && (
                      <Button variant="outlined" fullWidth>
                        Contact Us
                      </Button>
                    )}
                  </Stack>
                )}

                {/* Blog Info */}
                <Box mt={3} pt={3} borderTop={1} borderColor="divider">
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Category: <Chip label={featuredBlog.category} size="small" sx={{ ml: 1 }} />
                  </Typography>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Tags: {featuredBlog.tags?.map(tag => (
                      <Chip key={tag} label={tag} size="small" sx={{ ml: 1, mb: 1 }} />
                    ))}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Status: {featuredBlog.isPublished ? 'Published' : 'Draft'}
                  </Typography>
                </Box>
              </>
            ) : (
              <Box textAlign="center" py={4}>
                <ImageIcon sx={{ fontSize: 48, color: 'grey.400', mb: 2 }} />
                <Typography color="text.secondary" gutterBottom>
                  No featured blog selected
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Mark a blog as featured to display it here
                </Typography>
                <Button variant="outlined" onClick={() => handleOpenBlogDialog()}>
                  Create Featured Blog
                </Button>
              </Box>
            )}
          </Paper>
        </Box>
      </Box>

      {/* Blog List */}
      <Paper sx={{ p: 3, mt: 4 }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h6">All Blogs ({blogs.length})</Typography>
          <Button variant="contained" startIcon={<Add />} onClick={() => handleOpenBlogDialog()}>
            Create New Blog
          </Button>
        </Box>

        <Grid container spacing={3}>
          {blogs.map((blog) => (
            <Grid item xs={12} md={6} lg={4} key={blog._id}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <Box sx={{ position: 'relative', height: 200 }}>
                  {blog.featuredImage?.url ? (
                    <img
                      src={blog.featuredImage.url}
                      alt={blog.title}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                      }}
                    />
                  ) : (
                    <Box
                      sx={{
                        width: '100%',
                        height: '100%',
                        bgcolor: 'grey.200',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <ImageIcon sx={{ fontSize: 48, color: 'grey.400' }} />
                    </Box>
                  )}
                  {blog.isFeatured && (
                    <Chip
                      label="Featured"
                      size="small"
                      sx={{
                        position: 'absolute',
                        top: 8,
                        left: 8,
                        bgcolor: 'primary.main',
                        color: 'white',
                      }}
                    />
                  )}
                  <Chip
                    label={blog.category}
                    size="small"
                    sx={{
                      position: 'absolute',
                      top: 8,
                      right: 8,
                      bgcolor: 'white',
                    }}
                  />
                </Box>
                <CardContent sx={{ flexGrow: 1 }}>
                  <Typography variant="h6" gutterBottom noWrap>
                    {blog.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{
                    display: '-webkit-box',
                    WebkitLineClamp: 3,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}>
                    {blog.description}
                  </Typography>
                  <Box display="flex" flexWrap="wrap" gap={0.5} mt={2}>
                    {blog.tags?.slice(0, 3).map(tag => (
                      <Chip key={tag} label={tag} size="small" />
                    ))}
                    {blog.tags && blog.tags.length > 3 && (
                      <Chip label={`+${blog.tags.length - 3}`} size="small" />
                    )}
                  </Box>
                </CardContent>
                <Box sx={{ p: 2, pt: 0, mt: 'auto' }}>
                  <Box display="flex" justifyContent="space-between" alignItems="center">
                    <Box display="flex" alignItems="center" gap={1}>
                      <Chip
                        label={blog.isPublished ? 'Published' : 'Draft'}
                        size="small"
                        color={blog.isPublished ? 'success' : 'default'}
                        variant="outlined"
                      />
                      {blog.isFeatured && (
                        <Chip
                          label="Featured"
                          size="small"
                          color="primary"
                          variant="outlined"
                        />
                      )}
                    </Box>
                    <Box>
                      <IconButton size="small" onClick={() => handleOpenBlogDialog(blog)}>
                        <Edit fontSize="small" />
                      </IconButton>
                      <IconButton size="small" onClick={() => handleDelete(blog._id!)}>
                        <Delete fontSize="small" />
                      </IconButton>
                    </Box>
                  </Box>
                </Box>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Paper>

      {/* Create/Edit Blog Dialog */}
      <Dialog open={openBlogDialog} onClose={handleCloseBlogDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          {editingBlog ? 'Edit Blog' : 'Create New Blog'}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={3} sx={{ mt: 2 }}>
            <TextField
              label="Title"
              value={formData.title}
              onChange={(e) => handleFormChange('title', e.target.value)}
              fullWidth
              required
            />
            
            <TextField
              label="Description"
              value={formData.description}
              onChange={(e) => handleFormChange('description', e.target.value)}
              fullWidth
              multiline
              rows={3}
              required
            />
            
            <TextField
              label="Content"
              value={formData.content}
              onChange={(e) => handleFormChange('content', e.target.value)}
              fullWidth
              multiline
              rows={6}
              required
            />
            
            <Box display="flex" gap={2}>
              <FormControl fullWidth>
                <InputLabel>Category</InputLabel>
                <Select
                  value={formData.category}
                  label="Category"
                  onChange={(e) => handleFormChange('category', e.target.value)}
                >
                  {['impact', 'partnership', 'volunteer', 'success-story', 'news', 'featured'].map((cat) => (
                    <MenuItem key={cat} value={cat}>
                      {cat.charAt(0).toUpperCase() + cat.slice(1).replace('-', ' ')}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              
              <FormControl fullWidth>
                <InputLabel>Tags</InputLabel>
                <Select
                  multiple
                  value={formData.tags}
                  label="Tags"
                  onChange={handleTagsChange}
                  renderValue={(selected) => (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {selected.map((value) => (
                        <Chip key={value} label={value} size="small" />
                      ))}
                    </Box>
                  )}
                >
                  {['impact', 'partnership', 'volunteer', 'success', 'news', 'featured', 'corporate', 'community'].map((tag) => (
                    <MenuItem key={tag} value={tag}>
                      {tag}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>
            
            <Box>
              <Typography variant="subtitle2" gutterBottom>
                Featured Image
              </Typography>
              <Button
                variant="outlined"
                component="label"
                startIcon={<ImageIcon />}
                fullWidth
              >
                Upload Featured Image
                <input
                  type="file"
                  hidden
                  accept="image/*"
                  onChange={(e) => handleFileChange(e, 'featuredImage')}
                />
              </Button>
              {formData.featuredImage && (
                <Typography variant="caption" sx={{ mt: 1, display: 'block' }}>
                  Selected: {formData.featuredImage.name}
                </Typography>
              )}
            </Box>
            
            <Box display="flex" gap={3}>
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.isFeatured}
                    onChange={(e) => handleFormChange('isFeatured', e.target.checked)}
                  />
                }
                label="Featured"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.isPublished}
                    onChange={(e) => handleFormChange('isPublished', e.target.checked)}
                  />
                }
                label="Published"
              />
            </Box>
            
            <Typography variant="subtitle1" fontWeight="bold">
              Statistics
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <TextField
                  label="Medical Aid"
                  value={formData.stats.medicalAid}
                  onChange={(e) => handleNestedFormChange('stats', 'medicalAid', e.target.value)}
                  fullWidth
                  placeholder="e.g., ₹50L+"
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  label="Families Helped"
                  value={formData.stats.familiesHelped}
                  onChange={(e) => handleNestedFormChange('stats', 'familiesHelped', e.target.value)}
                  fullWidth
                  placeholder="e.g., 15K+"
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  label="Healthcare Centers"
                  value={formData.stats.healthcareCenters}
                  onChange={(e) => handleNestedFormChange('stats', 'healthcareCenters', e.target.value)}
                  fullWidth
                  placeholder="e.g., 3"
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  label="Meals Served"
                  value={formData.stats.mealsServed}
                  onChange={(e) => handleNestedFormChange('stats', 'mealsServed', e.target.value)}
                  fullWidth
                  placeholder="e.g., 6M"
                />
              </Grid>
            </Grid>
            
            <Typography variant="subtitle1" fontWeight="bold">
              Button Links
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  label="Learn More Link"
                  value={formData.buttonLinks.learnMore}
                  onChange={(e) => handleNestedFormChange('buttonLinks', 'learnMore', e.target.value)}
                  fullWidth
                  placeholder="/corporate"
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  label="Donate Now Link"
                  value={formData.buttonLinks.donateNow}
                  onChange={(e) => handleNestedFormChange('buttonLinks', 'donateNow', e.target.value)}
                  fullWidth
                  placeholder="/donate"
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  label="Contact Us Link"
                  value={formData.buttonLinks.contactUs}
                  onChange={(e) => handleNestedFormChange('buttonLinks', 'contactUs', e.target.value)}
                  fullWidth
                  placeholder="/contact"
                />
              </Grid>
            </Grid>
            
            <Box>
              <Typography variant="subtitle2" gutterBottom>
                Mosaic Images: {formData.mosaicImages.length}/6
              </Typography>
              <Button
                variant="outlined"
                startIcon={<Add />}
                onClick={() => handleOpenImageDialog()}
                disabled={formData.mosaicImages.length >= 6}
              >
                Add Mosaic Image
              </Button>
              <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                Add up to 6 images for the mosaic layout
              </Typography>
            </Box>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseBlogDialog}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained">
            {editingBlog ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Add/Edit Image Dialog */}
      <Dialog open={openImageDialog} onClose={handleCloseImageDialog}>
        <DialogTitle>
          {editingImageIndex !== null ? 'Edit Image' : 'Add Mosaic Image'}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={3} sx={{ mt: 2, minWidth: '400px' }}>
            <Box>
              <Typography variant="subtitle2" gutterBottom>
                Upload Image
              </Typography>
              <Button
                variant="outlined"
                component="label"
                startIcon={<ImageIcon />}
                fullWidth
              >
                Select Image File
                <input
                  type="file"
                  hidden
                  accept="image/*"
                  onChange={(e) => handleFileChange(e, 'mosaicImage')}
                />
              </Button>
              {imageFormData.url && (
                <Box sx={{ mt: 2, textAlign: 'center' }}>
                  <img
                    src={imageFormData.url}
                    alt="Preview"
                    style={{
                      maxWidth: '100%',
                      maxHeight: '200px',
                      borderRadius: '8px',
                    }}
                  />
                </Box>
              )}
            </Box>
            
            <TextField
              label="Image Alt Text"
              value={imageFormData.alt}
              onChange={(e) => setImageFormData({ ...imageFormData, alt: e.target.value })}
              fullWidth
              required
              placeholder="Describe the image for accessibility"
            />
            
            <Box display="flex" gap={2}>
              <FormControl fullWidth>
                <InputLabel>Columns</InputLabel>
                <Select
                  value={imageFormData.cols}
                  label="Columns"
                  onChange={(e) => setImageFormData({ ...imageFormData, cols: Number(e.target.value) })}
                >
                  {[1, 2].map((num) => (
                    <MenuItem key={num} value={num}>
                      {num} column{num > 1 ? 's' : ''}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              
              <FormControl fullWidth>
                <InputLabel>Rows</InputLabel>
                <Select
                  value={imageFormData.rows}
                  label="Rows"
                  onChange={(e) => setImageFormData({ ...imageFormData, rows: Number(e.target.value) })}
                >
                  {[1, 2].map((num) => (
                    <MenuItem key={num} value={num}>
                      {num} row{num > 1 ? 's' : ''}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>
            
            <Typography variant="caption" color="text.secondary">
              Tip: Use 2x2 for featured images, 1x2 for side images in the mosaic layout.
            </Typography>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseImageDialog}>Cancel</Button>
          <Button onClick={handleImageFormSubmit} variant="contained">
            {editingImageIndex !== null ? 'Update' : 'Add'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

// Main Admin Page (keep this part the same, just removing the stats cards hardcoded values)
const BlogsPage: React.FC = () => {
  const [totalStats, setTotalStats] = useState({
    totalBlogs: 0,
    totalViews: 0,
    categories: 0,
    tags: 0,
  });

  useEffect(() => {
    // Fetch actual stats
    const fetchStats = async () => {
      try {
        const response = await blogAPI.getAllBlogs({ limit: 1000, published: false });
        if (response.data.success) {
          const blogs = response.data.data;
          const categories = new Set(blogs.map((blog: Blog) => blog.category));
          const allTags = blogs.flatMap((blog: Blog) => blog.tags || []);
          const uniqueTags = new Set(allTags);
          
          setTotalStats({
            totalBlogs: blogs.length,
            totalViews: blogs.reduce((sum: number, blog: Blog) => sum + (blog.views || 0), 0),
            categories: categories.size,
            tags: uniqueTags.size,
          });
        }
      } catch (error) {
        console.error('Failed to fetch stats:', error);
      }
    };
    
    fetchStats();
  }, []);

  const statCards = [
    {
      label: 'Total Blogs',
      value: totalStats.totalBlogs.toString(),
      icon: <Article />,
      bg: 'primary.light',
      color: 'primary.main',
    },
    {
      label: 'Total Views',
      value: totalStats.totalViews.toLocaleString(),
      icon: <TrendingUp />,
      bg: 'success.light',
      color: 'success.main',
    },
    {
      label: 'Categories',
      value: totalStats.categories.toString(),
      icon: <CategoryIcon />,
      bg: 'warning.light',
      color: 'warning.main',
    },
    {
      label: 'Tags',
      value: totalStats.tags.toString(),
      icon: <TagIcon />,
      bg: 'info.light',
      color: 'info.main',
    },
  ];

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: '#F8FAFC',
        px: { xs: 2, sm: 3, md: 4 },
        py: { xs: 2, sm: 3 },
      }}
    >
      <Container
        maxWidth="xl"
        disableGutters
        sx={{
          display: 'flex',
          flexDirection: 'column',
          gap: { xs: 3, md: 4 },
          flexGrow: 1,
        }}
      >
        {/* Header */}
        <Stack
          spacing={1}
          direction={{ xs: 'column', sm: 'row' }}
          alignItems={{ xs: 'flex-start', sm: 'center' }}
        >
          <Article sx={{ fontSize: 40, color: 'primary.main' }} />
          <Box>
            <Typography
              variant="h4"
              fontWeight={700}
              fontSize={{ xs: '1.6rem', sm: '2rem' }}
            >
              Blog Management
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Create, edit, and manage your blog posts with mosaic layout preview
            </Typography>
          </Box>
        </Stack>

        {/* Stats Cards */}
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: { xs: 2, sm: 3 },
          }}
        >
          {statCards.map((card) => (
            <Card
              key={card.label}
              sx={{
                flex: '1 1 220px',
                minWidth: 220,
                borderRadius: 3,
                boxShadow: '0 6px 20px rgba(0,0,0,0.06)',
                transition: '0.3s',
                '&:hover': {
                  transform: 'translateY(-4px)',
                },
              }}
            >
              <CardContent>
                <Stack direction="row" spacing={2} alignItems="center">
                  <Box
                    sx={{
                      p: 1.5,
                      borderRadius: 2,
                      bgcolor: card.bg,
                      color: card.color,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {card.icon}
                  </Box>
                  <Box>
                    <Typography
                      fontWeight={700}
                      fontSize={{ xs: '1.5rem', sm: '1.8rem' }}
                      color={card.color}
                    >
                      {card.value}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {card.label}
                    </Typography>
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          ))}
        </Box>

        {/* Blog Manager with Mosaic Preview */}
        <Paper
          elevation={0}
          sx={{
            flexGrow: 1,
            p: { xs: 2, sm: 3 },
            borderRadius: 3,
            border: '1px solid',
            borderColor: 'divider',
            bgcolor: 'background.paper',
          }}
        >
          <BlogManager />
        </Paper>
      </Container>
    </Box>
  );
};

export default BlogsPage;