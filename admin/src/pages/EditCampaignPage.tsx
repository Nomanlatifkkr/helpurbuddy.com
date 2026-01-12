// src/pages/campaigns/EditCampaignPage.tsx
import React, { useState, useEffect, useRef } from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
  Button,
  Grid,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormControlLabel,
  Switch,
  Divider,
  Chip,
  IconButton,
  Alert,
  CircularProgress,
  CardMedia,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Stepper,
  Step,
  StepLabel,
  Tooltip,
  InputAdornment,
  Autocomplete,
} from '@mui/material';
import {
  Save as SaveIcon,
  ArrowBack as ArrowBackIcon,
  CloudUpload as CloudUploadIcon,
  Delete as DeleteIcon,
  Add as AddIcon,
  Title as TitleIcon,
  Category as CategoryIcon,
  AddPhotoAlternate as AddPhotoAlternateIcon,
  Edit as EditIcon,
  Close as CloseIcon,
  Visibility as VisibilityIcon,
  Warning as WarningIcon,
  Cancel as CancelIcon,
} from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-hot-toast';

import LoadingSpinner from '../components/common/LoadingSpinner';
import { campaignAPI } from '../lib/api/campaignAPI';
import type { Campaign, Package, AddOn, CampaignSettings } from '../types/Campaign';

// Campaign categories
const CAMPAIGN_CATEGORIES = [
  { id: 'food-support', name: 'Food Support', icon: '🍱', color: '#FF6B6B' },
  { id: 'child-education', name: 'Child Care & Education', icon: '📚', color: '#4ECDC4' },
  { id: 'animal-welfare', name: 'Animal Welfare', icon: '🐶', color: '#FFD166' },
  { id: 'healthcare', name: 'Healthcare Support', icon: '🏥', color: '#06D6A0' },
  { id: 'community-dev', name: 'Community Development', icon: '🏘️', color: '#118AB2' },
  { id: 'special-events', name: 'Special Events', icon: '🎉', color: '#EF476F' },
  { id: 'orphanage', name: 'Orphanage Support', icon: '🏠', color: '#073B4C' },
  { id: 'emergency', name: 'Emergency Relief', icon: '🚨', color: '#7209B7' },
  { id: 'women-empowerment', name: 'Women Empowerment', icon: '👩', color: '#F72585' },
  { id: 'senior-care', name: 'Senior Citizen Care', icon: '👴', color: '#3A0CA3' },
];

// Default subcategories
const DEFAULT_SUBCATEGORIES: Record<string, Array<{ name: string; basePrice: number }>> = {
  'food-support': [
    { name: 'Feed a Homeless Person', basePrice: 50 },
    { name: 'Veg Biryani', basePrice: 150 },
    { name: 'Cow Feeding', basePrice: 300 },
    { name: 'Thaali Meals', basePrice: 120 },
    { name: 'Feed a Stray Dog', basePrice: 35 },
    { name: 'Grocery Kit', basePrice: 500 },
  ],
  'child-education': [
    { name: 'Child Care Kit', basePrice: 200 },
    { name: 'Educate a Child', basePrice: 5000 },
    { name: 'Mosquito Net', basePrice: 120 },
    { name: 'Winter Sweater', basePrice: 150 },
    { name: 'School Supplies', basePrice: 300 },
  ],
  'animal-welfare': [
    { name: 'Feed Stray Dogs', basePrice: 100 },
    { name: 'Bird House', basePrice: 200 },
    { name: 'Animal Treatment', basePrice: 500 },
    { name: 'Water Bowls', basePrice: 80 },
  ],
  'healthcare': [
    { name: 'Hearing Aid', basePrice: 2500 },
    { name: 'Wheelchair', basePrice: 3500 },
    { name: 'Medical Kit', basePrice: 300 },
    { name: 'Health Camp', basePrice: 2000 },
  ],
  'community-dev': [
    { name: 'Plant a Tree', basePrice: 100 },
    { name: 'Tailoring Machine', basePrice: 2500 },
    { name: 'Grocery Kit', basePrice: 800 },
    { name: 'Clean Water Project', basePrice: 5000 },
    { name: 'Blanket', basePrice: 200 },
  ],
  'special-events': [
    { name: 'Birthday Celebration', basePrice: 500 },
    { name: 'Festival Gifts', basePrice: 300 },
    { name: 'Christmas Joy', basePrice: 250 },
    { name: 'Birthday Cake', basePrice: 1600 },
  ],
  'orphanage': [
    { name: 'Monthly Sponsorship', basePrice: 1000 },
    { name: 'Infrastructure', basePrice: 5000 },
    { name: 'Educational Support', basePrice: 1500 },
    { name: 'Nutrition Program', basePrice: 800 },
  ],
  'emergency': [
    { name: 'Disaster Relief Kit', basePrice: 1500 },
    { name: 'Temporary Shelter', basePrice: 2000 },
    { name: 'Clean Drinking Water', basePrice: 800 },
    { name: 'Medical Aid Camp', basePrice: 3000 },
  ],
  'women-empowerment': [
    { name: 'Vocational Training', basePrice: 2500 },
    { name: 'Microfinance Loan', basePrice: 5000 },
    { name: 'Health & Hygiene Kit', basePrice: 400 },
    { name: 'Digital Literacy', basePrice: 1200 },
  ],
  'senior-care': [
    { name: 'Monthly Care Kit', basePrice: 600 },
    { name: 'Companionship Program', basePrice: 800 },
    { name: 'Mobility Aid', basePrice: 450 },
    { name: 'Winter Care Package', basePrice: 700 },
  ],
};

