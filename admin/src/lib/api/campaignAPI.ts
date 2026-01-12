// src/lib/api/campaignAPI.ts
import axiosClient from '../axiosClient';

// Campaign API Service
export const campaignAPI = {
  // Get all campaigns with filters - ADMIN ONLY (includes inactive)
  getAllCampaignsAdmin: (params = {}) => {
    const filterParams: any = {};
    
    // Add filter parameters
    if (params.status && params.status !== 'all') filterParams.status = params.status;
    if (params.category && params.category !== 'all') filterParams.category = params.category;
    if (params.subCategory && params.subCategory !== 'all') filterParams.subCategory = params.subCategory;
    if (params.search) filterParams.search = params.search;
    if (params.featured !== undefined) filterParams.featured = params.featured;
    if (params.trending !== undefined) filterParams.trending = params.trending;
    
    return axiosClient.get('/campaigns/admin/all', { params: filterParams });
  },

  // Get single campaign by ID - ADMIN ONLY (includes inactive)
  getCampaignByIdAdmin: (id: string) => {
    if (!id) {
      throw new Error('Campaign ID is required');
    }
    return axiosClient.get(`/campaigns/admin/${id}`);
  },

  // Get all ACTIVE campaigns (public) - for public pages
  getAllCampaignsPublic: (params = {}) => {
    const filterParams: any = {};
    
    // Add filter parameters (public route only returns active campaigns)
    if (params.category && params.category !== 'all') filterParams.category = params.category;
    if (params.subCategory && params.subCategory !== 'all') filterParams.subCategory = params.subCategory;
    if (params.search) filterParams.search = params.search;
    if (params.featured !== undefined) filterParams.featured = params.featured;
    if (params.trending !== undefined) filterParams.trending = params.trending;
    
    return axiosClient.get('/campaigns', { params: filterParams });
  },

  // Get single ACTIVE campaign by ID (public)
  getCampaignByIdPublic: (id: string) => {
    if (!id) {
      throw new Error('Campaign ID is required');
    }
    return axiosClient.get(`/campaigns/${id}`);
  },

  // Create new campaign - ADMIN ONLY
  createCampaign: (formData: FormData) => {
    if (!formData || !(formData instanceof FormData)) {
      throw new Error('FormData is required for creating campaign');
    }
    
    return axiosClient.post('/campaigns', formData, {
      headers: { 
        'Content-Type': 'multipart/form-data',
      },
      timeout: 60000
    });
  },

  // Update campaign - ADMIN ONLY
  updateCampaign: (id: string, formData: FormData) => {
    if (!id) {
      throw new Error('Campaign ID is required for update');
    }
    if (!formData || !(formData instanceof FormData)) {
      throw new Error('FormData is required for updating campaign');
    }
    
    return axiosClient.put(`/campaigns/${id}`, formData, {
      headers: { 
        'Content-Type': 'multipart/form-data',
      },
      timeout: 60000
    });
  },

  // Delete campaign - ADMIN ONLY
  deleteCampaign: (id: string) => {
    if (!id) {
      throw new Error('Campaign ID is required for deletion');
    }
    return axiosClient.delete(`/campaigns/${id}`);
  },

  // Search campaigns (public)
  searchCampaigns: (query: string, limit = 10) => {
    if (!query || query.trim() === '') {
      throw new Error('Search query is required');
    }
    
    return axiosClient.get('/campaigns/search', {
      params: { q: query, limit }
    });
  },

  // Like campaign - PROTECTED
  likeCampaign: (id: string) => {
    if (!id) {
      throw new Error('Campaign ID is required for like');
    }
    return axiosClient.post(`/campaigns/${id}/like`);
  },

  // Get campaigns by category (public)
  getCampaignsByCategory: (categorySlug: string) => {
    if (!categorySlug) {
      throw new Error('Category slug is required');
    }
    
    return axiosClient.get(`/campaigns/category/${categorySlug}`);
  },

  // Get campaign by subcategory (public) - Returns single campaign
  getCampaignBySubCategory: (subCategorySlug: string) => {
    if (!subCategorySlug) {
      throw new Error('Subcategory slug is required');
    }
    
    return axiosClient.get(`/campaigns/subcategory/${subCategorySlug}`);
  },

  // Check subcategory availability (any status) - with exclude option for edit mode
  checkSubcategoryAvailability: (subCategorySlug: string, excludeId?: string) => {
    if (!subCategorySlug) {
      throw new Error('Subcategory slug is required');
    }
    
    const params: any = {};
    if (excludeId) {
      params.excludeId = excludeId;
    }
    
    return axiosClient.get(`/campaigns/check-subcategory/${subCategorySlug}`, { params });
  },

  // Get all subcategories
  getAllSubcategories: () => {
    return axiosClient.get('/campaigns/subcategories/all');
  }
};

