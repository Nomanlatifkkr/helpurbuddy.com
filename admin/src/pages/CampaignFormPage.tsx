// src/pages/admin/CampaignCreatePage.tsx
import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Box,
  Typography,
  Button,
  TextField,
  Grid,
  CardMedia,
  IconButton,
  Stack,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  InputAdornment,
  Alert,
  Divider,
  Switch,
  FormControlLabel,
  Stepper,
  Step,
  StepLabel,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  Chip,
  Autocomplete,
  Tooltip,
} from '@mui/material';
import {
  AddPhotoAlternate,
  Delete,
  Category,
  Description,
  Title,
  Add,
  Save,
  CloudUpload,
  Image,
  VideoCameraBack,
  Cake,
  Restaurant,
  Favorite,
  ArrowBack,
  Warning,
  Edit,
  CheckCircle,
  Cancel,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import LoadingSpinner from '../components/common/LoadingSpinner';

import {
  campaignAPI,
  generateSlug,
  getDefaultSubcategories,
  getCategories,
} from '../lib/api/campaignAPI';

import type {
  CampaignFormData,
  Package,
  AddOn,
  CampaignSettings,
} from '../types/Campaign';

// Package types with icons
const PACKAGE_TYPES = [
  { value: 'image', label: 'Image on Parcel', icon: <Image /> },
  { value: 'video', label: 'Thank You Video', icon: <VideoCameraBack /> },
  { value: 'both', label: 'Image + Video Combo', icon: <Add /> },
  { value: 'cake', label: 'Birthday Cake', icon: <Cake /> },
  { value: 'food', label: 'Special Food', icon: <Restaurant /> },
  { value: 'certificate', label: 'Certificate', icon: <Favorite /> },
  { value: 'custom', label: 'Custom Package', icon: <Add /> },
];

const FORM_STEPS = [
  'Basic Information',
  'Content & Images',
  'Packages & Add-ons',
  'Settings & SEO',
];

const CampaignCreatePage: React.FC = () => {
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [isCustomSubcategory, setIsCustomSubcategory] = useState(false);
  const [customSubcategoryDialog, setCustomSubcategoryDialog] = useState(false);
  const [customSubcategoryName, setCustomSubcategoryName] = useState('');
  const [customSubcategoryPrice, setCustomSubcategoryPrice] = useState(50);
  const [subcategoryWarning, setSubcategoryWarning] = useState<{
    show: boolean;
    message: string;
    existingCampaign?: { title: string; _id: string; status: string };
  }>({ show: false, message: '' });
  const [existingSubcategories, setExistingSubcategories] = useState<string[]>([]);
  const [checkingSubcategory, setCheckingSubcategory] = useState(false);
  
  // Separate state for files
  const [featuredImageFile, setFeaturedImageFile] = useState<File | null>(null);
  const [additionalImageFiles, setAdditionalImageFiles] = useState<File[]>([]);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [existingImages, setExistingImages] = useState<{ url: string; publicId?: string }[]>([]);

  // Default form settings
  const defaultSettings: CampaignSettings = {
    allowCustomAmount: true,
    allowMultiplePackages: true,
    requireServiceDate: true,
    requireParcelName: true,
    showQRCode: true,
    defaultCountry: 'India',
    defaultCountryCode: '+91',
  };

  // Get categories from API helper
  const CAMPAIGN_CATEGORIES = getCategories();

  // Form state - CREATION ONLY (no edit mode)
  const [formData, setFormData] = useState<CampaignFormData>({
    title: '',
    category: {
      name: 'Food Support',
      slug: 'food-support',
      icon: '🍱',
      color: '#FF6B6B',
    },
    subCategory: {
      name: '',
      slug: '',
      basePrice: 50,
    },
    shortDescription: '',
    longDescription: '',
    basePrice: 50,
    unit: '/Child',
    status: 'draft',
    featured: false,
    trending: false,
    order: 0,
    keywords: [],
    packages: [],
    addOns: [],
    settings: defaultSettings,
    highlights: [],
  });

  // Load existing subcategories
  useEffect(() => {
    loadExistingSubcategories();
  }, []);

  const loadExistingSubcategories = async () => {
    try {
      const response = await campaignAPI.getAllSubcategories();
      if (response.data.success) {
        setExistingSubcategories(response.data.data.map((sub: any) => sub.name));
      }
    } catch (error) {
      console.error('Failed to load subcategories:', error);
    }
  };

  // Handle input changes
  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleNestedChange = (parent: string, field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [parent]: {
        ...(prev as any)[parent],
        [field]: value,
      },
    }));
  };

  // Handle category change
  const handleCategoryChange = async (categoryName: string) => {
    const category = CAMPAIGN_CATEGORIES.find(c => c.name === categoryName);
    if (category) {
      setFormData(prev => ({
        ...prev,
        category: {
          name: category.name,
          slug: category.id,
          icon: category.icon,
          color: category.color,
        },
        subCategory: {
          name: '',
          slug: '',
          basePrice: 50,
        },
        basePrice: 50,
      }));
      setIsCustomSubcategory(false);
      setSubcategoryWarning({ show: false, message: '' });
    }
  };

  // Handle subcategory change (from dropdown)
  const handleSubCategoryChange = async (subCategoryName: string) => {
    if (!subCategoryName) return;
    
    const categoryId = formData.category.slug || 'food-support';
    const subCatList = getDefaultSubcategories(categoryId);
    const subCat = subCatList.find(s => s.name === subCategoryName);
    
    if (subCat) {
      // Check if subcategory is already taken
      const subCategorySlug = generateSlug(subCategoryName);
      await checkSubcategoryAvailability(subCategorySlug, subCategoryName);
      
      if (!subcategoryWarning.show) {
        setFormData(prev => ({
          ...prev,
          subCategory: {
            name: subCat.name,
            slug: subCategorySlug,
            basePrice: subCat.basePrice,
          },
          basePrice: subCat.basePrice,
        }));
        setIsCustomSubcategory(false);
      }
    }
  };

  // Check subcategory availability
  const checkSubcategoryAvailability = async (slug: string, subcategoryName?: string) => {
    if (!slug) return true;
    
    setCheckingSubcategory(true);
    try {
      const response = await campaignAPI.checkSubcategoryAvailability(slug);
      if (response.data.success) {
        if (!response.data.data.isAvailable && response.data.data.existingCampaign) {
          const existing = response.data.data.existingCampaign;
          
          const message = `A campaign already exists for this subcategory: "${existing.title}" (${existing.status}). Each subcategory can have only one campaign.`;
          
          setSubcategoryWarning({
            show: true,
            message,
            existingCampaign: existing
          });
          
          // Show toast error
          toast.error(message);
          return false;
        } else {
          setSubcategoryWarning({ show: false, message: '' });
          return true;
        }
      }
      return true;
    } catch (error: any) {
      console.error('Error checking subcategory availability:', error);
      toast.error(error.response?.data?.message || 'Failed to check subcategory availability');
      return true;
    } finally {
      setCheckingSubcategory(false);
    }
  };

  // Handle custom subcategory
  const handleCustomSubcategoryClick = () => {
    setCustomSubcategoryName('');
    setCustomSubcategoryPrice(50);
    setCustomSubcategoryDialog(true);
  };

  const handleCustomSubcategorySubmit = async () => {
    if (!customSubcategoryName.trim()) {
      toast.error('Please enter a subcategory name');
      return;
    }

    if (customSubcategoryPrice <= 0) {
      toast.error('Please enter a valid price');
      return;
    }

    const subCategorySlug = generateSlug(customSubcategoryName);
    const isAvailable = await checkSubcategoryAvailability(subCategorySlug, customSubcategoryName);
    
    if (!isAvailable) {
      // Warning already shown by checkSubcategoryAvailability
      return;
    }

    setFormData(prev => ({
      ...prev,
      subCategory: {
        name: customSubcategoryName,
        slug: subCategorySlug,
        basePrice: customSubcategoryPrice,
      },
      basePrice: customSubcategoryPrice,
    }));
    setIsCustomSubcategory(true);
    setCustomSubcategoryDialog(false);
    toast.success('Custom subcategory added');
  };

  // Handle image uploads
  const handleFeaturedImageUpload = (file: File) => {
    setFeaturedImageFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleAdditionalImagesUpload = (files: File[]) => {
    setAdditionalImageFiles(prev => [...prev, ...files]);
  };

  const removeExistingImage = (index: number) => {
    const newExistingImages = [...existingImages];
    newExistingImages.splice(index, 1);
    setExistingImages(newExistingImages);
  };

  const removeAdditionalImage = (index: number) => {
    setAdditionalImageFiles(prev => prev.filter((_, i) => i !== index));
  };

  // Handle packages
  const handlePackageChange = (index: number, field: string, value: any) => {
    const updatedPackages = [...formData.packages!];
    (updatedPackages[index] as any)[field] = value;
    setFormData(prev => ({ ...prev, packages: updatedPackages }));
  };

  const addPackage = () => {
    const newPackage: Package = {
      name: `Package ${(formData.packages || []).length + 1}`,
      type: 'custom',
      description: '',
      price: 0,
      icon: '',
      features: [],
      isActive: true,
      requiresUpload: false,
      order: (formData.packages || []).length + 1,
    };
    setFormData(prev => ({
      ...prev,
      packages: [...(prev.packages || []), newPackage],
    }));
  };

  const removePackage = (index: number) => {
    const newPackages = (formData.packages || []).filter((_, i) => i !== index);
    const updatedPackages = newPackages.map((pkg, idx) => ({
      ...pkg,
      order: idx + 1
    }));
    
    setFormData(prev => ({
      ...prev,
      packages: updatedPackages,
    }));
  };

  // Handle add-ons
  const handleAddOnChange = (index: number, field: string, value: any) => {
    const updatedAddOns = [...formData.addOns!];
    (updatedAddOns[index] as any)[field] = value;
    setFormData(prev => ({ ...prev, addOns: updatedAddOns }));
  };

  const addAddOn = () => {
    const newAddOn: AddOn = {
      name: `Add-on ${(formData.addOns || []).length + 1}`,
      description: '',
      price: 0,
      icon: '',
      image: '',
      isActive: true,
      order: (formData.addOns || []).length + 1,
    };
    setFormData(prev => ({
      ...prev,
      addOns: [...(prev.addOns || []), newAddOn],
    }));
  };

  const removeAddOn = (index: number) => {
    const newAddOns = (formData.addOns || []).filter((_, i) => i !== index);
    const updatedAddOns = newAddOns.map((addon, idx) => ({
      ...addon,
      order: idx + 1
    }));
    
    setFormData(prev => ({
      ...prev,
      addOns: updatedAddOns,
    }));
  };

  // Handle highlights
  const handleHighlightChange = (index: number, value: string) => {
    const updatedHighlights = [...(formData.highlights || [])];
    updatedHighlights[index] = value;
    setFormData(prev => ({ ...prev, highlights: updatedHighlights }));
  };

  const addHighlight = () => {
    setFormData(prev => ({
      ...prev,
      highlights: [...(prev.highlights || []), ''],
    }));
  };

  const removeHighlight = (index: number) => {
    const newHighlights = (formData.highlights || []).filter((_, i) => i !== index);
    setFormData(prev => ({ ...prev, highlights: newHighlights }));
  };

  // Form validation
  const validateForm = () => {
    const errors: string[] = [];
    
    if (!formData.title.trim()) errors.push('Title is required');
    if (!formData.subCategory.name.trim()) errors.push('Subcategory is required');
    if (formData.basePrice <= 0) errors.push('Base price must be greater than 0');
    if (!formData.shortDescription.trim()) errors.push('Short description is required');
    
    // Check subcategory warning
    if (subcategoryWarning.show) {
      errors.push(subcategoryWarning.message);
    }
    
    return errors;
  };

  // Handle form submission
  const handleSubmit = async () => {
    const errors = validateForm();
    if (errors.length > 0) {
      toast.error(errors[0]);
      return;
    }

    // Double-check subcategory availability before submitting
    const subCategorySlug = formData.subCategory.slug;
    if (subCategorySlug) {
      const checkResult = await checkSubcategoryAvailability(subCategorySlug);
      if (!checkResult) {
        toast.error('A campaign already exists for this subcategory. Please choose a different subcategory.');
        return;
      }
    }

    try {
      setSaving(true);
      
      // Create FormData object
      const formDataToSend = new FormData();
      
      // Add text fields
      formDataToSend.append('title', formData.title);
      formDataToSend.append('category', JSON.stringify(formData.category));
      formDataToSend.append('subCategory', JSON.stringify(formData.subCategory));
      formDataToSend.append('shortDescription', formData.shortDescription);
      formDataToSend.append('longDescription', formData.longDescription || '');
      formDataToSend.append('basePrice', formData.basePrice.toString());
      formDataToSend.append('unit', formData.unit || '/Child');
      formDataToSend.append('status', formData.status);
      formDataToSend.append('featured', formData.featured ? 'true' : 'false');
      formDataToSend.append('trending', formData.trending ? 'true' : 'false');
      formDataToSend.append('order', formData.order?.toString() || '0');
      
      // Add optional fields
      if (formData.packages && formData.packages.length > 0) {
        formDataToSend.append('packages', JSON.stringify(formData.packages));
      }
      if (formData.addOns && formData.addOns.length > 0) {
        formDataToSend.append('addOns', JSON.stringify(formData.addOns));
      }
      if (formData.keywords && formData.keywords.length > 0) {
        formDataToSend.append('keywords', JSON.stringify(formData.keywords));
      }
      if (formData.settings) {
        formDataToSend.append('settings', JSON.stringify(formData.settings));
      }
      if (formData.metaTitle) {
        formDataToSend.append('metaTitle', formData.metaTitle);
      }
      if (formData.metaDescription) {
        formDataToSend.append('metaDescription', formData.metaDescription);
      }
      if (formData.targetAmount) {
        formDataToSend.append('targetAmount', formData.targetAmount.toString());
      }
      if (formData.highlights && formData.highlights.length > 0) {
        formDataToSend.append('highlights', JSON.stringify(formData.highlights));
      }

      // Add files
      if (featuredImageFile) {
        formDataToSend.append('featuredImage', featuredImageFile);
      }
      
      additionalImageFiles.forEach(file => {
        formDataToSend.append('images', file);
      });

      // Make API call
      const response = await campaignAPI.createCampaign(formDataToSend);

      if (response.data.success) {
        toast.success('Campaign created successfully!');
        navigate('/campaigns');
      }
    } catch (error: any) {
      console.error('Submit error:', error);
      
      // Handle duplicate subcategory error
      if (error.response?.data?.message?.includes('subcategory') || 
          error.response?.data?.code === 'DUPLICATE_SUBCATEGORY') {
        const errorMessage = error.response?.data?.message || 'A campaign already exists for this subcategory. Each subcategory can have only one campaign.';
        toast.error(errorMessage);
        
        if (error.response?.data?.data?.existingCampaign) {
          setSubcategoryWarning({
            show: true,
            message: errorMessage,
            existingCampaign: error.response.data.data.existingCampaign
          });
        }
      } else {
        toast.error(error.response?.data?.message || 'Failed to create campaign');
      }
    } finally {
      setSaving(false);
    }
  };

  // Handle step navigation
  const handleNext = () => {
    if (activeStep === 0) {
      const errors = validateForm();
      if (errors.length > 0) {
        toast.error(errors[0]);
        return;
      }
    }
    setActiveStep(prev => Math.min(prev + 1, FORM_STEPS.length - 1));
  };

  const handleBack = () => {
    setActiveStep(prev => Math.max(prev - 1, 0));
  };

  // Get available subcategories based on selected category
  const getAvailableSubCategories = () => {
    const categoryId = formData.category.slug || 'food-support';
    return getDefaultSubcategories(categoryId);
  };

  // Get subcategories already used in the system
  const getUsedSubcategories = () => {
    const categoryId = formData.category.slug || 'food-support';
    const allSubcategories = getDefaultSubcategories(categoryId);
    return allSubcategories.filter(sub => existingSubcategories.includes(sub.name));
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      <ToastContainer position="top-right" autoClose={5000} />
      
      {/* Header */}
      <Box display="flex" alignItems="center" gap={2} mb={3}>
        <IconButton onClick={() => navigate('/admin/campaigns')}>
          <ArrowBack />
        </IconButton>
        <Box>
          <Typography variant="h4" fontWeight="bold">
            Create New Campaign
          </Typography>
          <Typography color="text.secondary">
            Start a new donation campaign
          </Typography>
        </Box>
      </Box>

      {/* Stepper */}
      <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
        {FORM_STEPS.map((label) => (
          <Step key={label}>
            <StepLabel>{label}</StepLabel>
          </Step>
        ))}
      </Stepper>

      {/* Custom Subcategory Dialog */}
      <Dialog 
        open={customSubcategoryDialog} 
        onClose={() => setCustomSubcategoryDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Add Custom Subcategory</DialogTitle>
        <DialogContent>
          <Stack spacing={3} sx={{ mt: 2 }}>
            <TextField
              fullWidth
              label="Subcategory Name *"
              value={customSubcategoryName}
              onChange={(e) => setCustomSubcategoryName(e.target.value)}
              helperText="Enter a unique name for the subcategory"
            />
            <TextField
              fullWidth
              label="Base Price *"
              type="number"
              value={customSubcategoryPrice}
              onChange={(e) => setCustomSubcategoryPrice(Number(e.target.value))}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">₹</InputAdornment>
                ),
              }}
              helperText="Default price for this subcategory"
            />
            <Alert severity="info">
              Note: Each subcategory can have only one campaign. Make sure this subcategory doesn't already exist.
            </Alert>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCustomSubcategoryDialog(false)}>
            Cancel
          </Button>
          <Button 
            onClick={handleCustomSubcategorySubmit} 
            variant="contained"
            disabled={!customSubcategoryName.trim() || customSubcategoryPrice <= 0}
          >
            Add Subcategory
          </Button>
        </DialogActions>
      </Dialog>

      {/* Subcategory Warning Dialog */}
      <Dialog 
        open={subcategoryWarning.show} 
        onClose={() => setSubcategoryWarning({ show: false, message: '' })}
        maxWidth="md"
      >
        <DialogTitle>
          <Box display="flex" alignItems="center" gap={1}>
            <Warning color="warning" />
            Subcategory Already Taken
          </Box>
        </DialogTitle>
        <DialogContent>
          <Typography paragraph>
            {subcategoryWarning.message}
          </Typography>
          {subcategoryWarning.existingCampaign && (
            <Paper variant="outlined" sx={{ p: 2, mt: 2 }}>
              <Typography variant="subtitle2" fontWeight="bold">
                Existing Campaign Details:
              </Typography>
              <Typography>
                Title: {subcategoryWarning.existingCampaign.title}
              </Typography>
              <Typography>
                Status: {subcategoryWarning.existingCampaign.status}
              </Typography>
              <Box mt={1}>
                <Button
                  size="small"
                  variant="outlined"
                  onClick={() => navigate(`/admin/campaigns/edit/${subcategoryWarning.existingCampaign?._id}`)}
                >
                  View Campaign
                </Button>
              </Box>
            </Paper>
          )}
          <Alert severity="error" sx={{ mt: 2 }}>
            Each subcategory can have only one campaign. Please choose a different subcategory.
          </Alert>
        </DialogContent>
        <DialogActions>
          <Button 
            onClick={() => setSubcategoryWarning({ show: false, message: '' })}
            variant="contained"
          >
            OK
          </Button>
        </DialogActions>
      </Dialog>

      {/* Form Content */}
      <Paper sx={{ p: 3, borderRadius: 2 }}>
        {activeStep === 0 && (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Typography variant="h6" fontWeight="bold" mb={2}>
                Basic Information
              </Typography>
              <Alert severity="info" sx={{ mb: 2 }}>
                <Typography variant="body2">
                  <strong>Important:</strong> Each subcategory can have only one campaign. 
                  Please ensure the selected subcategory doesn't already have an active campaign.
                </Typography>
              </Alert>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Campaign Title *"
                value={formData.title}
                onChange={(e) => handleInputChange('title', e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Title />
                    </InputAdornment>
                  ),
                }}
                error={!formData.title.trim()}
                helperText={!formData.title.trim() ? "Title is required" : "This will be used to generate the campaign URL"}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControl fullWidth error={!formData.category.name}>
                <InputLabel>Category *</InputLabel>
                <Select
                  value={formData.category.name}
                  label="Category"
                  onChange={(e) => handleCategoryChange(e.target.value)}
                  startAdornment={
                    <InputAdornment position="start">
                      <Category />
                    </InputAdornment>
                  }
                >
                  {CAMPAIGN_CATEGORIES.map((cat) => (
                    <MenuItem key={cat.id} value={cat.name}>
                      <Box display="flex" alignItems="center" gap={1}>
                        <span>{cat.icon}</span>
                        <span>{cat.name}</span>
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12}>
              <Paper variant="outlined" sx={{ p: 2, mb: 2 }}>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                  <Typography variant="subtitle1" fontWeight="bold">
                    Subcategory *
                  </Typography>
                  <Button
                    startIcon={<Add />}
                    onClick={handleCustomSubcategoryClick}
                    variant="outlined"
                    size="small"
                  >
                    Add Custom Subcategory
                  </Button>
                </Box>
                
                {isCustomSubcategory ? (
                  <Box>
                    <Box display="flex" alignItems="center" gap={1} mb={2}>
                      <Chip 
                        label="Custom Subcategory" 
                        color="primary" 
                        size="small" 
                      />
                      <IconButton
                        size="small"
                        onClick={() => setIsCustomSubcategory(false)}
                      >
                        <Edit fontSize="small" />
                      </IconButton>
                    </Box>
                    <TextField
                      fullWidth
                      label="Custom Subcategory Name"
                      value={formData.subCategory.name}
                      disabled
                      helperText="This is a custom subcategory"
                    />
                  </Box>
                ) : (
                  <FormControl fullWidth error={!formData.subCategory.name.trim()}>
                    <InputLabel>Select Subcategory</InputLabel>
                    <Select
                      value={formData.subCategory.name}
                      label="Select Subcategory"
                      onChange={(e) => handleSubCategoryChange(e.target.value)}
                      disabled={checkingSubcategory}
                      startAdornment={
                        checkingSubcategory && (
                          <InputAdornment position="start">
                            <CircularProgress size={20} />
                          </InputAdornment>
                        )
                      }
                    >
                      <MenuItem value="">Select a subcategory</MenuItem>
                      {getAvailableSubCategories().map((subCat, index) => {
                        const isUsed = existingSubcategories.includes(subCat.name);
                        return (
                          <MenuItem 
                            key={index} 
                            value={subCat.name}
                            disabled={isUsed}
                          >
                            <Box display="flex" alignItems="center" justifyContent="space-between" width="100%">
                              <Box>
                                {subCat.name}
                                <Typography variant="caption" color="text.secondary" ml={1}>
                                  (₹{subCat.basePrice})
                                </Typography>
                              </Box>
                              {isUsed && (
                                <Tooltip title="This subcategory already has a campaign">
                                  <Chip 
                                    label="Already Used" 
                                    size="small" 
                                    color="warning"
                                    variant="outlined"
                                    icon={<Cancel fontSize="small" />}
                                  />
                                </Tooltip>
                              )}
                            </Box>
                          </MenuItem>
                        );
                      })}
                    </Select>
                    {!formData.subCategory.name.trim() && (
                      <Typography variant="caption" color="error">
                        Subcategory is required
                      </Typography>
                    )}
                    {getUsedSubcategories().length > 0 && (
                      <Alert severity="warning" sx={{ mt: 1 }}>
                        Some subcategories are marked as "Already Used" - these already have campaigns assigned to them.
                      </Alert>
                    )}
                  </FormControl>
                )}
              </Paper>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Base Price *"
                type="number"
                value={formData.basePrice}
                onChange={(e) => handleInputChange('basePrice', Number(e.target.value))}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">₹</InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <TextField
                        size="small"
                        value={formData.unit}
                        onChange={(e) => handleInputChange('unit', e.target.value)}
                        sx={{ width: 100 }}
                      />
                    </InputAdornment>
                  ),
                }}
                error={formData.basePrice <= 0}
                helperText={formData.basePrice <= 0 ? "Base price must be greater than 0" : "Minimum donation amount"}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Status</InputLabel>
                <Select
                  value={formData.status}
                  label="Status"
                  onChange={(e) => handleInputChange('status', e.target.value)}
                >
                  <MenuItem value="draft">Draft</MenuItem>
                  <MenuItem value="active">Active</MenuItem>
                  <MenuItem value="paused">Paused</MenuItem>
                  <MenuItem value="completed">Completed</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Short Description *"
                value={formData.shortDescription}
                onChange={(e) => handleInputChange('shortDescription', e.target.value)}
                multiline
                rows={3}
                helperText="Brief description shown in listings"
                error={!formData.shortDescription.trim()}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Long Description"
                value={formData.longDescription}
                onChange={(e) => handleInputChange('longDescription', e.target.value)}
                multiline
                rows={6}
                helperText="Detailed description shown on campaign page (supports HTML)"
              />
            </Grid>

            {/* Highlights */}
            <Grid item xs={12}>
              <Typography variant="subtitle1" fontWeight="bold" mb={2}>
                Key Highlights
              </Typography>
              <Stack spacing={2}>
                {(formData.highlights || []).map((highlight, index) => (
                  <Box key={index} display="flex" gap={1} alignItems="center">
                    <TextField
                      fullWidth
                      label={`Highlight ${index + 1}`}
                      value={highlight}
                      onChange={(e) => handleHighlightChange(index, e.target.value)}
                      size="small"
                    />
                    <IconButton
                      onClick={() => removeHighlight(index)}
                      color="error"
                      size="small"
                    >
                      <Delete fontSize="small" />
                    </IconButton>
                  </Box>
                ))}
                <Button
                  startIcon={<Add />}
                  onClick={addHighlight}
                  variant="outlined"
                  size="small"
                >
                  Add Highlight
                </Button>
              </Stack>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Display Order"
                type="number"
                value={formData.order || 0}
                onChange={(e) => handleInputChange('order', Number(e.target.value))}
                helperText="Lower numbers appear first (0 = highest priority)"
              />
            </Grid>

            <Grid item xs={12}>
              <Stack direction="row" spacing={2}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={formData.featured || false}
                      onChange={(e) => handleInputChange('featured', e.target.checked)}
                    />
                  }
                  label="Featured Campaign"
                />
                <FormControlLabel
                  control={
                    <Switch
                      checked={formData.trending || false}
                      onChange={(e) => handleInputChange('trending', e.target.checked)}
                    />
                  }
                  label="Trending Campaign"
                />
              </Stack>
            </Grid>
          </Grid>
        )}

        {activeStep === 1 && (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Typography variant="h6" fontWeight="bold" mb={2}>
                Campaign Images
              </Typography>
            </Grid>

            {/* Featured Image */}
            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 2, textAlign: 'center', height: '100%' }}>
                <Typography variant="subtitle1" fontWeight="bold" mb={2}>
                  Featured Image
                </Typography>
                
                {previewImage ? (
                  <Box position="relative" mb={2}>
                    <CardMedia
                      component="img"
                      height="200"
                      image={previewImage}
                      sx={{ borderRadius: 1, objectFit: 'cover' }}
                    />
                    <IconButton
                      onClick={() => {
                        setPreviewImage(null);
                        setFeaturedImageFile(null);
                      }}
                      sx={{ position: 'absolute', top: 8, right: 8, bgcolor: 'white' }}
                    >
                      <Delete color="error" />
                    </IconButton>
                  </Box>
                ) : (
                  <Box
                    sx={{
                      border: '2px dashed',
                      borderColor: 'divider',
                      p: 4,
                      borderRadius: 1,
                      cursor: 'pointer',
                      mb: 2,
                      '&:hover': {
                        borderColor: 'primary.main',
                        bgcolor: 'action.hover',
                      },
                    }}
                    onClick={() => document.getElementById('featured-upload')?.click()}
                  >
                    <CloudUpload sx={{ fontSize: 40, mb: 1, color: 'text.secondary' }} />
                    <Typography>Upload Featured Image</Typography>
                  </Box>
                )}

                <input
                  id="featured-upload"
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    if (e.target.files?.[0]) {
                      handleFeaturedImageUpload(e.target.files[0]);
                    }
                  }}
                  hidden
                />

                <Typography variant="caption" color="text.secondary">
                  Recommended: 800x600px, JPG/PNG, Max 5MB
                </Typography>
              </Paper>
            </Grid>

            {/* Additional Images */}
            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 2, height: '100%' }}>
                <Typography variant="subtitle1" fontWeight="bold" mb={2}>
                  Additional Images ({additionalImageFiles.length + existingImages.length})
                </Typography>

                <Box
                  sx={{
                    border: '2px dashed',
                    borderColor: 'divider',
                    p: 3,
                    borderRadius: 1,
                    cursor: 'pointer',
                    textAlign: 'center',
                    mb: 2,
                    '&:hover': {
                      borderColor: 'primary.main',
                      bgcolor: 'action.hover',
                    },
                  }}
                  onClick={() => document.getElementById('additional-upload')?.click()}
                >
                  <AddPhotoAlternate sx={{ fontSize: 40, mb: 1, color: 'text.secondary' }} />
                  <Typography>Upload Multiple Images</Typography>
                </Box>

                <input
                  id="additional-upload"
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => {
                    if (e.target.files) {
                      handleAdditionalImagesUpload(Array.from(e.target.files));
                    }
                  }}
                  hidden
                />

                {/* Image Previews */}
                <Box display="flex" flexWrap="wrap" gap={2} mt={2}>
                  {/* Existing Images */}
                  {existingImages.map((image, index) => (
                    <Box key={`existing-${index}`} position="relative">
                      <CardMedia
                        component="img"
                        height="80"
                        width="80"
                        image={image.url}
                        sx={{ borderRadius: 1, objectFit: 'cover' }}
                      />
                      <IconButton
                        size="small"
                        onClick={() => removeExistingImage(index)}
                        sx={{
                          position: 'absolute',
                          top: -8,
                          right: -8,
                          bgcolor: 'white',
                          border: '1px solid',
                          borderColor: 'divider',
                          '&:hover': {
                            bgcolor: 'error.light',
                          },
                        }}
                      >
                        <Delete fontSize="small" color="error" />
                      </IconButton>
                    </Box>
                  ))}

                  {/* New Images */}
                  {additionalImageFiles.map((file, index) => (
                    <Box key={`new-${index}`} position="relative">
                      <CardMedia
                        component="img"
                        height="80"
                        width="80"
                        image={URL.createObjectURL(file)}
                        sx={{ borderRadius: 1, objectFit: 'cover' }}
                      />
                      <IconButton
                        size="small"
                        onClick={() => removeAdditionalImage(index)}
                        sx={{
                          position: 'absolute',
                          top: -8,
                          right: -8,
                          bgcolor: 'white',
                          border: '1px solid',
                          borderColor: 'divider',
                          '&:hover': {
                            bgcolor: 'error.light',
                          },
                        }}
                      >
                        <Delete fontSize="small" color="error" />
                      </IconButton>
                    </Box>
                  ))}
                </Box>

                <Typography variant="caption" color="text.secondary" mt={2}>
                  Upload up to 10 images, 600x400px each, Max 5MB per image
                </Typography>
              </Paper>
            </Grid>

            {/* Keywords */}
            <Grid item xs={12}>
              <Divider sx={{ my: 3 }} />
              <Typography variant="subtitle1" fontWeight="bold" mb={2}>
                Keywords (SEO)
              </Typography>
              <Autocomplete
                multiple
                freeSolo
                options={[]}
                value={formData.keywords || []}
                onChange={(event, newValue) => handleInputChange('keywords', newValue)}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Keywords"
                    helperText="Separate with commas or press Enter to add"
                  />
                )}
                renderTags={(value, getTagProps) =>
                  value.map((option, index) => (
                    <Chip
                      variant="outlined"
                      label={option}
                      {...getTagProps({ index })}
                    />
                  ))
                }
              />
            </Grid>
          </Grid>
        )}

        {activeStep === 2 && (
          <Grid container spacing={3}>
            {/* Packages */}
            <Grid item xs={12}>
              <Typography variant="h6" fontWeight="bold" mb={2}>
                Packages
              </Typography>
              <Typography variant="body2" color="text.secondary" mb={3}>
                Add-ons that users can purchase with their donation
              </Typography>
            </Grid>

            {(formData.packages || []).map((pkg, index) => (
              <Grid item xs={12} key={index}>
                <Paper sx={{ p: 2, borderRadius: 1 }}>
                  <Grid container spacing={2} alignItems="center">
                    <Grid item xs={12} md={3}>
                      <TextField
                        fullWidth
                        label="Package Name"
                        value={pkg.name}
                        onChange={(e) => handlePackageChange(index, 'name', e.target.value)}
                      />
                    </Grid>

                    <Grid item xs={12} md={2}>
                      <FormControl fullWidth>
                        <InputLabel>Type</InputLabel>
                        <Select
                          value={pkg.type}
                          label="Type"
                          onChange={(e) => handlePackageChange(index, 'type', e.target.value)}
                        >
                          {PACKAGE_TYPES.map(type => (
                            <MenuItem key={type.value} value={type.value}>
                              <Box display="flex" alignItems="center" gap={1}>
                                {type.icon}
                                <span>{type.label}</span>
                              </Box>
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>

                    <Grid item xs={12} md={2}>
                      <TextField
                        fullWidth
                        label="Price"
                        type="number"
                        value={pkg.price}
                        onChange={(e) => handlePackageChange(index, 'price', Number(e.target.value))}
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">₹</InputAdornment>
                          ),
                        }}
                      />
                    </Grid>

                    <Grid item xs={12} md={4}>
                      <TextField
                        fullWidth
                        label="Description"
                        value={pkg.description || ''}
                        onChange={(e) => handlePackageChange(index, 'description', e.target.value)}
                      />
                    </Grid>

                    <Grid item xs={12} md={1}>
                      <Stack direction="row" spacing={1}>
                        <FormControlLabel
                          control={
                            <Switch
                              checked={pkg.isActive}
                              onChange={(e) => handlePackageChange(index, 'isActive', e.target.checked)}
                            />
                          }
                          label="Active"
                        />
                        <IconButton
                          onClick={() => removePackage(index)}
                          color="error"
                        >
                          <Delete />
                        </IconButton>
                      </Stack>
                    </Grid>

                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Features (comma separated)"
                        value={pkg.features?.join(', ') || ''}
                        onChange={(e) => handlePackageChange(index, 'features', e.target.value.split(',').map(f => f.trim()))}
                        size="small"
                        helperText="Separate features with commas"
                      />
                    </Grid>
                  </Grid>
                </Paper>
              </Grid>
            ))}

            <Grid item xs={12}>
              <Button
                startIcon={<Add />}
                onClick={addPackage}
                variant="outlined"
                sx={{ mb: 4 }}
              >
                Add Package
              </Button>
            </Grid>

            {/* Add-ons Section */}
            <Grid item xs={12}>
              <Divider sx={{ my: 3 }} />
              <Typography variant="h6" fontWeight="bold" mb={2}>
                Add-ons
              </Typography>
              <Typography variant="body2" color="text.secondary" mb={3}>
                Additional items users can add to their donation
              </Typography>
            </Grid>

            {(formData.addOns || []).map((addon, index) => (
              <Grid item xs={12} md={6} key={index}>
                <Paper sx={{ p: 2, borderRadius: 1 }}>
                  <Grid container spacing={2} alignItems="center">
                    <Grid item xs={12} md={4}>
                      <TextField
                        fullWidth
                        label="Name"
                        value={addon.name}
                        onChange={(e) => handleAddOnChange(index, 'name', e.target.value)}
                      />
                    </Grid>

                    <Grid item xs={12} md={3}>
                      <TextField
                        fullWidth
                        label="Price"
                        type="number"
                        value={addon.price}
                        onChange={(e) => handleAddOnChange(index, 'price', Number(e.target.value))}
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">₹</InputAdornment>
                          ),
                        }}
                      />
                    </Grid>

                    <Grid item xs={12} md={3}>
                      <TextField
                        fullWidth
                        label="Icon"
                        value={addon.icon || ''}
                        onChange={(e) => handleAddOnChange(index, 'icon', e.target.value)}
                        placeholder="🍫"
                        helperText="Emoji or icon name"
                      />
                    </Grid>

                    <Grid item xs={12} md={2}>
                      <Stack direction="row" spacing={1}>
                        <FormControlLabel
                          control={
                            <Switch
                              checked={addon.isActive}
                              onChange={(e) => handleAddOnChange(index, 'isActive', e.target.checked)}
                            />
                          }
                          label="Active"
                        />
                        <IconButton
                          onClick={() => removeAddOn(index)}
                          color="error"
                          size="small"
                        >
                          <Delete fontSize="small" />
                        </IconButton>
                      </Stack>
                    </Grid>

                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Description"
                        value={addon.description || ''}
                        onChange={(e) => handleAddOnChange(index, 'description', e.target.value)}
                        size="small"
                      />
                    </Grid>
                  </Grid>
                </Paper>
              </Grid>
            ))}

            <Grid item xs={12}>
              <Button
                startIcon={<Add />}
                onClick={addAddOn}
                variant="outlined"
              >
                Add Custom Add-on
              </Button>
            </Grid>
          </Grid>
        )}

        {activeStep === 3 && (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Typography variant="h6" fontWeight="bold" mb={2}>
                Campaign Settings
              </Typography>
            </Grid>

            {/* Donation Settings */}
            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 2, borderRadius: 1 }}>
                <Typography variant="subtitle1" fontWeight="bold" mb={2}>
                  Donation Settings
                </Typography>
                
                <Stack spacing={2}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={formData.settings?.allowCustomAmount !== false}
                        onChange={(e) => handleNestedChange('settings', 'allowCustomAmount', e.target.checked)}
                      />
                    }
                    label="Allow Custom Amount"
                  />
                  
                  <FormControlLabel
                    control={
                      <Switch
                        checked={formData.settings?.allowMultiplePackages !== false}
                        onChange={(e) => handleNestedChange('settings', 'allowMultiplePackages', e.target.checked)}
                      />
                    }
                    label="Allow Multiple Packages"
                  />
                  
                  <FormControlLabel
                    control={
                      <Switch
                        checked={formData.settings?.requireServiceDate !== false}
                        onChange={(e) => handleNestedChange('settings', 'requireServiceDate', e.target.checked)}
                      />
                    }
                    label="Require Service Date"
                  />
                  
                  <FormControlLabel
                    control={
                      <Switch
                        checked={formData.settings?.requireParcelName !== false}
                        onChange={(e) => handleNestedChange('settings', 'requireParcelName', e.target.checked)}
                      />
                    }
                    label="Require Parcel Name"
                  />
                  
                  <FormControlLabel
                    control={
                      <Switch
                        checked={formData.settings?.showQRCode !== false}
                        onChange={(e) => handleNestedChange('settings', 'showQRCode', e.target.checked)}
                      />
                    }
                    label="Show QR Code"
                  />
                </Stack>
              </Paper>
            </Grid>

            {/* Location Settings */}
            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 2, borderRadius: 1 }}>
                <Typography variant="subtitle1" fontWeight="bold" mb={2}>
                  Location Settings
                </Typography>
                
                <Stack spacing={2}>
                  <TextField
                    fullWidth
                    label="Default Country"
                    value={formData.settings?.defaultCountry || 'India'}
                    onChange={(e) => handleNestedChange('settings', 'defaultCountry', e.target.value)}
                  />
                  
                  <TextField
                    fullWidth
                    label="Default Country Code"
                    value={formData.settings?.defaultCountryCode || '+91'}
                    onChange={(e) => handleNestedChange('settings', 'defaultCountryCode', e.target.value)}
                  />
                </Stack>
              </Paper>
            </Grid>

            {/* SEO Settings */}
            <Grid item xs={12}>
              <Divider sx={{ my: 3 }} />
              <Typography variant="h6" fontWeight="bold" mb={2}>
                SEO Settings
              </Typography>
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Meta Title"
                value={formData.metaTitle || ''}
                onChange={(e) => handleInputChange('metaTitle', e.target.value)}
                helperText="Title for search engines (leave blank to use campaign title)"
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Meta Description"
                value={formData.metaDescription || ''}
                onChange={(e) => handleInputChange('metaDescription', e.target.value)}
                multiline
                rows={3}
                helperText="Description for search engines (leave blank to use short description)"
              />
            </Grid>

            {/* Target Amount */}
            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 2, borderRadius: 1, mt: 2 }}>
                <Typography variant="subtitle1" fontWeight="bold" mb={2}>
                  Fundraising Goal
                </Typography>
                <TextField
                  fullWidth
                  label="Target Amount (₹)"
                  type="number"
                  value={formData.targetAmount || ''}
                  onChange={(e) => handleInputChange('targetAmount', e.target.value ? Number(e.target.value) : undefined)}
                  helperText="Leave blank for no target"
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">₹</InputAdornment>
                    ),
                  }}
                />
              </Paper>
            </Grid>
          </Grid>
        )}

        {/* Navigation Buttons */}
        <Box display="flex" justifyContent="space-between" mt={4} pt={2} borderTop={1}>
          <Button
            onClick={handleBack}
            disabled={activeStep === 0}
            startIcon={<ArrowBack />}
          >
            Back
          </Button>

          {activeStep === FORM_STEPS.length - 1 ? (
            <Button
              variant="contained"
              onClick={handleSubmit}
              startIcon={saving ? <CircularProgress size={20} /> : <Save />}
              disabled={saving || subcategoryWarning.show}
            >
              {saving ? 'Saving...' : 'Create Campaign'}
            </Button>
          ) : (
            <Button
              variant="contained"
              onClick={handleNext}
              endIcon={<ArrowBack sx={{ transform: 'rotate(180deg)' }} />}
            >
              Next
            </Button>
          )}
        </Box>

        {/* Validation Alert */}
        {validateForm().length > 0 && activeStep === 0 && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {validateForm()[0]}
          </Alert>
        )}

        {/* Subcategory Warning Alert */}
        {subcategoryWarning.show && (
          <Alert 
            severity="error" 
            sx={{ mt: 2 }}
            action={
              <Button 
                color="inherit" 
                size="small"
                onClick={() => setSubcategoryWarning({ show: false, message: '' })}
              >
                Dismiss
              </Button>
            }
          >
            {subcategoryWarning.message}
          </Alert>
        )}
      </Paper>
    </Container>
  );
};

export default CampaignCreatePage;