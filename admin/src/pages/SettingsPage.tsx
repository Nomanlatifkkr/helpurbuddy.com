import React, { useState, useRef, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  IconButton,
  Card,
  CardContent,
  CardActions,
  Switch,
  FormControlLabel,
  Alert,
  Stack,
  InputAdornment,
  useMediaQuery,
  useTheme,
  CircularProgress,
  Divider,
  Chip,
  Grid,
  Tabs,
  Tab,
  FormGroup,
} from '@mui/material';
import {
  Save,
  Image,
  VideoFile,
  Edit,
  Close,
  CloudUpload,
  Settings as SettingsIcon,
  Refresh,
  Facebook,
  Twitter,
  Instagram,
  LinkedIn,
  YouTube,
  Link,
  Delete,
  AddPhotoAlternate,
  Videocam,
  Link as LinkIcon,
  Title,
  Description,
  Tag,
  Analytics,
} from '@mui/icons-material';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { settingsAPI, type SettingsData, type SocialLinksSettings, type SEOSettings } from '../lib/api/settingsApi';

const SettingsPage: React.FC = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const isSmallMobile = useMediaQuery(theme.breakpoints.down('sm'));

  // Settings state
  const [settings, setSettings] = useState<SettingsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState(0);

  // Form states
  const [isEditingBanner, setIsEditingBanner] = useState(false);
  const [isEditingSocialLinks, setIsEditingSocialLinks] = useState(false);
  const [isEditingSEO, setIsEditingSEO] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  // Local form states
  const [bannerForm, setBannerForm] = useState({
    title: '',
    description: '',
    altText: '',
    isActive: true,
    mediaType: 'image' as 'image' | 'uploaded-video',
  });

  const [socialLinksForm, setSocialLinksForm] = useState<SocialLinksSettings>({
    facebook: '',
    twitter: '',
    instagram: '',
    linkedin: '',
    youtube: '',
  });

  const [seoForm, setSeoForm] = useState<SEOSettings>({
    metaTitle: '',
    metaDescription: '',
    metaKeywords: '',
    googleAnalyticsId: '',
  });

  // Refs for file inputs
  const bannerImageInputRef = useRef<HTMLInputElement>(null);
  const bannerVideoInputRef = useRef<HTMLInputElement>(null);

  // Preview images
  const [previewBannerImage, setPreviewBannerImage] = useState<string | null>(null);
  const [previewBannerVideo, setPreviewBannerVideo] = useState<string | null>(null);

  // Fetch settings on mount
  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const response = await settingsAPI.getSettings();
      
      if (response.success) {
        setSettings(response.data);
        
        // Set form values
        const data = response.data;
        
        setBannerForm({
          title: data.banner.title,
          description: data.banner.description,
          altText: data.banner.altText,
          isActive: data.banner.isActive,
          mediaType: data.banner.mediaType || 'image',
        });

        setSocialLinksForm({
          facebook: data.socialLinks?.facebook || '',
          twitter: data.socialLinks?.twitter || '',
          instagram: data.socialLinks?.instagram || '',
          linkedin: data.socialLinks?.linkedin || '',
          youtube: data.socialLinks?.youtube || '',
        });

        setSeoForm({
          metaTitle: data.seo?.metaTitle || '',
          metaDescription: data.seo?.metaDescription || '',
          metaKeywords: data.seo?.metaKeywords || '',
          googleAnalyticsId: data.seo?.googleAnalyticsId || '',
        });
      } else {
        toast.error(response.message || 'Failed to load settings');
      }
    } catch (error: any) {
      console.error('Failed to fetch settings:', error);
      toast.error('Failed to load settings: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  // Handle form changes
  const handleBannerChange = (field: string, value: string | boolean | 'image' | 'uploaded-video') => {
    setBannerForm(prev => ({ ...prev, [field]: value }));
  };

  const handleSocialLinksChange = (field: keyof SocialLinksSettings, value: string) => {
    setSocialLinksForm(prev => ({ ...prev, [field]: value }));
  };

  const handleSEOChange = (field: keyof SEOSettings, value: string) => {
    setSeoForm(prev => ({ ...prev, [field]: value }));
  };

  // Handle file upload
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>, type: 'bannerImage' | 'bannerVideo') => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Size limits
    const sizeLimits: Record<string, number> = {
      bannerImage: 10 * 1024 * 1024, // 10MB
      bannerVideo: 100 * 1024 * 1024, // 100MB
    };

    if (file.size > sizeLimits[type]) {
      toast.error(`${type} size should be less than ${sizeLimits[type] / (1024 * 1024)}MB`);
      return;
    }

    setIsUploading(true);
    const reader = new FileReader();
    reader.onloadend = () => {
      switch (type) {
        case 'bannerImage':
          setPreviewBannerImage(reader.result as string);
          break;
        case 'bannerVideo':
          setPreviewBannerVideo(reader.result as string);
          break;
      }
      setIsUploading(false);
      toast.success(`${type.replace('banner', 'banner ')} uploaded successfully!`);
    };
    reader.readAsDataURL(file);
  };

  // Save banner
  const saveBanner = async () => {
    try {
      setSaving(true);
      const formData = new FormData();
      
      // Add banner data
      formData.append('title', bannerForm.title);
      formData.append('description', bannerForm.description);
      formData.append('altText', bannerForm.altText);
      formData.append('isActive', bannerForm.isActive.toString());
      formData.append('mediaType', bannerForm.mediaType);
      
      // Add banner image file if uploaded
      if (bannerImageInputRef.current?.files?.[0]) {
        formData.append('bannerImage', bannerImageInputRef.current.files[0]);
      }
      
      // Add banner video file if uploaded
      if (bannerVideoInputRef.current?.files?.[0]) {
        formData.append('bannerVideo', bannerVideoInputRef.current.files[0]);
      }
      
      const response = await settingsAPI.updateBanner(formData);
      
      if (response.success) {
        setSettings(prev => prev ? { ...prev, banner: response.data } : null);
        setIsEditingBanner(false);
        setPreviewBannerImage(null);
        setPreviewBannerVideo(null);
        toast.success('Banner settings updated!');
      } else {
        toast.error(response.message || 'Failed to update banner settings');
      }
    } catch (error: any) {
      console.error('Failed to update banner:', error);
      toast.error('Failed to update banner settings: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  // Save social links
  const saveSocialLinks = async () => {
    try {
      setSaving(true);
      const response = await settingsAPI.updateSocialLinks(socialLinksForm);
      
      if (response.success) {
        setSettings(prev => prev ? { ...prev, socialLinks: response.data } : null);
        setIsEditingSocialLinks(false);
        toast.success('Social links updated!');
      } else {
        toast.error(response.message || 'Failed to update social links');
      }
    } catch (error: any) {
      console.error('Failed to update social links:', error);
      toast.error('Failed to update social links: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  // Save SEO settings
  const saveSEOSettings = async () => {
    try {
      setSaving(true);
      const response = await settingsAPI.updateSEOSettings(seoForm);
      
      if (response.success) {
        setSettings(prev => prev ? { ...prev, seo: response.data } : null);
        setIsEditingSEO(false);
        toast.success('SEO settings updated!');
      } else {
        toast.error(response.message || 'Failed to update SEO settings');
      }
    } catch (error: any) {
      console.error('Failed to update SEO settings:', error);
      toast.error('Failed to update SEO settings: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  // Save all settings
  const saveAllSettings = async () => {
    try {
      setSaving(true);
      const formData = new FormData();
      
      // Add banner data as JSON string
      const bannerData = {
        title: bannerForm.title,
        description: bannerForm.description,
        altText: bannerForm.altText,
        isActive: bannerForm.isActive,
        mediaType: bannerForm.mediaType,
      };
      formData.append('banner', JSON.stringify(bannerData));
      
      // Add social links data as JSON string
      formData.append('socialLinks', JSON.stringify(socialLinksForm));
      
      // Add SEO data as JSON string
      formData.append('seo', JSON.stringify(seoForm));
      
      // Add files if uploaded
      if (bannerImageInputRef.current?.files?.[0]) {
        formData.append('bannerImage', bannerImageInputRef.current.files[0]);
      }
      if (bannerVideoInputRef.current?.files?.[0]) {
        formData.append('bannerVideo', bannerVideoInputRef.current.files[0]);
      }
      
      const response = await settingsAPI.updateAllSettings(formData);
      
      if (response.success) {
        setSettings(response.data);
        setIsEditingBanner(false);
        setIsEditingSocialLinks(false);
        setIsEditingSEO(false);
        setPreviewBannerImage(null);
        setPreviewBannerVideo(null);
        toast.success('All settings saved successfully!');
      } else {
        toast.error(response.message || 'Failed to save all settings');
      }
    } catch (error: any) {
      console.error('Failed to save all settings:', error);
      toast.error('Failed to save all settings: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  // Reset to defaults
  const resetSettings = async () => {
    if (!window.confirm('Are you sure you want to reset all settings to defaults?')) return;
    
    try {
      setSaving(true);
      const response = await settingsAPI.resetSettings();
      
      if (response.success) {
        setSettings(response.data);
        fetchSettings();
        setPreviewBannerImage(null);
        setPreviewBannerVideo(null);
        toast.success('All settings have been reset to defaults');
      } else {
        toast.error(response.message || 'Failed to reset settings');
      }
    } catch (error: any) {
      console.error('Failed to reset settings:', error);
      toast.error('Failed to reset settings: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  // Banner Media Type Options
  const mediaTypeOptions = [
    { value: 'image', label: 'Image Banner', icon: <Image /> },
    { value: 'uploaded-video', label: 'Upload Video', icon: <Videocam /> },
  ];

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!settings) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error" sx={{ mb: 2 }}>
          Failed to load settings. Please check backend connection.
        </Alert>
        <Button onClick={fetchSettings} startIcon={<Refresh />} variant="outlined">
          Retry
        </Button>
      </Box>
    );
  }

  return (
    <Box sx={{ 
      flexGrow: 1, 
      minHeight: '100vh',
      backgroundColor: '#F8FAFC',
      p: { xs: 2, sm: 3, md: 4 },
    }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
          <SettingsIcon sx={{ fontSize: 32, color: 'primary.main' }} />
          <Typography variant="h4" fontWeight={700} color="text.primary">
            Website Settings
          </Typography>
        </Box>
        <Typography variant="body1" color="text.secondary">
          Manage all website settings including banner, social links, and SEO
        </Typography>
      </Box>

      {/* Tabs for Settings Sections */}
      <Box sx={{ mb: 4 }}>
        <Tabs 
          value={activeTab} 
          onChange={(e, newValue) => setActiveTab(newValue)}
          variant={isMobile ? "scrollable" : "standard"}
          scrollButtons="auto"
          sx={{
            borderBottom: 1,
            borderColor: 'divider',
            '& .MuiTab-root': {
              fontWeight: 600,
              textTransform: 'none',
              fontSize: '1rem',
            }
          }}
        >
          <Tab icon={<Image />} iconPosition="start" label="Banner" />
          <Tab icon={<Link />} iconPosition="start" label="Social Links" />
          <Tab icon={<Analytics />} iconPosition="start" label="SEO" />
        </Tabs>
      </Box>

      {/* Main Content */}
      {activeTab === 0 && (
        <Box>
          {/* Banner Settings Card */}
          <Card 
            elevation={0}
            sx={{ 
              borderRadius: 3,
              border: '1px solid',
              borderColor: 'divider',
              mb: 3,
            }}
          >
            <CardContent>
              <Box sx={{ 
                display: 'flex', 
                flexDirection: { xs: 'column', sm: 'row' },
                justifyContent: 'space-between', 
                alignItems: { xs: 'flex-start', sm: 'center' },
                gap: 2,
                mb: 3,
              }}>
                <Typography variant="h6" fontWeight={600} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Image fontSize="small" />
                  Website Banner
                </Typography>
                {isEditingBanner ? (
                  <Stack direction="row" spacing={1}>
                    <Button
                      startIcon={<Close />}
                      onClick={() => setIsEditingBanner(false)}
                      size="small"
                      variant="outlined"
                      disabled={saving}
                    >
                      Cancel
                    </Button>
                    <Button
                      startIcon={<Save />}
                      onClick={saveBanner}
                      variant="contained"
                      size="small"
                      sx={{ borderRadius: 2 }}
                      disabled={saving}
                    >
                      {saving ? <CircularProgress size={20} /> : 'Save Banner'}
                    </Button>
                  </Stack>
                ) : (
                  <Button
                    startIcon={<Edit />}
                    onClick={() => setIsEditingBanner(true)}
                    size="small"
                    variant="outlined"
                    sx={{ borderRadius: 2 }}
                    disabled={saving}
                  >
                    Edit Banner
                  </Button>
                )}
              </Box>

              {/* Media Type Selection */}
              <Box sx={{ mb: 4 }}>
                <Typography variant="subtitle2" gutterBottom color="text.secondary">
                  Select Banner Type
                </Typography>
                <Grid container spacing={2}>
                  {mediaTypeOptions.map((option) => (
                    <Grid item xs={12} sm={4} key={option.value}>
                      <Paper
                        elevation={bannerForm.mediaType === option.value ? 4 : 0}
                        sx={{
                          p: 2,
                          cursor: isEditingBanner ? 'pointer' : 'default',
                          border: 2,
                          borderColor: bannerForm.mediaType === option.value ? 'primary.main' : 'transparent',
                          backgroundColor: bannerForm.mediaType === option.value ? 'primary.50' : 'background.paper',
                          borderRadius: 2,
                          transition: 'all 0.2s',
                          '&:hover': isEditingBanner ? {
                            borderColor: 'primary.main',
                            backgroundColor: 'primary.50',
                          } : {},
                        }}
                        onClick={() => isEditingBanner && handleBannerChange('mediaType', option.value)}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                          {option.icon}
                          <Typography variant="body2" fontWeight={600}>
                            {option.label}
                          </Typography>
                        </Box>
                        {bannerForm.mediaType === option.value && (
                          <Chip 
                            label="Selected" 
                            size="small" 
                            color="primary" 
                            sx={{ mt: 1 }}
                          />
                        )}
                      </Paper>
                    </Grid>
                  ))}
                </Grid>
              </Box>

              {/* Banner Image Upload Section */}
              {(bannerForm.mediaType === 'image' || bannerForm.mediaType === 'uploaded-video') && (
                <Box sx={{ mb: 4 }}>
                  <Typography variant="subtitle2" gutterBottom color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <AddPhotoAlternate fontSize="small" />
                    Banner Image
                  </Typography>
                  <input
                    type="file"
                    ref={bannerImageInputRef}
                    style={{ display: 'none' }}
                    accept="image/*"
                    onChange={(e) => handleFileUpload(e, 'bannerImage')}
                  />
                  <Paper
                    sx={{
                      height: 200,
                      borderRadius: 2,
                      overflow: 'hidden',
                      position: 'relative',
                      backgroundImage: `url(${previewBannerImage || settings.banner.image?.url || 'https://images.unsplash.com/photo-1506744038136-46273834b3fb'})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      mb: 2,
                    }}
                  >
                    <Box
                      sx={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        backgroundColor: 'rgba(0,0,0,0.3)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Button
                        startIcon={<CloudUpload />}
                        onClick={() => bannerImageInputRef.current?.click()}
                        variant="contained"
                        sx={{
                          backgroundColor: 'rgba(255,255,255,0.9)',
                          color: 'text.primary',
                          '&:hover': {
                            backgroundColor: 'white',
                          },
                        }}
                        disabled={!isEditingBanner || isUploading || saving}
                      >
                        {isUploading ? 'Uploading...' : 'Upload Image'}
                      </Button>
                    </Box>
                  </Paper>
                  <Typography variant="caption" color="text.secondary">
                    This image will be used as the banner background. Recommended size: 1920x1080px
                  </Typography>
                </Box>
              )}

              {/* Banner Video Upload Section */}
              {bannerForm.mediaType === 'uploaded-video' && (
                <Box sx={{ mb: 4 }}>
                  <Typography variant="subtitle2" gutterBottom color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Videocam fontSize="small" />
                    Upload Video File
                  </Typography>
                  <input
                    type="file"
                    ref={bannerVideoInputRef}
                    style={{ display: 'none' }}
                    accept="video/*"
                    onChange={(e) => handleFileUpload(e, 'bannerVideo')}
                  />
                  <Paper
                    sx={{
                      p: 3,
                      borderRadius: 2,
                      backgroundColor: 'grey.50',
                      mb: 2,
                    }}
                  >
                    {previewBannerVideo || settings.banner.video?.url ? (
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                          <Videocam color="primary" />
                          <Box>
                            <Typography variant="body2" fontWeight={600}>
                              {bannerVideoInputRef.current?.files?.[0]?.name || 'Uploaded Video'}
                            </Typography>
                            {settings.banner.video?.duration && (
                              <Typography variant="caption" color="text.secondary">
                                Duration: {settings.banner.video.duration.toFixed(2)} seconds
                              </Typography>
                            )}
                          </Box>
                        </Box>
                        <IconButton
                          size="small"
                          onClick={() => {
                            setPreviewBannerVideo(null);
                            if (bannerVideoInputRef.current) bannerVideoInputRef.current.value = '';
                          }}
                          disabled={!isEditingBanner}
                        >
                          <Delete />
                        </IconButton>
                      </Box>
                    ) : (
                      <Button
                        fullWidth
                        startIcon={<CloudUpload />}
                        onClick={() => bannerVideoInputRef.current?.click()}
                        variant="outlined"
                        disabled={!isEditingBanner || isUploading || saving}
                        sx={{ borderRadius: 2 }}
                      >
                        {isUploading ? 'Uploading...' : 'Upload Video File'}
                      </Button>
                    )}
                  </Paper>
                  <Typography variant="caption" color="text.secondary">
                    Upload MP4, MOV, AVI, or WEBM files. Max size: 100MB
                  </Typography>
                </Box>
              )}

              {isEditingBanner ? (
                <>
                  <Divider sx={{ my: 3 }} />

                  {/* Banner Details */}
                  <Stack spacing={3}>
                    <Typography variant="subtitle2" gutterBottom color="text.secondary">
                      Banner Details
                    </Typography>
                    
                    <TextField
                      fullWidth
                      label="Banner Title"
                      value={bannerForm.title}
                      onChange={(e) => handleBannerChange('title', e.target.value)}
                      size="small"
                      disabled={saving}
                    />
                    
                    <TextField
                      fullWidth
                      label="Banner Description"
                      value={bannerForm.description}
                      onChange={(e) => handleBannerChange('description', e.target.value)}
                      multiline
                      rows={3}
                      size="small"
                      disabled={saving}
                    />
                    
                    <TextField
                      fullWidth
                      label="Alt Text"
                      value={bannerForm.altText}
                      onChange={(e) => handleBannerChange('altText', e.target.value)}
                      size="small"
                      helperText="Text shown when image fails to load (for SEO)"
                      disabled={saving}
                    />

                    <FormGroup>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={bannerForm.isActive}
                            onChange={(e) => handleBannerChange('isActive', e.target.checked)}
                            color="primary"
                            disabled={saving}
                          />
                        }
                        label={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Typography variant="body2">
                              {bannerForm.isActive ? 'Banner is active' : 'Banner is disabled'}
                            </Typography>
                            <Chip
                              label={bannerForm.isActive ? 'Active' : 'Disabled'}
                              size="small"
                              color={bannerForm.isActive ? 'success' : 'default'}
                            />
                          </Box>
                        }
                      />
                    </FormGroup>
                  </Stack>
                </>
              ) : (
                <Stack spacing={2}>
                  <Box>
                    <Typography variant="caption" color="text.secondary" display="block">
                      Current Settings
                    </Typography>
                    <Typography variant="body1" sx={{ mt: 0.5 }}>
                      Title: {settings.banner.title}
                    </Typography>
                    <Typography variant="body1" sx={{ mt: 0.5 }}>
                      Description: {settings.banner.description}
                    </Typography>
                    <Typography variant="body1" sx={{ mt: 0.5 }}>
                      Media Type: {settings.banner.mediaType?.replace('-', ' ') || 'Image'}
                    </Typography>
                    <Chip
                      label={settings.banner.isActive ? 'Active' : 'Disabled'}
                      color={settings.banner.isActive ? 'success' : 'default'}
                      size="small"
                      sx={{ mt: 1 }}
                    />
                  </Box>
                </Stack>
              )}
            </CardContent>
          </Card>
        </Box>
      )}

      {activeTab === 1 && (
        <Box>
          {/* Social Links Card */}
          <Card 
            elevation={0}
            sx={{ 
              borderRadius: 3,
              border: '1px solid',
              borderColor: 'divider',
            }}
          >
            <CardContent>
              <Box sx={{ 
                display: 'flex', 
                flexDirection: { xs: 'column', sm: 'row' },
                justifyContent: 'space-between', 
                alignItems: { xs: 'flex-start', sm: 'center' },
                gap: 2,
                mb: 3,
              }}>
                <Typography variant="h6" fontWeight={600} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Link fontSize="small" />
                  Social Media Links
                </Typography>
                {isEditingSocialLinks ? (
                  <Stack direction="row" spacing={1}>
                    <Button
                      startIcon={<Close />}
                      onClick={() => setIsEditingSocialLinks(false)}
                      size="small"
                      variant="outlined"
                      disabled={saving}
                    >
                      Cancel
                    </Button>
                    <Button
                      startIcon={<Save />}
                      onClick={saveSocialLinks}
                      variant="contained"
                      size="small"
                      sx={{ borderRadius: 2 }}
                      disabled={saving}
                    >
                      {saving ? <CircularProgress size={20} /> : 'Save Links'}
                    </Button>
                  </Stack>
                ) : (
                  <Button
                    startIcon={<Edit />}
                    onClick={() => setIsEditingSocialLinks(true)}
                    size="small"
                    variant="outlined"
                    sx={{ borderRadius: 2 }}
                    disabled={saving}
                  >
                    Edit Social Links
                  </Button>
                )}
              </Box>

              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Add your social media profile links. These will be displayed on your website.
              </Typography>

              <Grid container spacing={3}>
                {/* Facebook */}
                <Grid item xs={12} md={6}>
                  <Paper elevation={0} sx={{ p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                      <Facebook sx={{ color: '#1877F2', fontSize: 32 }} />
                      <Box>
                        <Typography variant="subtitle2" fontWeight={600}>
                          Facebook
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Add your Facebook page/profile URL
                        </Typography>
                      </Box>
                    </Box>
                    <TextField
                      fullWidth
                      label="Facebook URL"
                      value={socialLinksForm.facebook}
                      onChange={(e) => handleSocialLinksChange('facebook', e.target.value)}
                      placeholder="https://facebook.com/yourpage"
                      disabled={!isEditingSocialLinks || saving}
                      size="small"
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <LinkIcon fontSize="small" />
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Paper>
                </Grid>

                {/* Twitter */}
                <Grid item xs={12} md={6}>
                  <Paper elevation={0} sx={{ p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                      <Twitter sx={{ color: '#1DA1F2', fontSize: 32 }} />
                      <Box>
                        <Typography variant="subtitle2" fontWeight={600}>
                          Twitter
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Add your Twitter profile URL
                        </Typography>
                      </Box>
                    </Box>
                    <TextField
                      fullWidth
                      label="Twitter URL"
                      value={socialLinksForm.twitter}
                      onChange={(e) => handleSocialLinksChange('twitter', e.target.value)}
                      placeholder="https://twitter.com/yourprofile"
                      disabled={!isEditingSocialLinks || saving}
                      size="small"
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <LinkIcon fontSize="small" />
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Paper>
                </Grid>

                {/* Instagram */}
                <Grid item xs={12} md={6}>
                  <Paper elevation={0} sx={{ p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                      <Instagram sx={{ color: '#E4405F', fontSize: 32 }} />
                      <Box>
                        <Typography variant="subtitle2" fontWeight={600}>
                          Instagram
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Add your Instagram profile URL
                        </Typography>
                      </Box>
                    </Box>
                    <TextField
                      fullWidth
                      label="Instagram URL"
                      value={socialLinksForm.instagram}
                      onChange={(e) => handleSocialLinksChange('instagram', e.target.value)}
                      placeholder="https://instagram.com/yourprofile"
                      disabled={!isEditingSocialLinks || saving}
                      size="small"
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <LinkIcon fontSize="small" />
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Paper>
                </Grid>

                {/* LinkedIn */}
                <Grid item xs={12} md={6}>
                  <Paper elevation={0} sx={{ p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                      <LinkedIn sx={{ color: '#0A66C2', fontSize: 32 }} />
                      <Box>
                        <Typography variant="subtitle2" fontWeight={600}>
                          LinkedIn
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Add your LinkedIn profile URL
                        </Typography>
                      </Box>
                    </Box>
                    <TextField
                      fullWidth
                      label="LinkedIn URL"
                      value={socialLinksForm.linkedin}
                      onChange={(e) => handleSocialLinksChange('linkedin', e.target.value)}
                      placeholder="https://linkedin.com/in/yourprofile"
                      disabled={!isEditingSocialLinks || saving}
                      size="small"
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <LinkIcon fontSize="small" />
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Paper>
                </Grid>

                {/* YouTube */}
                <Grid item xs={12} md={6}>
                  <Paper elevation={0} sx={{ p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                      <YouTube sx={{ color: '#FF0000', fontSize: 32 }} />
                      <Box>
                        <Typography variant="subtitle2" fontWeight={600}>
                          YouTube
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Add your YouTube channel URL
                        </Typography>
                      </Box>
                    </Box>
                    <TextField
                      fullWidth
                      label="YouTube URL"
                      value={socialLinksForm.youtube}
                      onChange={(e) => handleSocialLinksChange('youtube', e.target.value)}
                      placeholder="https://youtube.com/yourchannel"
                      disabled={!isEditingSocialLinks || saving}
                      size="small"
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <LinkIcon fontSize="small" />
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Paper>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Box>
      )}

      {activeTab === 2 && (
        <Box>
          {/* SEO Settings Card */}
          <Card 
            elevation={0}
            sx={{ 
              borderRadius: 3,
              border: '1px solid',
              borderColor: 'divider',
            }}
          >
            <CardContent>
              <Box sx={{ 
                display: 'flex', 
                flexDirection: { xs: 'column', sm: 'row' },
                justifyContent: 'space-between', 
                alignItems: { xs: 'flex-start', sm: 'center' },
                gap: 2,
                mb: 3,
              }}>
                <Typography variant="h6" fontWeight={600} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Analytics fontSize="small" />
                  SEO Settings
                </Typography>
                {isEditingSEO ? (
                  <Stack direction="row" spacing={1}>
                    <Button
                      startIcon={<Close />}
                      onClick={() => setIsEditingSEO(false)}
                      size="small"
                      variant="outlined"
                      disabled={saving}
                    >
                      Cancel
                    </Button>
                    <Button
                      startIcon={<Save />}
                      onClick={saveSEOSettings}
                      variant="contained"
                      size="small"
                      sx={{ borderRadius: 2 }}
                      disabled={saving}
                    >
                      {saving ? <CircularProgress size={20} /> : 'Save SEO'}
                    </Button>
                  </Stack>
                ) : (
                  <Button
                    startIcon={<Edit />}
                    onClick={() => setIsEditingSEO(true)}
                    size="small"
                    variant="outlined"
                    sx={{ borderRadius: 2 }}
                    disabled={saving}
                  >
                    Edit SEO
                  </Button>
                )}
              </Box>

              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Configure SEO settings to improve your website's visibility on search engines.
              </Typography>

              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Meta Title"
                    value={seoForm.metaTitle}
                    onChange={(e) => handleSEOChange('metaTitle', e.target.value)}
                    placeholder="Your Website Name - Best Services"
                    disabled={!isEditingSEO || saving}
                    size="small"
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Title fontSize="small" />
                        </InputAdornment>
                      ),
                    }}
                    helperText="Title shown in browser tabs and search results (50-60 characters)"
                  />
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Meta Description"
                    value={seoForm.metaDescription}
                    onChange={(e) => handleSEOChange('metaDescription', e.target.value)}
                    placeholder="Discover amazing services and products at Your Website Name..."
                    disabled={!isEditingSEO || saving}
                    size="small"
                    multiline
                    rows={2}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Description fontSize="small" />
                        </InputAdornment>
                      ),
                    }}
                    helperText="Brief description shown in search results (150-160 characters)"
                  />
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Meta Keywords"
                    value={seoForm.metaKeywords}
                    onChange={(e) => handleSEOChange('metaKeywords', e.target.value)}
                    placeholder="service, product, business, company"
                    disabled={!isEditingSEO || saving}
                    size="small"
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Tag fontSize="small" />
                        </InputAdornment>
                      ),
                    }}
                    helperText="Comma-separated keywords for search engines"
                  />
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Google Analytics ID"
                    value={seoForm.googleAnalyticsId}
                    onChange={(e) => handleSEOChange('googleAnalyticsId', e.target.value)}
                    placeholder="UA-XXXXXXXXX-X or G-XXXXXXXXXX"
                    disabled={!isEditingSEO || saving}
                    size="small"
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Analytics fontSize="small" />
                        </InputAdornment>
                      ),
                    }}
                    helperText="Enter your Google Analytics tracking ID"
                  />
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Box>
      )}

      {/* Save All Button */}
      <Box sx={{ mt: 3 }}>
        <Card 
          elevation={0}
          sx={{ 
            borderRadius: 3,
            border: '1px solid',
            borderColor: 'divider',
            backgroundColor: '#F8FAFC',
          }}
        >
          <CardContent>
            <Stack 
              direction={{ xs: 'column', sm: 'row' }} 
              spacing={2} 
              justifyContent="space-between"
              alignItems={{ xs: 'stretch', sm: 'center' }}
            >
              <Box>
                <Typography variant="subtitle1" fontWeight={600} color="text.primary">
                  Save All Changes
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Click below to save all settings at once
                </Typography>
              </Box>
              
              <Stack 
                direction={{ xs: 'column', sm: 'row' }} 
                spacing={2} 
                alignItems={{ xs: 'stretch', sm: 'center' }}
              >
                <Button
                  startIcon={<Refresh />}
                  onClick={resetSettings}
                  variant="outlined"
                  color="error"
                  sx={{ borderRadius: 2 }}
                  disabled={saving}
                >
                  {saving ? <CircularProgress size={20} /> : 'Reset All'}
                </Button>
                <Button
                  startIcon={<Save />}
                  onClick={saveAllSettings}
                  variant="contained"
                  sx={{ 
                    borderRadius: 2,
                    background: 'linear-gradient(90deg, #2563EB 0%, #1D4ED8 100%)',
                    boxShadow: '0 4px 12px rgba(37, 99, 235, 0.3)',
                  }}
                  disabled={saving}
                >
                  {saving ? <CircularProgress size={20} color="inherit" /> : 'Save All Changes'}
                </Button>
              </Stack>
            </Stack>
          </CardContent>
        </Card>
      </Box>

      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="colored"
      />
    </Box>
  );
};

export default SettingsPage;