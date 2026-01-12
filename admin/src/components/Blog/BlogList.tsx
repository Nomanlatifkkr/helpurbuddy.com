import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Pagination,
  Stack,
  Grid,
  Alert,
  CircularProgress,
  Tooltip,
} from '@mui/material';
import {
  Edit,
  Delete,
  Visibility,
  VisibilityOff,
  Star,
  StarBorder,
  Image as ImageIcon,
  CalendarToday,
  Person,
  Category as CategoryIcon,
} from '@mui/icons-material';
import { blogAPI } from "../../lib/api/blogAPI"
import type { Blog } from '../../types/BlogTypes';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';

const BlogList: React.FC = () => {
  const navigate = useNavigate();
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [blogToDelete, setBlogToDelete] = useState<string | null>(null);
  const [filters, setFilters] = useState({
    page: 1,
    limit: 10,
    category: '',
    featured: '',
    published: 'true',
    search: '',
  });
  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 1,
  });

  const fetchBlogs = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const params: any = {};
      if (filters.category) params.category = filters.category;
      if (filters.featured !== '') params.featured = filters.featured === 'true';
      if (filters.search) params.search = filters.search;
      params.page = filters.page;
      params.limit = filters.limit;
      params.published = filters.published;

      const response = await blogAPI.getAllBlogs(params);
      
      if (response.success) {
        setBlogs(response.data);
        setPagination({
          total: response.total,
          totalPages: response.totalPages,
        });
      } else {
        setError(response.message || 'Failed to fetch blogs');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to fetch blogs');
      toast.error('Failed to load blogs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlogs();
  }, [filters.page, filters.category, filters.featured, filters.published]);

  const handleDeleteClick = (id: string) => {
    setBlogToDelete(id);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!blogToDelete) return;

    try {
      const response = await blogAPI.deleteBlog(blogToDelete);
      
      if (response.success) {
        toast.success('Blog deleted successfully');
        fetchBlogs();
      } else {
        toast.error(response.message || 'Failed to delete blog');
      }
    } catch (err: any) {
      toast.error(err.message || 'Failed to delete blog');
    } finally {
      setDeleteDialogOpen(false);
      setBlogToDelete(null);
    }
  };

  const handleToggleFeatured = async (blog: Blog) => {
    try {
      const formData = new FormData();
      formData.append('isFeatured', (!blog.isFeatured).toString());
      
      const response = await blogAPI.updateBlog(blog._id, formData);
      
      if (response.success) {
        toast.success(`Blog ${blog.isFeatured ? 'removed from' : 'added to'} featured`);
        fetchBlogs();
      }
    } catch (err: any) {
      toast.error('Failed to update blog');
    }
  };

  const handleTogglePublished = async (blog: Blog) => {
    try {
      const formData = new FormData();
      formData.append('isPublished', (!blog.isPublished).toString());
      
      const response = await blogAPI.updateBlog(blog._id, formData);
      
      if (response.success) {
        toast.success(`Blog ${blog.isPublished ? 'unpublished' : 'published'}`);
        fetchBlogs();
      }
    } catch (err: any) {
      toast.error('Failed to update blog');
    }
  };

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      featured: 'warning',
      partnership: 'success',
      impact: 'info',
      'success-story': 'primary',
      volunteer: 'secondary',
      news: 'error',
    };
    return colors[category] || 'default';
  };

  if (loading && blogs.length === 0) {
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
            Blog Management
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage impact stories and featured partnerships
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => navigate('/blogs/create')}
          sx={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            '&:hover': {
              background: 'linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%)',
            },
          }}
        >
          Create New Blog
        </Button>
      </Box>

      {/* Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2}>
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                label="Search Blogs"
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                onKeyPress={(e) => e.key === 'Enter' && fetchBlogs()}
                size="small"
              />
            </Grid>
            <Grid item xs={6} md={2}>
              <FormControl fullWidth size="small">
                <InputLabel>Category</InputLabel>
                <Select
                  value={filters.category}
                  label="Category"
                  onChange={(e) => setFilters({ ...filters, category: e.target.value, page: 1 })}
                >
                  <MenuItem value="">All Categories</MenuItem>
                  <MenuItem value="featured">Featured</MenuItem>
                  <MenuItem value="partnership">Partnership</MenuItem>
                  <MenuItem value="impact">Impact</MenuItem>
                  <MenuItem value="success-story">Success Story</MenuItem>
                  <MenuItem value="volunteer">Volunteer</MenuItem>
                  <MenuItem value="news">News</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={6} md={2}>
              <FormControl fullWidth size="small">
                <InputLabel>Featured</InputLabel>
                <Select
                  value={filters.featured}
                  label="Featured"
                  onChange={(e) => setFilters({ ...filters, featured: e.target.value, page: 1 })}
                >
                  <MenuItem value="">All</MenuItem>
                  <MenuItem value="true">Featured Only</MenuItem>
                  <MenuItem value="false">Not Featured</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={6} md={2}>
              <FormControl fullWidth size="small">
                <InputLabel>Status</InputLabel>
                <Select
                  value={filters.published}
                  label="Status"
                  onChange={(e) => setFilters({ ...filters, published: e.target.value, page: 1 })}
                >
                  <MenuItem value="true">Published</MenuItem>
                  <MenuItem value="false">Draft</MenuItem>
                  <MenuItem value="">All</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={6} md={2}>
              <FormControl fullWidth size="small">
                <InputLabel>Per Page</InputLabel>
                <Select
                  value={filters.limit}
                  label="Per Page"
                  onChange={(e) => setFilters({ ...filters, limit: Number(e.target.value), page: 1 })}
                >
                  <MenuItem value={5}>5</MenuItem>
                  <MenuItem value={10}>10</MenuItem>
                  <MenuItem value={25}>25</MenuItem>
                  <MenuItem value={50}>50</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={1}>
              <Button
                fullWidth
                variant="outlined"
                onClick={fetchBlogs}
                size="small"
                sx={{ height: '40px' }}
              >
                Apply
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Error Alert */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Blog Grid */}
      {blogs.length === 0 ? (
        <Card>
          <CardContent>
            <Box textAlign="center" py={4}>
              <ImageIcon sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
              <Typography variant="h6" color="text.secondary" gutterBottom>
                No blogs found
              </Typography>
              <Typography variant="body2" color="text.secondary" mb={3}>
                {filters.search || filters.category || filters.featured !== ''
                  ? 'Try changing your filters'
                  : 'Create your first blog post'}
              </Typography>
              <Button
                variant="contained"
                onClick={() => navigate('/blogs/create')}
              >
                Create First Blog
              </Button>
            </Box>
          </CardContent>
        </Card>
      ) : (
        <>
          <Grid container spacing={3}>
            {blogs.map((blog) => (
              <Grid item xs={12} md={6} lg={4} key={blog._id}>
                <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                  {/* Featured Image */}
                  <Box
                    sx={{
                      height: 200,
                      backgroundImage: blog.featuredImage?.url 
                        ? `url(${blog.featuredImage.url})`
                        : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      position: 'relative',
                    }}
                  >
                    {/* Badges */}
                    <Box sx={{ position: 'absolute', top: 10, left: 10 }}>
                      <Chip
                        label={blog.category}
                        color={getCategoryColor(blog.category) as any}
                        size="small"
                      />
                    </Box>
                    <Box sx={{ position: 'absolute', top: 10, right: 10 }}>
                      {blog.isFeatured && (
                        <Chip
                          icon={<Star />}
                          label="Featured"
                          color="warning"
                          size="small"
                        />
                      )}
                    </Box>
                  </Box>

                  <CardContent sx={{ flexGrow: 1 }}>
                    {/* Title */}
                    <Typography variant="h6" gutterBottom noWrap>
                      {blog.title}
                    </Typography>

                    {/* Description */}
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{
                        mb: 2,
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {blog.description}
                    </Typography>

                    {/* Stats */}
                    <Box display="flex" alignItems="center" gap={2} mb={2}>
                      <Chip
                        icon={<CalendarToday fontSize="small" />}
                        label={blog.formattedDate || 'Draft'}
                        size="small"
                        variant="outlined"
                      />
                      <Chip
                        icon={<Person fontSize="small" />}
                        label={blog.author.name}
                        size="small"
                        variant="outlined"
                      />
                      <Chip
                        label={`${blog.mosaicImages.length} images`}
                        size="small"
                        variant="outlined"
                      />
                    </Box>

                    {/* Stats Preview */}
                    <Box display="flex" gap={1} mb={2} flexWrap="wrap">
                      {Object.entries(blog.stats).map(([key, value]) => (
                        <Chip
                          key={key}
                          label={`${value}`}
                          size="small"
                          variant="outlined"
                          color="info"
                        />
                      ))}
                    </Box>

                    {/* Tags */}
                    <Box display="flex" gap={0.5} flexWrap="wrap" mb={2}>
                      {blog.tags.slice(0, 3).map((tag) => (
                        <Chip key={tag} label={tag} size="small" />
                      ))}
                      {blog.tags.length > 3 && (
                        <Chip label={`+${blog.tags.length - 3}`} size="small" variant="outlined" />
                      )}
                    </Box>
                  </CardContent>

                  {/* Actions */}
                  <Box sx={{ p: 2, pt: 0, display: 'flex', justifyContent: 'space-between' }}>
                    <Box>
                      <Tooltip title={blog.isFeatured ? 'Remove from featured' : 'Mark as featured'}>
                        <IconButton
                          size="small"
                          onClick={() => handleToggleFeatured(blog)}
                          color={blog.isFeatured ? 'warning' : 'default'}
                        >
                          {blog.isFeatured ? <Star /> : <StarBorder />}
                        </IconButton>
                      </Tooltip>
                      <Tooltip title={blog.isPublished ? 'Unpublish' : 'Publish'}>
                        <IconButton
                          size="small"
                          onClick={() => handleTogglePublished(blog)}
                          color={blog.isPublished ? 'success' : 'default'}
                        >
                          {blog.isPublished ? <Visibility /> : <VisibilityOff />}
                        </IconButton>
                      </Tooltip>
                    </Box>
                    <Box>
                      <Tooltip title="Edit">
                        <IconButton
                          size="small"
                          onClick={() => navigate(`/blogs/edit/${blog._id}`)}
                          color="primary"
                        >
                          <Edit />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <IconButton
                          size="small"
                          onClick={() => handleDeleteClick(blog._id)}
                          color="error"
                        >
                          <Delete />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </Box>
                </Card>
              </Grid>
            ))}
          </Grid>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <Box display="flex" justifyContent="center" mt={4}>
              <Pagination
                count={pagination.totalPages}
                page={filters.page}
                onChange={(_, page) => setFilters({ ...filters, page })}
                color="primary"
                showFirstButton
                showLastButton
              />
            </Box>
          )}
        </>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Delete Blog</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete this blog? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleDeleteConfirm} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default BlogList;