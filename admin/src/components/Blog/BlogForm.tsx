import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Grid,
  IconButton,
  Alert,
  CircularProgress,
  FormControlLabel,
  Switch,
  Paper,
  Divider,
  Stack,
} from '@mui/material';
import {
  Add,
  Delete,
  CloudUpload,
  Image as ImageIcon,
  Close,
  Visibility,
} from '@mui/icons-material';
import { blogAPI } from '../../lib/api/blogAPI'
import type { Blog, BlogFormData, ACCENT_COLORS, CATEGORIES, DEFAULT_STATS, DEFAULT_BUTTON_LINKS } from '../../types/BlogTypes';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-hot-toast';

const BlogForm: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEditMode = Boolean(id);

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEditMode);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState<BlogFormData>({
    title: '',
    description: '',
    content: '',
    category: 'featured',
    tags: '',
    isFeatured: false,
    isPublished: false,
    stats: { ...DEFAULT_STATS },
    buttonLinks: { ...DEFAULT_BUTTON_LINKS },
    mosaicImages: [],
  });

  const [featuredImage, setFeaturedImage] = useState<File | null>(null);
  const [featuredImagePreview, setFeaturedImagePreview] = useState<string>('');
  const [mosaicImagePreviews, setMosaicImagePreviews] = useState<Array<{
    preview: string;
    alt: string;
    cols: number;
    rows: number;
    accent: string;
  }>>([]);

  // Fetch blog data if in edit mode
  useEffect(() => {
    if (isEditMode) {
      fetchBlogData();
    }
  }, [id]);

  const fetchBlogData = async () => {
    try {
      setFetching(true);
      // You'll need to fetch by ID or slug
      const response = await blogAPI.getAllBlogs({ published: '' });
      const blog = response.data.find(b => b._id === id);
      
      if (blog) {
        setFormData({
          title: blog.title,
          description: blog.description,
          content: blog.content,
          category: blog.category,
          tags: blog.tags.join(', '),
          isFeatured: blog.isFeatured,
          isPublished: blog.isPublished,
          stats: blog.stats,
          buttonLinks: blog.buttonLinks,
          mosaicImages: [],
        });
        
        if (blog.featuredImage?.url) {
          setFeaturedImagePreview(blog.featuredImage.url);
        }
        
        // Set mosaic image previews from existing images
        const previews = blog.mosaicImages.map(img => ({
          preview: img.url,
          alt: img.alt,
          cols: img.cols,
          rows: img.rows,
          accent: img.accent,
        }));
        setMosaicImagePreviews(previews);
      }
    } catch (err: any) {
      toast.error('Failed to fetch blog data');
    } finally {
      setFetching(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSwitchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: checked,
    }));
  };

  const handleStatsChange = (key: keyof typeof DEFAULT_STATS, value: string) => {
    setFormData(prev => ({
      ...prev,
      stats: {
        ...prev.stats,
        [key]: value,
      },
    }));
  };

  const handleButtonLinksChange = (key: keyof typeof DEFAULT_BUTTON_LINKS, value: string) => {
    setFormData(prev => ({
      ...prev,
      buttonLinks: {
        ...prev.buttonLinks,
        [key]: value,
      },
    }));
  };

  const handleFeaturedImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        toast.error('Please select an image file');
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Image size should be less than 5MB');
        return;
      }
      
      setFeaturedImage(file);
      const preview = URL.createObjectURL(file);
      setFeaturedImagePreview(preview);
    }
  };

  const handleMosaicImagesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    
    if (mosaicImagePreviews.length + files.length > 6) {
      toast.error('Maximum 6 images allowed for mosaic');
      return;
    }

    const newPreviews = files.map(file => {
      const preview = URL.createObjectURL(file);
      return {
        preview,
        alt: `Blog Image ${mosaicImagePreviews.length + 1}`,
        cols: 1,
        rows: 1,
        accent: ACCENT_COLORS[(mosaicImagePreviews.length) % ACCENT_COLORS.length],
        file,
      };
    });

    setMosaicImagePreviews(prev => [...prev, ...newPreviews.map(p => ({ ...p, file: undefined }))]);
    
    // Add files to form data
    newPreviews.forEach((previewObj, index) => {
      const file = files[index];
      if (file) {
        setFormData(prev => ({
          ...prev,
          mosaicImages: [
            ...prev.mosaicImages,
            {
              file,
              alt: previewObj.alt,
              cols: previewObj.cols,
              rows: previewObj.rows,
              accent: previewObj.accent,
            },
          ],
        }));
      }
    });
  };

  const removeMosaicImage = (index: number) => {
    setMosaicImagePreviews(prev => prev.filter((_, i) => i !== index));
    setFormData(prev => ({
      ...prev,
      mosaicImages: prev.mosaicImages.filter((_, i) => i !== index),
    }));
  };

  const updateMosaicImage = (index: number, field: string, value: any) => {
    const updatedPreviews = [...mosaicImagePreviews];
    updatedPreviews[index] = {
      ...updatedPreviews[index],
      [field]: value,
    };
    setMosaicImagePreviews(updatedPreviews);

    // Update form data
    const updatedImages = [...formData.mosaicImages];
    if (updatedImages[index]) {
      updatedImages[index] = {
        ...updatedImages[index],
        [field]: value,
      };
      setFormData(prev => ({
        ...prev,
        mosaicImages: updatedImages,
      }));
    }
  };

  const validateForm = (): boolean => {
    if (!formData.title.trim()) {
      toast.error('Title is required');
      return false;
    }
    if (!formData.description.trim()) {
      toast.error('Description is required');
      return false;
    }
    if (!formData.content.trim()) {
      toast.error('Content is required');
      return false;
    }
    if (mosaicImagePreviews.length === 0) {
      toast.error('At least one mosaic image is required');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    try {
      setLoading(true);
      setError(null);

      const data = new FormData();
      
      // Add text fields
      data.append('title', formData.title);
      data.append('description', formData.description);
      data.append('content', formData.content);
      data.append('category', formData.category);
      data.append('tags', formData.tags);
      data.append('isFeatured', formData.isFeatured.toString());
      data.append('isPublished', formData.isPublished.toString());
      data.append('stats', JSON.stringify(formData.stats));
      data.append('buttonLinks', JSON.stringify(formData.buttonLinks));

      // Add featured image
      if (featuredImage) {
        data.append('featuredImage', featuredImage);
      }

      // Add mosaic images and their metadata
      formData.mosaicImages.forEach((image, index) => {
        data.append('mosaicImages', image.file);
      });

      // Add mosaic images metadata
      const mosaicImagesData = mosaicImagePreviews.map(preview => ({
        alt: preview.alt,
        cols: preview.cols,
        rows: preview.rows,
        accent: preview.accent,
      }));
      data.append('mosaicImagesData', JSON.stringify(mosaicImagesData));

      let response;
      if (isEditMode && id) {
        response = await blogAPI.updateBlog(id, data);
      } else {
        response = await blogAPI.createBlog(data);
      }

      if (response.success) {
        toast.success(`Blog ${isEditMode ? 'updated' : 'created'} successfully`);
        navigate('/blogs');
      } else {
        setError(response.message || `Failed to ${isEditMode ? 'update' : 'create'} blog`);
        toast.error(response.message || `Failed to ${isEditMode ? 'update' : 'create'} blog`);
      }
    } catch (err: any) {
      setError(err.message || `Failed to ${isEditMode ? 'update' : 'create'} blog`);
      toast.error(`Failed to ${isEditMode ? 'update' : 'create'} blog`);
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
        <Box>
          <Typography variant="h4" fontWeight="bold" gutterBottom>
            {isEditMode ? 'Edit Blog' : 'Create New Blog'}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {isEditMode ? 'Update blog details and images' : 'Add a new impact story or partnership'}
          </Typography>
        </Box>
        <Button
          variant="outlined"
          onClick={() => navigate('/blogs')}
        >
          Back to List
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <form onSubmit={handleSubmit}>
        <Grid container spacing={3}>
          {/* Left Column: Basic Info */}
          <Grid item xs={12} lg={8}>
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Basic Information
                </Typography>
                
                <TextField
                  fullWidth
                  label="Blog Title"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  required
                  margin="normal"
                  helperText="This will be displayed as the main heading"
                />

                <TextField
                  fullWidth
                  label="Description"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  required
                  margin="normal"
                  multiline
                  rows={2}
                  helperText="Short description that appears under the title"
                />

                <TextField
                  fullWidth
                  label="Content"
                  name="content"
                  value={formData.content}
                  onChange={handleInputChange}
                  required
                  margin="normal"
                  multiline
                  rows={6}
                  helperText="Main content of the blog post"
                />

                <Grid container spacing={2} sx={{ mt: 1 }}>
                  <Grid item xs={12} md={6}>
                    <FormControl fullWidth margin="normal">
                      <InputLabel>Category</InputLabel>
                      <Select
                        name="category"
                        value={formData.category}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                        label="Category"
                      >
                        {CATEGORIES.map((cat) => (
                          <MenuItem key={cat} value={cat}>
                            {cat.charAt(0).toUpperCase() + cat.slice(1)}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label="Tags (comma separated)"
                      name="tags"
                      value={formData.tags}
                      onChange={handleInputChange}
                      margin="normal"
                      helperText="e.g., partnership, impact, medical, covid"
                    />
                  </Grid>
                </Grid>

                <Box sx={{ mt: 3, display: 'flex', gap: 3 }}>
                  <FormControlLabel
                    control={
                      <Switch
                        name="isFeatured"
                        checked={formData.isFeatured}
                        onChange={handleSwitchChange}
                      />
                    }
                    label="Featured Blog"
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        name="isPublished"
                        checked={formData.isPublished}
                        onChange={handleSwitchChange}
                      />
                    }
                    label="Publish Immediately"
                  />
                </Box>
              </CardContent>
            </Card>

            {/* Stats Card */}
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Impact Stats
                </Typography>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  These stats will be displayed in the sidebar
                </Typography>
                
                <Grid container spacing={2}>
                  <Grid item xs={6} md={3}>
                    <TextField
                      fullWidth
                      label="Medical Aid"
                      value={formData.stats.medicalAid}
                      onChange={(e) => handleStatsChange('medicalAid', e.target.value)}
                      margin="normal"
                      size="small"
                    />
                  </Grid>
                  <Grid item xs={6} md={3}>
                    <TextField
                      fullWidth
                      label="Families Helped"
                      value={formData.stats.familiesHelped}
                      onChange={(e) => handleStatsChange('familiesHelped', e.target.value)}
                      margin="normal"
                      size="small"
                    />
                  </Grid>
                  <Grid item xs={6} md={3}>
                    <TextField
                      fullWidth
                      label="Healthcare Centers"
                      value={formData.stats.healthcareCenters}
                      onChange={(e) => handleStatsChange('healthcareCenters', e.target.value)}
                      margin="normal"
                      size="small"
                    />
                  </Grid>
                  <Grid item xs={6} md={3}>
                    <TextField
                      fullWidth
                      label="Meals Served"
                      value={formData.stats.mealsServed}
                      onChange={(e) => handleStatsChange('mealsServed', e.target.value)}
                      margin="normal"
                      size="small"
                    />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>

            {/* Button Links Card */}
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Button Links
                </Typography>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  URLs for the action buttons
                </Typography>
                
                <Grid container spacing={2}>
                  <Grid item xs={12} md={4}>
                    <TextField
                      fullWidth
                      label="Learn More URL"
                      value={formData.buttonLinks.learnMore}
                      onChange={(e) => handleButtonLinksChange('learnMore', e.target.value)}
                      margin="normal"
                      size="small"
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <TextField
                      fullWidth
                      label="Donate Now URL"
                      value={formData.buttonLinks.donateNow}
                      onChange={(e) => handleButtonLinksChange('donateNow', e.target.value)}
                      margin="normal"
                      size="small"
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <TextField
                      fullWidth
                      label="Contact Us URL"
                      value={formData.buttonLinks.contactUs}
                      onChange={(e) => handleButtonLinksChange('contactUs', e.target.value)}
                      margin="normal"
                      size="small"
                    />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          {/* Right Column: Images */}
          <Grid item xs={12} lg={4}>
            {/* Featured Image Card */}
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Featured Image
                </Typography>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Main image for the blog (optional)
                </Typography>

                <Box
                  sx={{
                    border: '2px dashed',
                    borderColor: 'grey.300',
                    borderRadius: 1,
                    p: 3,
                    textAlign: 'center',
                    cursor: 'pointer',
                    '&:hover': {
                      borderColor: 'primary.main',
                    },
                  }}
                  onClick={() => document.getElementById('featured-image-input')?.click()}
                >
                  <input
                    id="featured-image-input"
                    type="file"
                    accept="image/*"
                    onChange={handleFeaturedImageChange}
                    style={{ display: 'none' }}
                  />
                  
                  {featuredImagePreview ? (
                    <Box>
                      <img
                        src={featuredImagePreview}
                        alt="Featured preview"
                        style={{
                          width: '100%',
                          height: '200px',
                          objectFit: 'cover',
                          borderRadius: '8px',
                          marginBottom: '16px',
                        }}
                      />
                      <Button
                        variant="outlined"
                        color="error"
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation();
                          setFeaturedImage(null);
                          setFeaturedImagePreview('');
                        }}
                      >
                        Remove Image
                      </Button>
                    </Box>
                  ) : (
                    <Box>
                      <CloudUpload sx={{ fontSize: 48, color: 'grey.400', mb: 2 }} />
                      <Typography variant="body2" color="text.secondary">
                        Click to upload featured image
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Recommended: 1200x630 pixels
                      </Typography>
                    </Box>
                  )}
                </Box>
              </CardContent>
            </Card>

            {/* Mosaic Images Card */}
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                  <Box>
                    <Typography variant="h6" gutterBottom>
                      Mosaic Images
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {mosaicImagePreviews.length}/6 images uploaded
                    </Typography>
                  </Box>
                  <Button
                    component="label"
                    variant="outlined"
                    startIcon={<Add />}
                    disabled={mosaicImagePreviews.length >= 6}
                  >
                    Add Images
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleMosaicImagesChange}
                      style={{ display: 'none' }}
                    />
                  </Button>
                </Box>

                <Typography variant="body2" color="text.secondary" gutterBottom>
                  These images will appear in the mosaic grid (max 6)
                </Typography>

                {mosaicImagePreviews.length === 0 ? (
                  <Paper
                    sx={{
                      border: '2px dashed',
                      borderColor: 'grey.300',
                      borderRadius: 1,
                      p: 4,
                      textAlign: 'center',
                    }}
                  >
                    <ImageIcon sx={{ fontSize: 48, color: 'grey.400', mb: 2 }} />
                    <Typography variant="body2" color="text.secondary">
                      No images added yet
                    </Typography>
                  </Paper>
                ) : (
                  <Stack spacing={2}>
                    {mosaicImagePreviews.map((preview, index) => (
                      <Paper
                        key={index}
                        sx={{
                          p: 2,
                          border: '1px solid',
                          borderColor: 'grey.200',
                          borderRadius: 1,
                        }}
                      >
                        <Box display="flex" gap={2} alignItems="flex-start">
                          {/* Image Preview */}
                          <img
                            src={preview.preview}
                            alt={`Preview ${index + 1}`}
                            style={{
                              width: '80px',
                              height: '80px',
                              objectFit: 'cover',
                              borderRadius: '4px',
                            }}
                          />

                          {/* Image Controls */}
                          <Box flex={1}>
                            <TextField
                              fullWidth
                              size="small"
                              label="Alt Text"
                              value={preview.alt}
                              onChange={(e) => updateMosaicImage(index, 'alt', e.target.value)}
                              margin="dense"
                            />
                            
                            <Box display="flex" gap={1} mt={1}>
                              <FormControl size="small" sx={{ minWidth: 80 }}>
                                <InputLabel>Cols</InputLabel>
                                <Select
                                  value={preview.cols}
                                  label="Cols"
                                  onChange={(e) => updateMosaicImage(index, 'cols', e.target.value)}
                                >
                                  <MenuItem value={1}>1</MenuItem>
                                  <MenuItem value={2}>2</MenuItem>
                                </Select>
                              </FormControl>

                              <FormControl size="small" sx={{ minWidth: 80 }}>
                                <InputLabel>Rows</InputLabel>
                                <Select
                                  value={preview.rows}
                                  label="Rows"
                                  onChange={(e) => updateMosaicImage(index, 'rows', e.target.value)}
                                >
                                  <MenuItem value={1}>1</MenuItem>
                                  <MenuItem value={2}>2</MenuItem>
                                </Select>
                              </FormControl>

                              <FormControl size="small" sx={{ minWidth: 120 }}>
                                <InputLabel>Accent</InputLabel>
                                <Select
                                  value={preview.accent}
                                  label="Accent"
                                  onChange={(e) => updateMosaicImage(index, 'accent', e.target.value)}
                                >
                                  {ACCENT_COLORS.map((accent, i) => (
                                    <MenuItem key={i} value={accent}>
                                      Color {i + 1}
                                    </MenuItem>
                                  ))}
                                </Select>
                              </FormControl>

                              <IconButton
                                size="small"
                                color="error"
                                onClick={() => removeMosaicImage(index)}
                                sx={{ ml: 'auto' }}
                              >
                                <Close />
                              </IconButton>
                            </Box>
                          </Box>
                        </Box>
                      </Paper>
                    ))}
                  </Stack>
                )}
              </CardContent>
            </Card>

            {/* Preview Card */}
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Quick Preview
                </Typography>
                
                <Box sx={{ p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
                  <Typography variant="subtitle2" gutterBottom>
                    Title: {formData.title || 'Untitled'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    {formData.description || 'No description'}
                  </Typography>
                  
                  <Divider sx={{ my: 2 }} />
                  
                  <Typography variant="body2" gutterBottom>
                    <strong>Stats:</strong>
                  </Typography>
                  <Grid container spacing={1}>
                    {Object.entries(formData.stats).map(([key, value]) => (
                      <Grid item xs={6} key={key}>
                        <Chip
                          label={`${value}`}
                          size="small"
                          variant="outlined"
                          sx={{ width: '100%' }}
                        />
                      </Grid>
                    ))}
                  </Grid>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Submit Button */}
        <Box sx={{ mt: 4, display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
          <Button
            variant="outlined"
            onClick={() => navigate('/blogs')}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={loading}
            startIcon={loading ? <CircularProgress size={20} /> : null}
            sx={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              '&:hover': {
                background: 'linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%)',
              },
              minWidth: 120,
            }}
          >
            {loading ? 'Saving...' : isEditMode ? 'Update Blog' : 'Create Blog'}
          </Button>
        </Box>
      </form>
    </Box>
  );
};

export default BlogForm;