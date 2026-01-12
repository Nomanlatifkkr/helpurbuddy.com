// src/pages/campaigns/CampaignsPage.tsx
import { Container } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useMemo, useState, useEffect } from 'react';
import { toast } from 'react-toastify';

import CampaignHeader from '../components/Campaigns/CampaignHeader';
import CampaignFilters from '../components/Campaigns/CampaignFilters';
import CampaignStats from '../components/Campaigns/CampaignStats';
import CampaignList from '../components/Campaigns/CampaignList';
import LoadingSpinner from '../components/common/LoadingSpinner';

import type { Campaign, CampaignFilters as FilterType } from '../types/Campaign';
import { 
  campaignAPI, 
  extractCategoriesFromCampaigns, 
  calculateCampaignStats,
  prepareCampaignFormData 
} from '../lib/api/campaignAPI';

const CampaignsPage = () => {
  const navigate = useNavigate();

  // State
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<any>(null);
  const [categories, setCategories] = useState<Array<{ name: string; slug: string }>>([]);
  const [subCategories, setSubCategories] = useState<Array<{ name: string; slug: string }>>([]);
  
  // Filters
  const [filters, setFilters] = useState<FilterType>({
    search: '',
    category: 'all',
    subCategory: 'all',
    status: 'all', // Admin can see all statuses
    featured: undefined,
    trending: undefined,
  });

  // Fetch campaigns - ADMIN route
  const fetchCampaigns = async () => {
    try {
      setLoading(true);
      
      // Use admin route to get all campaigns (including inactive)
      const response = await campaignAPI.getAllCampaignsAdmin(filters);
      
      if (response.success) {
        setCampaigns(response.data);
        
        // Extract categories and subcategories from campaigns
        const { categories: extractedCategories, subCategories: extractedSubCategories } = 
          extractCategoriesFromCampaigns(response.data);
        setCategories(extractedCategories);
        setSubCategories(extractedSubCategories);
        
        // Calculate stats from campaigns
        const calculatedStats = calculateCampaignStats(response.data);
        setStats(calculatedStats);
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to fetch campaigns');
      console.error('Error fetching campaigns:', error);
    } finally {
      setLoading(false);
    }
  };

  // Initial data fetch
  useEffect(() => {
    fetchCampaigns();
  }, [filters]); // Refetch when filters change

  // Handle filter changes
  const handleFilterChange = (key: keyof FilterType, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  // Handle clear filters
  const handleClearFilters = () => {
    setFilters({
      search: '',
      category: 'all',
      subCategory: 'all',
      status: 'all',
      featured: undefined,
      trending: undefined,
    });
  };

  // Handle campaign actions
  const handleFavorite = async (id: string, featured: boolean) => {
    try {
      // Create form data with updated featured status
      const formData = new FormData();
      formData.append('featured', (!featured).toString());
      
      const response = await campaignAPI.updateCampaign(id, formData);
      if (response.success) {
        // Update local state
        setCampaigns(prev =>
          prev.map(c =>
            c._id === id ? { ...c, featured: !c.featured } : c
          )
        );
        toast.success(featured ? 'Campaign unfeatured' : 'Campaign featured');
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to update campaign');
    }
  };

  const handleMenu = (action: string, campaign: Campaign) => {
    switch (action) {
      case 'edit':
        navigate(`/campaigns/edit/${campaign._id}`);
        break;
      case 'delete':
        if (window.confirm(`Delete campaign "${campaign.title}"?`)) {
          handleDeleteCampaign(campaign._id);
        }
        break;
      case 'view':
        // Navigate to public campaign page
        window.open(`/causes/${campaign.category?.slug || 'all'}/${campaign._id}`, '_blank');
        break;
      case 'duplicate':
        handleDuplicateCampaign(campaign);
        break;
    }
  };

  const handleDeleteCampaign = async (id: string) => {
    try {
      const response = await campaignAPI.deleteCampaign(id);
      if (response.success) {
        setCampaigns(prev => prev.filter(c => c._id !== id));
        toast.success('Campaign deleted successfully');
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete campaign');
    }
  };

  const handleDuplicateCampaign = async (campaign: Campaign) => {
    try {
      // Create a copy with "Copy of" prefix
      const duplicateData = {
        ...campaign,
        title: `Copy of ${campaign.title}`,
        status: 'draft',
        featured: false,
        trending: false,
      };
      
      // Remove fields that should not be duplicated
      delete duplicateData._id;
      delete duplicateData.createdAt;
      delete duplicateData.updatedAt;
      delete duplicateData.views;
      delete duplicateData.shares;
      delete duplicateData.likes;
      delete duplicateData.likedBy;
      delete duplicateData.raisedAmount;
      delete duplicateData.donorCount;
      delete duplicateData.recentDonors;
      delete duplicateData.slug;
      delete duplicateData.createdBy;
      
      const formData = prepareCampaignFormData(duplicateData);
      
      const response = await campaignAPI.createCampaign(formData);
      if (response.success) {
        toast.success('Campaign duplicated successfully');
        fetchCampaigns(); // Refresh list
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to duplicate campaign');
    }
  };

  // Calculate stats for display
  const displayStats = useMemo(() => {
    if (!stats) return [];

    return [
      {
        label: 'Total Campaigns',
        value: stats.overall?.totalCampaigns || 0,
        icon: '📊',
        color: '#1976d2',
      },
      {
        label: 'Total Raised',
        value: `₹${(stats.overall?.totalRaised || 0).toLocaleString()}`,
        icon: '💰',
        color: '#ed6c02',
      },
      {
        label: 'Total Donors',
        value: stats.overall?.totalDonors || 0,
        icon: '👥',
        color: '#2e7d32',
      },
      {
        label: 'Featured Campaigns',
        value: stats.featured?.featuredCampaigns || 0,
        icon: '⭐',
        color: '#d32f2f',
      },
      {
        label: 'Active Campaigns',
        value: stats.byStatus?.active || 0,
        icon: '✅',
        color: '#9c27b0',
      },
      {
        label: 'Draft Campaigns',
        value: stats.byStatus?.draft || 0,
        icon: '📝',
        color: '#607d8b',
      },
    ];
  }, [stats]);

  // Render loading state
  if (loading && campaigns.length === 0) {
    return <LoadingSpinner />;
  }

  return (
    <Container maxWidth="xl" sx={{ py: 3 }}>
      <CampaignHeader 
        onCreate={() => navigate('/campaigns/create')} 
        campaignCount={campaigns.length}
      />

      <CampaignFilters
        filters={filters}
        categories={categories}
        subCategories={subCategories}
        onFilterChange={handleFilterChange}
        onClear={handleClearFilters}
        showStatusFilter={true} // Admin can filter by status
      />

      <CampaignStats stats={displayStats} />

      <CampaignList
        campaigns={campaigns}
        onFavorite={handleFavorite}
        onMenu={handleMenu}
        loading={loading}
      />
    </Container>
  );
};

export default CampaignsPage;