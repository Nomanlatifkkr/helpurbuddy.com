// causes/[category]/[slug]/page.js
'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import DonationModal from '../../../../components/DonateNow';
import { Heart, ChevronLeft, ChevronRight } from 'lucide-react';
import { campaignAPI } from '../../../../lib/api/campaignAPI';




export default function SubCategoryPage() {
  const params = useParams();
  const router = useRouter();
  const { category, slug } = params;
  
  const [campaign, setCampaign] = useState(null);
  const [open, setOpen] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCampaign = async () => {
      try {
        setLoading(true);
        setError(null);
        setCampaign(null);
        
        console.log('Fetching campaign for slug:', slug);
        
        if (!slug) {
          setError('No campaign slug provided');
          setLoading(false);
          return;
        }

        // Call API to get campaign by subcategory
        const response = await campaignAPI.getCampaignBySubCategory(slug);
        console.log('API Response:', response);
        
        if (response?.success) {
          // The API now returns campaign as object, not array
          const campaignData = response.data;
          
          console.log('Campaign Data:', campaignData);
          
          if (campaignData) {
            // Ensure all arrays exist
            const processedCampaign = {
              ...campaignData,
              packages: campaignData.packages || [],
              addOns: campaignData.addOns || [],
              images: campaignData.images || [],
              recentDonors: campaignData.recentDonors || [],
              highlights: campaignData.highlights || [],
              keywords: campaignData.keywords || []
            };
            
            setCampaign(processedCampaign);
          } else {
            setError('Campaign data not found in response');
          }
        } else {
          setError(response?.message || 'Failed to load campaign data');
        }
      } catch (err) {
        console.error('Error fetching campaign details:', err);
        console.error('Error details:', err.response?.data || err.message);
        
        // Check if it's a 404 error
        if (err.response?.status === 404) {
          setError('Campaign not found. This subcategory might not have an active campaign.');
        } else if (err.message?.includes('Network')) {
          setError('Network error. Please check your connection.');
        } else {
          setError(err.message || 'Failed to load campaign. Please try again.');
        }
  
      } finally {
        setLoading(false);
      }
    };

    if (slug) {
      fetchCampaign();
    }
  }, [slug]);

  const handleShare = () => {
    if (!campaign) return;
    
    const shareUrl = window.location.href;
    const message = `Check out this campaign: ${campaign.title}\n\n${shareUrl}`;
    
    window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank');
  };

  const nextImage = () => {
    if (!campaign?.images?.length) return;
    setCurrentImageIndex((prevIndex) => 
      prevIndex === campaign.images.length - 1 ? 0 : prevIndex + 1
    );
  };

  const prevImage = () => {
    if (!campaign?.images?.length) return;
    setCurrentImageIndex((prevIndex) => 
      prevIndex === 0 ? campaign.images.length - 1 : prevIndex - 1
    );
  };

  const handleRetry = () => {
    if (slug) {
      window.location.reload();
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FDFCF7]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#FDFCF7] flex flex-col items-center justify-center p-4 pt-24">
        <div className="bg-white rounded-xl shadow-lg p-8 max-w-md text-center">
          <div className="text-5xl mb-4">😔</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Oops! Something went wrong</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <div className="space-y-3">
            <button 
              onClick={handleRetry}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-medium"
            >
              Try Again
            </button>
            <button 
              onClick={() => router.push('/causes')}
              className="w-full border border-gray-300 hover:bg-gray-50 text-gray-700 py-3 rounded-lg font-medium"
            >
              Browse Other Campaigns
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!campaign) {
    return null;
  }

  // Get price and other campaign data
  const basePrice = campaign.basePrice || 
                   campaign.subCategory?.basePrice || 
                   (campaign.subCategory && campaign.subCategory.basePrice) || 
                   50;
  
  const unit = campaign.unit || '/Child';
  
  // Get featured image URL
  const getFeaturedImageUrl = () => {
    if (campaign.featuredImage?.url) return campaign.featuredImage.url;
    if (campaign.images?.[0]?.url) return campaign.images[0].url;
    return '/default-campaign.jpg';
  };
  
  const featuredImageUrl = getFeaturedImageUrl();
  
  // Get images for carousel
  const carouselImages = campaign.images && campaign.images.length > 0 
    ? campaign.images 
    : [{ url: featuredImageUrl, altText: campaign.title }];

  // Get recent donors from API or use static fallback
  const recentDonors = campaign.recentDonors && campaign.recentDonors.length > 0 
    ? campaign.recentDonors.map(donor => ({
        name: donor.anonymous ? 'Anonymous Donor' : donor.name,
        amount: donor.amount
      }))
    : [
        { name: 'Harish Reddy', amount: 30 },
        { name: 'Arijit', amount: 3000 },
        { name: 'Ranjitham TP', amount: 630 },
        { name: 'Kunal Chawla', amount: 90 },
        { name: 'Akshat Narayan', amount: 300 },
      ];

  return (
    <div className="bg-[#FDFCF7] min-h-screen mt-10">

      

      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-24 pb-16">
        {/* Mobile Header */}
        <div className="lg:hidden mb-6">
          <div className="flex flex-col gap-4">
            <h1 className="text-2xl font-bold text-gray-900">{campaign.title}</h1>
            <div className="flex items-center justify-between">
              <span className="text-xl font-bold text-orange-600">
                ₹{basePrice}{unit}
              </span>
              <button
                onClick={() => setOpen(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 text-sm"
              >
                <Heart size={16} /> DONATE
              </button>
            </div>
          </div>
        </div>

        {/* Desktop Header */}
        <div className="hidden lg:flex justify-between items-start mb-8">
          <div className="flex items-center gap-4 flex-wrap">
            <h1 className="text-4xl font-extrabold text-gray-900">{campaign.title}</h1>
            <span className="text-3xl font-bold text-orange-600">
              ₹{basePrice}{unit}
            </span>
          </div>

          <button
            onClick={() => setOpen(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-bold flex items-center gap-2"
          >
            <Heart size={18} /> DONATE NOW
          </button>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 lg:gap-10">
          {/* LEFT CONTENT */}
          <div className="flex-1">
            {/* Mobile Image Carousel */}
            {carouselImages.length > 0 && (
              <div className="lg:hidden relative mb-6">
                <div className="relative h-64 sm:h-80 w-full overflow-hidden rounded-xl">
                  <img
                    src={carouselImages[currentImageIndex]?.url || featuredImageUrl}
                    alt={carouselImages[currentImageIndex]?.altText || `${campaign.title} - Image ${currentImageIndex + 1}`}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.src = '/default-campaign.jpg';
                      e.target.onerror = null;
                    }}
                  />
                  
                  {carouselImages.length > 1 && (
                    <>
                      {/* Navigation Buttons */}
                      <button
                        onClick={prevImage}
                        className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-white/80 hover:bg-white p-2 rounded-full shadow-lg"
                        aria-label="Previous image"
                      >
                        <ChevronLeft className="w-5 h-5 text-gray-800" />
                      </button>
                      <button
                        onClick={nextImage}
                        className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-white/80 hover:bg-white p-2 rounded-full shadow-lg"
                        aria-label="Next image"
                      >
                        <ChevronRight className="w-5 h-5 text-gray-800" />
                      </button>
                      
                      {/* Dots Indicator */}
                      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2">
                        {carouselImages.map((_, index) => (
                          <button
                            key={index}
                            onClick={() => setCurrentImageIndex(index)}
                            className={`w-2 h-2 rounded-full ${
                              index === currentImageIndex 
                                ? 'bg-blue-600' 
                                : 'bg-white/60'
                            }`}
                            aria-label={`Go to image ${index + 1}`}
                          />
                        ))}
                      </div>
                    </>
                  )}
                </div>
                
                {/* Image Counter */}
                {carouselImages.length > 1 && (
                  <div className="text-center text-sm text-gray-600 mt-2">
                    {currentImageIndex + 1} / {carouselImages.length}
                  </div>
                )}
              </div>
            )}

            {/* Desktop Images Grid */}
            <div className="hidden lg:flex gap-4 mb-8">
              {carouselImages.slice(0, 3).map((image, i) => (
                <img
                  key={i}
                  src={image.url}
                  alt={image.altText || `${campaign.title} - View ${i + 1}`}
                  className="w-[150px] h-[150px] rounded-lg object-cover"
                  loading="lazy"
                  onError={(e) => {
                    e.target.src = '/default-campaign.jpg';
                    e.target.onerror = null;
                  }}
                />
              ))}
            </div>

            {/* Description */}
            <div className="bg-[#FFF9F2] border-l-4 border-blue-600 rounded-xl p-6 lg:p-8">
              <h2 className="text-blue-600 text-lg lg:text-xl font-bold mb-4">
                {campaign.shortDescription || 'Together, We Uplift Humanity'}
              </h2>
              <p className="text-gray-700 leading-relaxed mb-4 text-sm lg:text-base">
                {campaign.longDescription || campaign.shortDescription || 
                  `Since January 2024, ELPURBUDDY Foundation distributed thousands of egg and milk kits to children in need. Each kit provides essential protein and nutrition for healthy growth.`}
              </p>
              <p className="text-gray-700 mb-6 text-sm lg:text-base">
                For just ₹{basePrice}{unit}, you can help nourish a child and bring a smile.
              </p>

              {/* Campaign Highlights */}
              {campaign.highlights && campaign.highlights.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-lg font-bold text-gray-800 mb-3">Campaign Highlights</h3>
                  <ul className="space-y-2">
                    {campaign.highlights.map((highlight, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <span className="text-green-500 mt-1">✓</span>
                        <span className="text-gray-700">{highlight}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <button
                onClick={() => setOpen(true)}
                className="w-full sm:w-auto mx-auto block bg-blue-600 hover:bg-blue-700 text-white px-8 sm:px-12 py-3 rounded-xl font-bold text-sm lg:text-base"
              >
                DONATE NOW
              </button>
            </div>
          </div>

          {/* RIGHT SIDEBAR */}
          <div className="w-full lg:w-[360px]">
            <div className="lg:sticky lg:top-28">
              <h3 className="text-lg lg:text-xl font-bold mb-4">Recent Donors</h3>
              <div className="bg-white rounded-2xl shadow-lg p-4 lg:p-6 space-y-4 lg:space-y-5">
                {recentDonors.map((donor, i) => (
                  <div key={i} className="flex justify-between text-sm">
                    <div>
                      <p className="font-bold text-xs lg:text-sm">Name :</p>
                      <p className="text-gray-500 text-xs lg:text-sm">{donor.name}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-xs lg:text-sm">Amount :</p>
                      <p className="text-gray-500 text-xs lg:text-sm">₹{donor.amount}.00</p>
                    </div>
                  </div>
                ))}
                
                {/* Campaign Stats */}
                <div className="pt-4 border-t border-gray-100">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="text-center p-3 bg-blue-50 rounded-lg">
                      <div className="text-xl font-bold text-blue-600">{campaign.donorCount || 0}</div>
                      <div className="text-xs text-gray-600">Donors</div>
                    </div>
                    <div className="text-center p-3 bg-green-50 rounded-lg">
                      <div className="text-xl font-bold text-green-600">
                        ₹{(campaign.raisedAmount || 0).toLocaleString()}
                      </div>
                      <div className="text-xs text-gray-600">Raised</div>
                    </div>
                  </div>
                </div>
                
                {/* Mobile Donate Button at Bottom */}
                <div className="lg:hidden pt-4 border-t border-gray-100">
                  <button
                    onClick={() => setOpen(true)}
                    className="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-lg font-bold flex items-center justify-center gap-2"
                  >
                    <Heart size={16} /> DONATE NOW
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Mobile Donate Button - Fixed for mobile */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 shadow-lg z-40">
        <button
          onClick={() => setOpen(true)}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-bold flex items-center justify-center gap-2"
        >
          <Heart size={18} /> DONATE NOW
        </button>
      </div>

      {/* Donation Modal */}
      {campaign && (
        <DonationModal
          isOpen={open}
          onClose={() => setOpen(false)}
          campaign={campaign}
        />
      )}
    </div>
  );
}