// Helper function to prepare form data
export const prepareCampaignFormData = (data: any) => {
  const formData = new FormData();

  // Add text fields
  Object.keys(data).forEach(key => {
    const value = data[key];
    
    if (value === null || value === undefined || value === '') return;
    
    if (Array.isArray(value)) {
      formData.append(key, JSON.stringify(value));
    } else if (typeof value === 'object' && !(value instanceof File)) {
      formData.append(key, JSON.stringify(value));
    } else if (value instanceof File) {
      formData.append(key, value);
    } else {
      formData.append(key, value.toString());
    }
  });

  return formData;
};

// Helper function to extract categories and subcategories from campaigns
export const extractCategoriesFromCampaigns = (campaigns: any[]) => {
  const categoriesMap = new Map();
  const subCategoriesMap = new Map();
  
  campaigns.forEach(campaign => {
    if (campaign.category) {
      const catSlug = campaign.category.slug || campaign.category.id;
      if (!categoriesMap.has(catSlug)) {
        categoriesMap.set(catSlug, {
          name: campaign.category.name,
          slug: catSlug,
          icon: campaign.category.icon,
          color: campaign.category.color
        });
      }
    }
    
    if (campaign.subCategory) {
      const subCatSlug = campaign.subCategory.slug;
      if (!subCategoriesMap.has(subCatSlug)) {
        subCategoriesMap.set(subCatSlug, {
          name: campaign.subCategory.name,
          slug: subCatSlug
        });
      }
    }
  });
  
  return {
    categories: Array.from(categoriesMap.values()),
    subCategories: Array.from(subCategoriesMap.values())
  };
};

// Helper function to calculate stats from campaigns
export const calculateCampaignStats = (campaigns: any[]) => {
  const overall = {
    totalCampaigns: campaigns.length,
    totalRaised: campaigns.reduce((sum, camp) => sum + (camp.raisedAmount || 0), 0),
    totalDonors: campaigns.reduce((sum, camp) => sum + (camp.donorCount || 0), 0),
  };
  
  const featured = {
    featuredCampaigns: campaigns.filter(camp => camp.featured).length
  };
  
  const byStatus = {
    active: campaigns.filter(camp => camp.status === 'active').length,
    draft: campaigns.filter(camp => camp.status === 'draft').length,
    paused: campaigns.filter(camp => camp.status === 'paused').length,
    completed: campaigns.filter(camp => camp.status === 'completed').length
  };
  
  return { overall, featured, byStatus };
};

// Helper to generate slug
export const generateSlug = (text: string): string => {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/--+/g, '-')
    .trim();
};

// Helper to get default subcategories
export const getDefaultSubcategories = (categoryId: string) => {
  const DEFAULT_SUBCATEGORIES: Record<string, Array<{name: string, basePrice: number}>> = {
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
  
  return DEFAULT_SUBCATEGORIES[categoryId] || [];
};

// Helper to get categories
export const getCategories = () => {
  return [
    { id: 'food-support', name: 'Food Support', icon: '🍱', color: '#FF6B6B', isActive: true },
    { id: 'child-education', name: 'Child Care & Education', icon: '📚', color: '#4ECDC4', isActive: true },
    { id: 'animal-welfare', name: 'Animal Welfare', icon: '🐶', color: '#FFD166', isActive: true },
    { id: 'healthcare', name: 'Healthcare Support', icon: '🏥', color: '#06D6A0', isActive: true },
    { id: 'community-dev', name: 'Community Development', icon: '🏘️', color: '#118AB2', isActive: true },
    { id: 'special-events', name: 'Special Events', icon: '🎉', color: '#EF476F', isActive: true },
    { id: 'orphanage', name: 'Orphanage Support', icon: '🏠', color: '#073B4C', isActive: true },
    { id: 'emergency', name: 'Emergency Relief', icon: '🚨', color: '#7209B7', isActive: true },
    { id: 'women-empowerment', name: 'Women Empowerment', icon: '👩', color: '#F72585', isActive: true },
    { id: 'senior-care', name: 'Senior Citizen Care', icon: '👴', color: '#3A0CA3', isActive: true },
  ];
};