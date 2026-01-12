'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Search, Heart, Users, Utensils, IndianRupee } from 'lucide-react';
import { campaignAPI } from '../../../lib/api/campaignAPI';
import toast from 'react-hot-toast';

// WhatsApp SVG Icon Component
const WhatsAppIcon = ({ size = 24, className = "" }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="currentColor" 
    className={className}
  >
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.226 1.36.194 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.76.982.998-3.675-.236-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.897 6.994c-.004 5.45-4.438 9.88-9.888 9.88m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.333.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.333 11.893-11.893 0-3.18-1.24-6.162-3.495-8.411"/>
  </svg>
);

// Filled Heart SVG Icon Component
const HeartFilled = ({ size = 24, className = "", color = "currentColor" }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill={color} 
    className={className}
  >
    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
  </svg>
);

export default function CategoryPage() {
  const params = useParams();
  const categorySlug = params.category;
  const [tappedItem, setTappedItem] = useState(null);
  const [isMobile, setIsMobile] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [likedCampaigns, setLikedCampaigns] = useState(new Set());
  const [sharedCampaigns, setSharedCampaigns] = useState(new Set());
  const [categoryData, setCategoryData] = useState(null);
  
  // Check if mobile
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Fetch campaigns by category using the correct API endpoint
  useEffect(() => {
    const fetchCampaigns = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Use getCampaignByCategory instead of getAllCampaigns
        const response = await campaignAPI.getCampaignByCategory(categorySlug);
        
        // Handle response structure
        let campaignsData = [];
        if (response.data?.success) {
          campaignsData = response.data.data || [];
        } else if (response.success) {
          campaignsData = response.data || [];
        } else if (Array.isArray(response.data)) {
          campaignsData = response.data;
        } else if (Array.isArray(response)) {
          campaignsData = response;
        } else if (response.data) {
          campaignsData = response.data;
        }
        
        // Filter only active campaigns
        const activeCampaigns = campaignsData.filter(campaign => 
          campaign.status === 'active' || campaign.status === 'published' || !campaign.status
        );
        
        setCampaigns(activeCampaigns);
        
        // Extract category data from first campaign
        if (activeCampaigns && activeCampaigns.length > 0) {
          const firstCampaign = activeCampaigns[0];
          setCategoryData({
            title: firstCampaign.category?.name || categorySlug.replace(/-/g, ' ').toUpperCase(),
            subtitle: `Support our ${firstCampaign.category?.name || categorySlug.replace(/-/g, ' ')} initiatives`,
            paragraph: `Your donation helps us provide ${firstCampaign.category?.name?.toLowerCase() || categorySlug.replace(/-/g, ' ')} support to those in need. Every contribution makes a difference in someone's life.`
          });
        } else {
          // Set default category data if no campaigns found
          setCategoryData({
            title: categorySlug.replace(/-/g, ' ').toUpperCase(),
            subtitle: `Support our ${categorySlug.replace(/-/g, ' ')} initiatives`,
            paragraph: `Your donation helps us provide ${categorySlug.replace(/-/g, ' ')} support to those in need. Every contribution makes a difference in someone's life.`
          });
        }
      } catch (err) {
        console.error('Error fetching campaigns by category:', err);
        setError('Failed to load campaigns. Please try again.');
        setCampaigns([]);
        
        // Set default category data on error
        setCategoryData({
          title: categorySlug.replace(/-/g, ' ').toUpperCase(),
          subtitle: `Support our ${categorySlug.replace(/-/g, ' ')} initiatives`,
          paragraph: `Your donation helps us provide ${categorySlug.replace(/-/g, ' ')} support to those in need. Every contribution makes a difference in someone's life.`
        });
        
        toast.error('Failed to load campaigns');
      } finally {
        setLoading(false);
      }
    };

    if (categorySlug) {
      fetchCampaigns();
    }
  }, [categorySlug]);

  // Filter campaigns by search query
  const filteredCampaigns = campaigns.filter(campaign => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase().trim();
    
    // Search in title
    if (campaign.title?.toLowerCase().includes(query)) return true;
    
    // Search in short description
    if (campaign.shortDescription?.toLowerCase().includes(query)) return true;
    
    // Search in category name
    if (campaign.category?.name?.toLowerCase().includes(query)) return true;
    
    // Search in subcategory name
    if (campaign.subCategory?.name?.toLowerCase().includes(query)) return true;
    
    // Search in tags
    if (campaign.tags?.some(tag => tag.toLowerCase().includes(query))) return true;
    
    return false;
  });

  const handleCardTap = (index) => {
    if (tappedItem === index) {
      setTappedItem(null);
    } else {
      setTappedItem(index);
    }
  };

  const handleCloseAll = () => {
    setTappedItem(null);
  };

  const handleLike = async (campaignId, e) => {
    e.stopPropagation();
    
    try {
      // Call the API to like/unlike campaign
      const response = await campaignAPI.likeCampaign(campaignId);
      
      if (response.success) {
        // Update local state
        setLikedCampaigns(prev => {
          const newSet = new Set(prev);
          if (response.data?.liked) {
            newSet.add(campaignId);
          } else {
            newSet.delete(campaignId);
          }
          return newSet;
        });
        
        // Update campaign likes count in list
        setCampaigns(prev => prev.map(campaign => {
          if (campaign._id === campaignId) {
            return {
              ...campaign,
              likes: response.data?.likes || campaign.likes + (response.data?.liked ? 1 : -1)
            };
          }
          return campaign;
        }));
        
        toast.success(response.data?.liked ? 'Campaign liked!' : 'Campaign unliked!');
      } else {
        toast.error(response.message || 'Failed to like campaign');
      }
    } catch (error) {
      console.error('Error liking campaign:', error);
      
      // Fallback: toggle like locally if API fails
      setLikedCampaigns(prev => {
        const newSet = new Set(prev);
        if (newSet.has(campaignId)) {
          newSet.delete(campaignId);
          setCampaigns(prev => prev.map(campaign => 
            campaign._id === campaignId 
              ? { ...campaign, likes: Math.max(0, (campaign.likes || 0) - 1) }
              : campaign
          ));
          toast.success('Campaign unliked!');
        } else {
          newSet.add(campaignId);
          setCampaigns(prev => prev.map(campaign => 
            campaign._id === campaignId 
              ? { ...campaign, likes: (campaign.likes || 0) + 1 }
              : campaign
          ));
          toast.success('Campaign liked!');
        }
        return newSet;
      });
    }
  };

  const handleShare = async (campaign, e) => {
    e.stopPropagation();
    
    // Build the frontend URL
    const categorySlug = campaign.category?.slug || 'campaign';
    const subCategorySlug = campaign.subCategory?.slug || campaign._id;
    const shareUrl = `${window.location.origin}/causes/${categorySlug}/${subCategorySlug}`;
    
    // Create WhatsApp message
    const message = `🌟 *${campaign.title}* 🌟\n\n${campaign.shortDescription || ''}\n\nSupport this cause by donating at:\n${shareUrl}\n\n#ELPURBUDDY #Donation #Charity`;
    
    // Open WhatsApp with pre-filled message
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
    
    // Track share locally
    try {
      setSharedCampaigns(prev => new Set([...prev, campaign._id]));
      
      // Update share count in local state
      setCampaigns(prev => prev.map(c => 
        c._id === campaign._id 
          ? { ...c, shares: (c.shares || 0) + 1 }
          : c
      ));
      
      toast.success('Shared via WhatsApp!');
    } catch (error) {
      console.error('Error tracking share:', error);
      toast.success('Opened WhatsApp for sharing!');
    }
  };

  // Default category data if none found
  const defaultCategoryData = {
    title: categorySlug ? categorySlug.replace(/-/g, ' ').toUpperCase() : 'CAMPAIGNS',
    subtitle: `Support our ${categorySlug ? categorySlug.replace(/-/g, ' ') : 'charity'} initiatives`,
    paragraph: `Your donation helps us provide ${categorySlug ? categorySlug.replace(/-/g, ' ') : 'essential'} support to those in need. Every contribution makes a difference in someone's life.`
  };

  const currentCategoryData = categoryData || defaultCategoryData;

  return (
    <div 
      className="min-h-screen bg-white pb-24 md:pb-10 mt-10"
      onClick={handleCloseAll}
    >
      {/* Mobile Hero Banner */}
      {isMobile && (
        <div className="md:hidden bg-[#0095FF] px-6 pt-5 pb-5 rounded-b-[10px] text-white mt-13">
          <h1 className="text-2xl font-bold mb-1">{currentCategoryData.title}</h1>
          <p className="text-sm opacity-90 mb-6">{currentCategoryData.subtitle}</p>
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search within category..." 
              className="w-full py-3.5 pl-12 pr-4 rounded-2xl text-gray-800 text-sm outline-none shadow-lg"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      )}

      {/* Desktop Hero Section */}
      {!isMobile && (
        <div className="max-w-7xl mx-auto mb-12 pt-10">
          <div className="relative h-96 rounded-3xl overflow-hidden">
            <div className="w-full h-full bg-gradient-to-r from-blue-600 to-blue-800 flex items-center justify-center">
              <div className="text-center text-white p-10">
                <h1 className="text-5xl font-bold mb-4">{currentCategoryData.title}</h1>
                <p className="text-xl opacity-90">{currentCategoryData.subtitle}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Desktop Search */}
      {!isMobile && (
        <div className="max-w-2xl mx-auto mb-10 relative">
          <input
            placeholder="Search and give to what matters most to you..."
            className="w-full bg-white rounded-lg py-3 pl-12 pr-4 text-sm shadow border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-200"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
        </div>
      )}

      <div className="max-w-7xl mx-auto px-5 py-8">
        {/* Desktop Title */}
        {!isMobile && (
          <h2 className="hidden md:block text-4xl font-bold text-center text-gray-800 mb-10">
            Donation Options
          </h2>
        )}

        {/* Mobile Category Description */}
        {isMobile && (
          <div className="mb-6 px-4">
            <h2 className="text-lg font-bold text-gray-800 mb-2">About {currentCategoryData.title}</h2>
            <p className="text-sm text-gray-600">{currentCategoryData.paragraph}</p>
          </div>
        )}

        {/* LOADING STATE */}
        {loading && (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
            <p className="text-gray-500 mt-4">Loading campaigns...</p>
          </div>
        )}

        {/* ERROR STATE */}
        {error && !loading && (
          <div className="text-center py-12">
            <p className="text-red-500">{error}</p>
            <button 
              onClick={() => window.location.reload()}
              className="mt-2 text-blue-500 hover:text-blue-600"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Items Grid */}
        {!loading && !error && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-8">
            {filteredCampaigns.map((campaign, idx) => {
              const isLiked = likedCampaigns.has(campaign._id);
              const isShared = sharedCampaigns.has(campaign._id);
              
              return (
                <div 
                  key={campaign._id || idx} 
                  className="group relative"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleCardTap(idx);
                  }}
                >
                  <div className="relative aspect-[3/4] rounded-[24px] overflow-hidden shadow-md">
                    <img 
                      src={campaign.featuredImage?.url || campaign.image || '/default-campaign.jpg'} 
                      alt={campaign.title} 
                      className={`w-full h-full object-cover transition-transform duration-700 ${
                        tappedItem === idx ? 'scale-110' : 'group-hover:scale-110'
                      }`}
                      onError={(e) => {
                        e.target.src = '/default-campaign.jpg';
                      }}
                    />
                    
                    {/* Top Left - Like Button */}
                    <button 
                      onClick={(e) => handleLike(campaign._id, e)}
                      className={`absolute ${isMobile ? 'top-1.5 left-1.5 p-1' : 'top-3 left-3 p-2'} bg-white/20 backdrop-blur-md rounded-full border border-white/30 hover:bg-white/30 transition-colors z-10`}
                    >
                      <div className={`${isMobile ? 'p-0.5 rounded-full' : 'p-1.5 rounded-full'}`}>
                        <HeartFilled 
                          size={isMobile ? 10 : 16} 
                          color={isLiked ? "#FF0000" : "#FFFFFF"} 
                          className={isLiked ? "text-red-500" : "text-white"}
                        />
                      </div>
                    </button>

                    {/* Top Right - WhatsApp Share Button */}
                    <button 
                      onClick={(e) => handleShare(campaign, e)}
                      className={`absolute ${isMobile ? 'top-1.5 right-1.5 p-1' : 'top-3 right-3 p-2'} bg-white/20 backdrop-blur-md rounded-full border border-white/30 hover:bg-white/30 transition-colors z-10`}
                    >
                      <div className={`${isMobile ? 'p-0.5 rounded-full' : 'p-1.5 rounded-full'}`}>
                        <WhatsAppIcon 
                          size={isMobile ? 10 : 16} 
                          className="text-white" 
                        />
                      </div>
                    </button>

                    {/* Bottom Card Label */}
                    <div className={`absolute ${isMobile ? 'bottom-2 left-2 right-2' : 'bottom-3 left-3 right-3'} transition-all duration-500 ${
                      tappedItem === idx ? 'opacity-0 -translate-y-4' : 'opacity-100'
                    }`}>
                      <div className={`${isMobile 
                        ? 'bg-white/40 backdrop-blur-[2px] p-1.5 rounded-lg shadow-sm border border-white/20' 
                        : 'bg-white/95 backdrop-blur-sm p-3 rounded-xl shadow-sm border border-gray-100'}`}>
                        <p className={`font-extrabold text-gray-900 ${isMobile ? 'text-[10px] leading-tight' : 'text-sm leading-tight'}`}>
                          {isMobile 
                            ? (campaign.title?.length > 30 ? `${campaign.title.substring(0, 30)}...` : campaign.title)
                            : (campaign.title?.length > 40 ? `${campaign.title.substring(0, 40)}...` : campaign.title)
                          }
                        </p>
                        <p className={`font-bold uppercase tracking-tighter ${isMobile 
                          ? 'text-[8px] text-gray-700' 
                          : 'text-xs text-gray-400'}`}>
                          ₹{campaign.basePrice || campaign.price || 0} {campaign.unit || '/Child'}
                        </p>
                        
                        {/* Progress Bar (if available) */}
                        {campaign.progressPercentage > 0 && (
                          <div className="mt-1">
                            <div className="w-full bg-gray-200 rounded-full h-1">
                              <div 
                                className="bg-green-500 h-1 rounded-full" 
                                style={{ width: `${Math.min(100, campaign.progressPercentage)}%` }}
                              ></div>
                            </div>
                            <p className="text-[8px] text-gray-500 mt-0.5">
                              {campaign.progressPercentage}% raised
                            </p>
                          </div>
                        )}
                        
                        {/* Likes and Shares Count */}
                        <div className="flex items-center justify-between mt-1">
                          <div className={`flex items-center gap-1 ${isMobile ? 'text-[8px]' : 'text-[10px]'}`}>
                            <HeartFilled size={isMobile ? 8 : 10} color={isLiked ? "#FF0000" : "#9CA3AF"} />
                            <span className="text-gray-500">{campaign.likes || 0}</span>
                          </div>
                          <div className={`flex items-center gap-1 ${isMobile ? 'text-[8px]' : 'text-[10px]'}`}>
                            <WhatsAppIcon size={isMobile ? 8 : 10} className="text-gray-400" />
                            <span className="text-gray-500">{campaign.shares || 0}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Donate Now Button */}
                    <div className={`absolute inset-0 flex items-center justify-center transition-all duration-500 ${
                      tappedItem === idx || (!isMobile && 'group-hover:opacity-100 opacity-0') || (isMobile && tappedItem === idx ? 'opacity-100' : 'opacity-0')
                    }`}>
                      <Link 
                        href={`/causes/${categorySlug}/${campaign.subCategory?.slug || campaign._id}`}
                        className={`${isMobile 
                          ? 'bg-[#FF4500] text-white px-4 py-2 rounded-xl font-bold text-[10px] shadow-2xl flex items-center gap-1' 
                          : 'bg-[#FF4500] text-white px-6 py-3 rounded-xl font-bold text-sm shadow-2xl flex items-center gap-2'}`}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <HeartFilled size={isMobile ? 10 : 14} color="white" /> 
                        <span className={isMobile ? 'text-[10px]' : ''}>Donate Now</span>
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* EMPTY STATE */}
        {!loading && !error && filteredCampaigns.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">No campaigns found in this category. Try a different search.</p>
            <button 
              onClick={() => setSearchQuery('')}
              className="mt-2 text-blue-500 hover:text-blue-600 text-sm"
            >
              Clear Search
            </button>
          </div>
        )}

        {/* Desktop Sidebar */}
        {!isMobile && (
          <div className="mt-12 grid grid-cols-1 lg:grid-cols-3 gap-12">
            <div className="lg:col-span-2">
              {/* Category description */}
              <div className="bg-blue-50 rounded-2xl p-8 mb-8">
                <h3 className="text-2xl font-bold mb-4">About this Cause</h3>
                <p className="text-gray-700 mb-6">{currentCategoryData.paragraph}</p>
                
                {/* Stats Section */}
                <div className="bg-white rounded-lg shadow-xl p-6 border border-gray-50 grid grid-cols-4 gap-4 mt-8">
                  {[
                    { icon: <Users className="text-red-500" />, val: '6.52 L+', lab: 'Active Donors' },
                    { icon: <IndianRupee className="text-orange-500" />, val: '₹343.46 Cr+', lab: 'Donation Raised' },
                    { icon: <Utensils className="text-pink-500" />, val: '115.94 L+', lab: 'Meals Served' },
                    { icon: <HeartFilled className="text-red-500" />, val: '6.73 L+', lab: 'Donations Made' }
                  ].map((s, i) => (
                    <div key={i} className="flex flex-col items-center text-center">
                      <div className="mb-2">{React.cloneElement(s.icon, { size: 20 })}</div>
                      <div className="text-base font-black text-gray-900">{s.val}</div>
                      <div className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{s.lab}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-1">
              <div className="sticky top-24">
                <div className="bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl p-8 text-white">
                  <h3 className="text-2xl font-bold mb-4">Make a Difference</h3>
                  <p className="mb-6">Your donation directly impacts lives. Every contribution matters.</p>
                  {filteredCampaigns.length > 0 && (
                    <Link 
                      href={`/causes/${categorySlug}/${filteredCampaigns[0]._id}`}
                      className="block w-full bg-white text-orange-500 hover:bg-gray-100 py-4 rounded-xl text-center font-bold transition-colors"
                    >
                      Quick Donate
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* WhatsApp Floating (Desktop Only) */}
      <a 
        href="https://wa.me/918069169691?text=Hello%20ELPURBUDDY%20Foundation,%20I%20would%20like%20to%20donate" 
        target="_blank" 
        rel="noopener noreferrer"
        className="hidden md:block fixed bottom-8 right-8 bg-[#25D366] text-white p-4 rounded-full shadow-2xl hover:scale-110 transition-transform z-50"
      >
        <WhatsAppIcon size={32} />
      </a>

      {/* Monthly Donate Button (Desktop Only) */}
      <div className="hidden md:block fixed right-0 top-1/2 -translate-y-1/2 z-50">
        <button className="bg-[#FF4D00] text-white py-5 px-2.5 rounded-l-xl shadow-xl flex flex-col items-center gap-2 group transition-all hover:pr-4">
          <span className="[writing-mode:vertical-lr] font-black tracking-widest text-[9px] uppercase">Donate Monthly</span>
          <HeartFilled size={14} color="white" className="group-hover:scale-110 transition-transform" />
        </button>
      </div>

      {/* Mobile Bottom Navigation */}
      {isMobile && (
        <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 flex justify-between items-center px-6 py-3 z-50">
          <Link href="/" className="flex flex-col items-center text-gray-400">
            <span className="text-xl">🏠</span>
            <span className="text-[10px] font-medium">Home</span>
          </Link>
          <div className="flex flex-col items-center text-[#FF4500]">
            <span className="text-xl">📋</span>
            <span className="text-[10px] font-medium">Campaigns</span>
          </div>
          
          {/* Floating Heart Button */}
          <div className="relative -top-7">
            <div className="bg-white p-2 rounded-full">
              <button className="bg-[#0095FF] w-14 h-14 rounded-full flex items-center justify-center shadow-lg shadow-blue-200">
                <span className="text-white text-2xl">❤️</span>
              </button>
            </div>
          </div>

          <Link href="/volunteer" className="flex flex-col items-center text-gray-400">
            <span className="text-xl">🤝</span>
            <span className="text-[10px] font-medium">Volunteer</span>
          </Link>
          <Link href="/profile" className="flex flex-col items-center text-gray-400">
            <span className="text-xl">👤</span>
            <span className="text-[10px] font-medium">Profile</span>
          </Link>
        </div>
      )}

      <style dangerouslySetInnerHTML={{ __html: `
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      ` }} />
    </div>
  );
}