const FORM_STEPS = [
  'Basic Information',
  'Content & Images',
  'Packages & Add-ons',
  'Settings & SEO',
];

const defaultSettings: CampaignSettings = {
  allowCustomAmount: true,
  allowMultiplePackages: true,
  requireServiceDate: true,
  requireParcelName: true,
  showQRCode: true,
  defaultCountry: 'India',
  defaultCountryCode: '+91',
};

const defaultCampaign: Campaign = {
  _id: '',
  title: '',
  slug: '',
  category: {
    id: 'food-support',
    name: 'Food Support',
    slug: 'food-support',
    icon: '🍱',
    color: '#FF6B6B',
    isActive: true,
  },
  subCategory: {
    name: '',
    slug: '',
    basePrice: 50,
  },
  shortDescription: '',
  longDescription: '',
  featuredImage: null,
  images: [],
  basePrice: 50,
  unit: '/Child',
  currency: 'INR',
  packages: [],
  addOns: [],
  targetAmount: undefined,
  raisedAmount: 0,
  donorCount: 0,
  likes: 0,
  likedBy: [],
  status: 'draft',
  createdBy: null,
  views: 0,
  shares: 0,
  featured: false,
  trending: false,
  order: 0,
  keywords: [],
  metaTitle: '',
  metaDescription: '',
  highlights: [],
  settings: defaultSettings,
  recentDonors: [],
  lastDonationAt: undefined,
  createdAt: new Date(),
  updatedAt: new Date(),
  __v: 0,
};

interface SubcategoryWarning {
  show: boolean;
  message: string;
  existingCampaign?: { title: string; _id: string; status: string };
}

const EditCampaignPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [isCustomSubcategory, setIsCustomSubcategory] = useState(false);
  const [subcategoryWarning, setSubcategoryWarning] = useState<SubcategoryWarning>({ 
    show: false, 
    message: '' 
  });
  const [existingSubcategories, setExistingSubcategories] = useState<string[]>([]);
  const [checkingSubcategory, setCheckingSubcategory] = useState(false);
  const [imageDialogOpen, setImageDialogOpen] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  
  // Separate state for files
  const [featuredImageFile, setFeaturedImageFile] = useState<File | null>(null);
  const [additionalImageFiles, setAdditionalImageFiles] = useState<File[]>([]);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [existingImages, setExistingImages] = useState<{ url: string; publicId?: string }[]>([]);
  const [formData, setFormData] = useState<Campaign>(defaultCampaign);

  // Form refs
  const featuredImageRef = useRef<HTMLInputElement>(null);
  const additionalImagesRef = useRef<HTMLInputElement>(null);

  // Fetch campaign data
  useEffect(() => {
    if (id) {
      fetchCampaign();
      loadExistingSubcategories();
    }
  }, [id]);

  const fetchCampaign = async () => {
    try {
      setLoading(true);
      
      const response = await campaignAPI.getCampaignByIdAdmin(id!);
      
      if (response.data) {
        const campaignData = response.data;
        
        // Ensure arrays exist
        const processedData = {
          ...campaignData,
          packages: campaignData.packages || [],
          addOns: campaignData.addOns || [],
          images: campaignData.images || [],
          keywords: campaignData.keywords || [],
          highlights: campaignData.highlights || [],
          settings: campaignData.settings || defaultSettings,
          currency: campaignData.currency || 'INR',
          unit: campaignData.unit || '/Child',
        };

        // Check if subcategory is custom
        const categoryId = processedData.category.slug || 'food-support';
        const defaultSubcategories = DEFAULT_SUBCATEGORIES[categoryId] || [];
        const isCustom = !defaultSubcategories.some((sub) => sub.name === processedData.subCategory.name);
        setIsCustomSubcategory(isCustom);

        // Set form data
        setFormData(processedData);

        // Set preview image
        if (processedData.featuredImage?.url) {
          setPreviewImage(processedData.featuredImage.url);
        }

        // Set existing images
        if (processedData.images && processedData.images.length > 0) {
          setExistingImages(processedData.images);
        }
      } else {
        const errorMessage = response.data?.message || 'Failed to load campaign';
        toast.error(errorMessage);
        navigate('/campaigns');
      }
    } catch (error: any) {
      console.error('Fetch campaign error:', error);
      
      let errorMessage = 'Failed to load campaign';
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      toast.error(errorMessage);
      
      if (error.response?.status === 404) {
        setTimeout(() => {
          navigate('/campaigns');
        }, 2000);
      }
    } finally {
      setLoading(false);
    }
  };

  // Load existing subcategories
  const loadExistingSubcategories = async () => {
    try {
      const response = await campaignAPI.getAllSubcategories();
      if (response.data?.success) {
        setExistingSubcategories(response.data.data.map((sub: any) => sub.name));
      }
    } catch (error) {
      console.error('Failed to load subcategories:', error);
    }
  };

  // Handle input changes
  const handleInputChange = (field: keyof Campaign, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleNestedChange = (parent: keyof Campaign, field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [parent]: {
        ...(prev[parent] as any),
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
          id: category.id,
          name: category.name,
          slug: category.id,
          icon: category.icon,
          color: category.color,
          isActive: true,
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

  // Check subcategory availability
  const checkSubcategoryAvailability = async (slug: string, subcategoryName?: string): Promise<boolean> => {
    if (!slug) return true;
    
    setCheckingSubcategory(true);
    try {
      // Pass current campaign ID to exclude from duplicate check
      const response = await campaignAPI.checkSubcategoryAvailability(slug, id);
      if (response.data?.success) {
        if (!response.data.data.isAvailable && response.data.data.existingCampaign) {
          const existing = response.data.data.existingCampaign;
          // In edit mode, check if it's the same campaign
          if (existing._id === id) {
            return true; // It's the same campaign, so it's okay
          }
          
          const message = `Another campaign already exists for this subcategory: "${existing.title}" (${existing.status}). Each subcategory can have only one campaign.`;
          
          setSubcategoryWarning({
            show: true,
            message,
            existingCampaign: existing
          });
          return false;
        } else {
          setSubcategoryWarning({ show: false, message: '' });
          return true;
        }
      }
      return true;
    } catch (error) {
      console.error('Error checking subcategory availability:', error);
      return true;
    } finally {
      setCheckingSubcategory(false);
    }
  };

  // Handle subcategory change (from dropdown)
  const handleSubCategoryChange = async (subCategoryName: string) => {
    if (!subCategoryName) return;
    
    const categoryId = formData.category.slug || 'food-support';
    const subCatList = DEFAULT_SUBCATEGORIES[categoryId] || [];
    const subCat = subCatList.find(s => s.name === subCategoryName);
    
    if (subCat) {
      const subCategorySlug = subCategoryName.toLowerCase().replace(/\s+/g, '-');
      const isAvailable = await checkSubcategoryAvailability(subCategorySlug, subCategoryName);
      
      if (isAvailable) {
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

  // Handle custom subcategory input
  const handleCustomSubcategoryInput = async (name: string) => {
    if (!name.trim()) return;
    
    const subCategorySlug = name.toLowerCase().replace(/\s+/g, '-');
    const isAvailable = await checkSubcategoryAvailability(subCategorySlug, name);
    
    if (isAvailable) {
      setFormData(prev => ({
        ...prev,
        subCategory: {
          name: name.trim(),
          slug: subCategorySlug,
          basePrice: prev.subCategory.basePrice || prev.basePrice,
        },
      }));
      setIsCustomSubcategory(true);
    }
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
    // Also update formData images to reflect deletion
    setFormData(prev => ({
      ...prev,
      images: newExistingImages,
    }));
  };

  const removeAdditionalImage = (index: number) => {
    setAdditionalImageFiles(prev => prev.filter((_, i) => i !== index));
  };

  // Handle packages
  const handlePackageChange = (index: number, field: keyof Package, value: any) => {
    const updatedPackages = [...formData.packages];
    (updatedPackages[index] as any)[field] = value;
    setFormData(prev => ({ ...prev, packages: updatedPackages }));
  };

  const addPackage = () => {
    const newPackage: Package = {
      name: `Package ${formData.packages.length + 1}`,
      type: 'custom',
      description: '',
      price: 0,
      icon: '',
      features: [],
      isActive: true,
      requiresUpload: false,
      uploadType: 'image',
      maxSize: 5,
      allowedFormats: ['jpg', 'jpeg', 'png'],
      order: formData.packages.length + 1,
    };
    setFormData(prev => ({
      ...prev,
      packages: [...prev.packages, newPackage],
    }));
  };

  const removePackage = (index: number) => {
    const newPackages = formData.packages.filter((_, i) => i !== index);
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
  const handleAddOnChange = (index: number, field: keyof AddOn, value: any) => {
    const updatedAddOns = [...formData.addOns];
    (updatedAddOns[index] as any)[field] = value;
    setFormData(prev => ({ ...prev, addOns: updatedAddOns }));
  };

  const addAddOn = () => {
    const newAddOn: AddOn = {
      name: `Add-on ${formData.addOns.length + 1}`,
      description: '',
      price: 0,
      icon: '',
      image: '',
      isActive: true,
      order: formData.addOns.length + 1,
    };
    setFormData(prev => ({
      ...prev,
      addOns: [...prev.addOns, newAddOn],
    }));
  };

  const removeAddOn = (index: number) => {
    const newAddOns = formData.addOns.filter((_, i) => i !== index);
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

  // Handle keywords
  const handleAddKeyword = (keyword: string) => {
    if (keyword.trim() && !formData.keywords.includes(keyword.trim())) {
      setFormData(prev => ({
        ...prev,
        keywords: [...prev.keywords, keyword.trim()],
      }));
    }
  };

  const handleRemoveKeyword = (keyword: string) => {
    setFormData(prev => ({
      ...prev,
      keywords: prev.keywords.filter(k => k !== keyword),
    }));
  };

  // Form validation
  const validateForm = (): string[] => {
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
      if (!checkResult && (!id || subcategoryWarning.existingCampaign?._id !== id)) {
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
      formDataToSend.append('unit', formData.unit);
      formDataToSend.append('status', formData.status);
      formDataToSend.append('featured', formData.featured.toString());
      formDataToSend.append('trending', formData.trending.toString());
      formDataToSend.append('order', formData.order.toString());
      formDataToSend.append('currency', formData.currency || 'INR');
      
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

      // Add images array (existing images after removals)
      if (existingImages.length > 0) {
        formDataToSend.append('images', JSON.stringify(existingImages));
      }

      // Add files
      if (featuredImageFile) {
        formDataToSend.append('featuredImage', featuredImageFile);
      }
      
      additionalImageFiles.forEach(file => {
        formDataToSend.append('images', file);
      });

      const response = await campaignAPI.updateCampaign(id!, formDataToSend);

      if (response.data?.success) {
        toast.success('Campaign updated successfully');
        navigate('/campaigns');
      } else {
        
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
        toast.error(error.response?.data?.message || 'Failed to update campaign');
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

  // Handle delete campaign
  const handleDeleteCampaign = async () => {
    try {
      setSaving(true);
      const response = await campaignAPI.deleteCampaign(id!);
      
      if (response.data) {
        toast.success('Campaign deleted successfully');
        navigate('/campaigns');
      } else {
        toast.error(response.data?.message || 'Failed to delete campaign');
      }
    } catch (error: any) {
      console.error('Delete error:', error);
      toast.error(error.response?.data?.message || 'Failed to delete campaign');
    } finally {
      setSaving(false);
      setDeleteDialogOpen(false);
    }
  };

  // Get available subcategories based on selected category
  const getAvailableSubCategories = () => {
    const categoryId = formData.category.slug || 'food-support';
    return DEFAULT_SUBCATEGORIES[categoryId] || [];
  };

  // Get subcategories already used in the system
  const getUsedSubcategories = () => {
    const categoryId = formData.category.slug || 'food-support';
    const allSubcategories = DEFAULT_SUBCATEGORIES[categoryId] || [];
    return allSubcategories.filter(sub => existingSubcategories.includes(sub.name));
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!formData._id) {
    return (
      <Container maxWidth="lg">
        <Alert severity="error" sx={{ mt: 3 }}>
          Campaign not found. Redirecting to campaigns list...
        </Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/campaigns')}
          sx={{ mb: 2 }}
        >
          Back to Campaigns
        </Button>
        
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box>
            <Typography variant="h4" component="h1">
              Edit Campaign: {formData.title}
            </Typography>
            <Typography variant="subtitle1" color="text.secondary" sx={{ mt: 1 }}>
              Campaign ID: {formData._id} • Status: {formData.status} • 
              Created: {new Date(formData.createdAt).toLocaleDateString()}
            </Typography>
          </Box>
          
          <Box>
            <Button
              variant="outlined"
              color="error"
              startIcon={<DeleteIcon />}
              onClick={() => setDeleteDialogOpen(true)}
              sx={{ mr: 2 }}
              disabled={saving}
            >
              Delete
            </Button>
            <Button
              variant="contained"
              color="primary"
              startIcon={<SaveIcon />}
              onClick={handleSubmit}
              disabled={saving}
            >
              {saving ? <CircularProgress size={24} /> : 'Save Changes'}
            </Button>
          </Box>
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

      {/* Subcategory Warning Dialog */}
      <Dialog 
        open={subcategoryWarning.show} 
        onClose={() => setSubcategoryWarning({ show: false, message: '' })}
        maxWidth="md"
      >
        <DialogTitle>
          <Box display="flex" alignItems="center" gap={1}>
            <WarningIcon color="warning" />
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
                  onClick={() => navigate(`/campaigns/edit/${subcategoryWarning.existingCampaign?._id}`)}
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
                      <TitleIcon />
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
                      <CategoryIcon />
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
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </Box>
                    <TextField
                      fullWidth
                      label="Custom Subcategory Name"
                      value={formData.subCategory.name}
                      onChange={(e) => handleCustomSubcategoryInput(e.target.value)}
                      helperText="Enter a unique name for the subcategory"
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
                        const isUsed = existingSubcategories.includes(subCat.name) && 
                          (formData.subCategory.name !== subCat.name);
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
              <Box sx={{ mb: 2 }}>
                {(formData.highlights || []).map((highlight, index) => (
                  <Box key={index} display="flex" gap={1} alignItems="center" sx={{ mb: 1 }}>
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
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Box>
                ))}
                <Button
                  startIcon={<AddIcon />}
                  onClick={addHighlight}
                  variant="outlined"
                  size="small"
                >
                  Add Highlight
                </Button>
              </Box>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Display Order"
                type="number"
                value={formData.order}
                onChange={(e) => handleInputChange('order', Number(e.target.value))}
                helperText="Lower numbers appear first (0 = highest priority)"
              />
            </Grid>

            <Grid item xs={12}>
              <Box display="flex" gap={3}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={formData.featured}
                      onChange={(e) => handleInputChange('featured', e.target.checked)}
                    />
                  }
                  label="Featured Campaign"
                />
                <FormControlLabel
                  control={
                    <Switch
                      checked={formData.trending}
                      onChange={(e) => handleInputChange('trending', e.target.checked)}
                    />
                  }
                  label="Trending Campaign"
                />
              </Box>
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
                      <DeleteIcon color="error" />
                    </IconButton>
                  </Box>
                ) : formData.featuredImage?.url ? (
                  <Box position="relative" mb={2}>
                    <CardMedia
                      component="img"
                      height="200"
                      image={formData.featuredImage.url}
                      sx={{ borderRadius: 1, objectFit: 'cover' }}
                    />
                    <IconButton
                      onClick={() => {
                        setFormData(prev => ({ ...prev, featuredImage: null }));
                      }}
                      sx={{ position: 'absolute', top: 8, right: 8, bgcolor: 'white' }}
                    >
                      <DeleteIcon color="error" />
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
                    onClick={() => featuredImageRef.current?.click()}
                  >
                    <CloudUploadIcon sx={{ fontSize: 40, mb: 1, color: 'text.secondary' }} />
                    <Typography>Upload Featured Image</Typography>
                  </Box>
                )}

                <input
                  ref={featuredImageRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    if (e.target.files?.[0]) {
                      handleFeaturedImageUpload(e.target.files[0]);
                    }
                  }}
                  style={{ display: 'none' }}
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
                  onClick={() => additionalImagesRef.current?.click()}
                >
                  <AddPhotoAlternateIcon sx={{ fontSize: 40, mb: 1, color: 'text.secondary' }} />
                  <Typography>Upload Multiple Images</Typography>
                </Box>

                <input
                  ref={additionalImagesRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => {
                    if (e.target.files) {
                      handleAdditionalImagesUpload(Array.from(e.target.files));
                    }
                  }}
                  style={{ display: 'none' }}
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
                        sx={{ borderRadius: 1, objectFit: 'cover', cursor: 'pointer' }}
                        onClick={() => {
                          setSelectedImageIndex(index);
                          setImageDialogOpen(true);
                        }}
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
                        <DeleteIcon fontSize="small" color="error" />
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
                        <DeleteIcon fontSize="small" color="error" />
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

            {formData.packages.map((pkg, index) => (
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
                      <TextField
                        fullWidth
                        label="Type"
                        value={pkg.type}
                        onChange={(e) => handlePackageChange(index, 'type', e.target.value)}
                        helperText="e.g., image, video, cake"
                      />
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
                      <Box display="flex" alignItems="center" gap={1}>
                        <FormControlLabel
                          control={
                            <Switch
                              checked={pkg.isActive}
                              onChange={(e) => handlePackageChange(index, 'isActive', e.target.checked)}
                            />
                          }
                          label=""
                        />
                        <IconButton
                          onClick={() => removePackage(index)}
                          color="error"
                        >
                          <DeleteIcon />
                        </IconButton>
                      </Box>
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
                startIcon={<AddIcon />}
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

            {formData.addOns.map((addon, index) => (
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
                      <Box display="flex" alignItems="center" gap={1}>
                        <FormControlLabel
                          control={
                            <Switch
                              checked={addon.isActive}
                              onChange={(e) => handleAddOnChange(index, 'isActive', e.target.checked)}
                            />
                          }
                          label=""
                        />
                        <IconButton
                          onClick={() => removeAddOn(index)}
                          color="error"
                          size="small"
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Box>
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
                startIcon={<AddIcon />}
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
                
                <Box display="flex" flexDirection="column" gap={2}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={formData.settings?.allowCustomAmount ?? true}
                        onChange={(e) => handleNestedChange('settings', 'allowCustomAmount', e.target.checked)}
                      />
                    }
                    label="Allow Custom Amount"
                  />
                  
                  <FormControlLabel
                    control={
                      <Switch
                        checked={formData.settings?.allowMultiplePackages ?? true}
                        onChange={(e) => handleNestedChange('settings', 'allowMultiplePackages', e.target.checked)}
                      />
                    }
                    label="Allow Multiple Packages"
                  />
                  
                  <FormControlLabel
                    control={
                      <Switch
                        checked={formData.settings?.requireServiceDate ?? true}
                        onChange={(e) => handleNestedChange('settings', 'requireServiceDate', e.target.checked)}
                      />
                    }
                    label="Require Service Date"
                  />
                  
                  <FormControlLabel
                    control={
                      <Switch
                        checked={formData.settings?.requireParcelName ?? true}
                        onChange={(e) => handleNestedChange('settings', 'requireParcelName', e.target.checked)}
                      />
                    }
                    label="Require Parcel Name"
                  />
                  
                  <FormControlLabel
                    control={
                      <Switch
                        checked={formData.settings?.showQRCode ?? true}
                        onChange={(e) => handleNestedChange('settings', 'showQRCode', e.target.checked)}
                      />
                    }
                    label="Show QR Code"
                  />
                </Box>
              </Paper>
            </Grid>

            {/* Location Settings */}
            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 2, borderRadius: 1 }}>
                <Typography variant="subtitle1" fontWeight="bold" mb={2}>
                  Location Settings
                </Typography>
                
                <Box display="flex" flexDirection="column" gap={2}>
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
                </Box>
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
            startIcon={<ArrowBackIcon />}
          >
            Back
          </Button>

          {activeStep === FORM_STEPS.length - 1 ? (
            <Button
              variant="contained"
              onClick={handleSubmit}
              startIcon={saving ? <CircularProgress size={20} /> : <SaveIcon />}
              disabled={saving || subcategoryWarning.show}
            >
              {saving ? 'Saving...' : 'Update Campaign'}
            </Button>
          ) : (
            <Button
              variant="contained"
              onClick={handleNext}
              endIcon={<ArrowBackIcon sx={{ transform: 'rotate(180deg)' }} />}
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

      {/* Action Buttons */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/campaigns')}
          disabled={saving}
        >
          Cancel
        </Button>
        
        <Box>
          
          <Button
            variant="contained"
            color="primary"
            startIcon={<SaveIcon />}
            onClick={handleSubmit}
            disabled={saving}
          >
            {saving ? <CircularProgress size={24} /> : 'Save Campaign'}
          </Button>
        </Box>
      </Box>

      {/* Image Preview Dialog */}
      <Dialog
        open={imageDialogOpen}
        onClose={() => setImageDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          Image Preview
          <IconButton
            sx={{ position: 'absolute', right: 8, top: 8 }}
            onClick={() => setImageDialogOpen(false)}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          {selectedImageIndex !== null && existingImages[selectedImageIndex] && (
            <Box sx={{ textAlign: 'center' }}>
              <img
                src={existingImages[selectedImageIndex].url}
                alt={`Image ${selectedImageIndex + 1}`}
                style={{ maxWidth: '100%', maxHeight: '500px', objectFit: 'contain' }}
              />
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setImageDialogOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
      >
        <DialogTitle>Delete Campaign</DialogTitle>
        <DialogContent>
          <Alert severity="warning" sx={{ mb: 2 }}>
            This action cannot be undone. All campaign data, images, and donor information will be permanently deleted.
          </Alert>
          <Typography>
            Are you sure you want to delete the campaign "<strong>{formData.title}</strong>"?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)} disabled={saving}>
            Cancel
          </Button>
          <Button
            onClick={handleDeleteCampaign}
            color="error"
            variant="contained"
            disabled={saving}
          >
            {saving ? <CircularProgress size={24} /> : 'Delete Campaign'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default EditCampaignPage;