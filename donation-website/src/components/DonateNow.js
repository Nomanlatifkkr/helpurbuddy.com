'use client'
import { useState, useEffect, useRef } from 'react';
import { 
  X, 
  ChevronLeft, 
  ChevronDown, 
  Upload, 
  User,
  Mail,
  Phone,
  Calendar,
  Camera,
  Video,
  Package,
  Check,
  QrCode,
  AlertCircle,
  Loader2,
  Sparkles,
  Shield,
  Heart,
  FileImage,
  Trash2
} from 'lucide-react';
import LoginModal from './LoginModal';
import SuccessPopup from './SuccessPopup';
import { authUtils } from '../lib/api/api';
import { campaignDonationAPI } from '../lib/api/campaignDonationAPI';
import toast from 'react-hot-toast';

// Load Razorpay script
const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (typeof window !== 'undefined' && window.Razorpay) {
      resolve(true);
      return;
    }
    
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    
    script.onload = () => {
      console.log('✅ Razorpay script loaded');
      resolve(true);
    };
    
    script.onerror = () => {
      console.error('❌ Failed to load Razorpay script');
      toast.error('Payment gateway failed to load');
      resolve(false);
    };
    
    document.body.appendChild(script);
  });
};

export default function DonationModal({ 
  isOpen, 
  onClose, 
  campaign
}) {
  const [step, setStep] = useState(1);
  const [selectedCountry, setSelectedCountry] = useState({ code: '+91', flag: 'in', name: 'India' });
  const [isCountryOpen, setIsCountryOpen] = useState(false);
  const [donationType, setDonationType] = useState('20');
  const [customCount, setCustomCount] = useState('');
  const [selectedPackages, setSelectedPackages] = useState([]);
  const [selectedAddOns, setSelectedAddOns] = useState([]);
  const [uploadedImage, setUploadedImage] = useState(null);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [donationData, setDonationData] = useState(null);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  // Form data
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    instagram: '',
    count: 1,
    serviceDate: new Date().toISOString().split('T')[0],
    parcelName: '',
    totalAmount: campaign?.basePrice || 350,
    isAnonymous: false,
    customMessage: ''
  });

  // Check authentication on mount
  useEffect(() => {
    const checkAuth = () => {
      const token = authUtils.getToken();
      const user = authUtils.getUser();
      setIsAuthenticated(!!token && !!user);
      
      // Auto-fill user data if authenticated
      if (token && user) {
        setFormData(prev => ({
          ...prev,
          name: user.name || '',
          email: user.email || '',
          phone: user.phone || ''
        }));
      }
    };
    
    checkAuth();
  }, []);

  // Update total amount based on donation type
  useEffect(() => {
    if (!campaign) return;
    
    const itemPrice = campaign.basePrice;
    let newCount = 1;
    let newTotal = itemPrice;
    
    if (donationType === '20') {
      newCount = 20;
      newTotal = itemPrice * 20;
    } else if (donationType === '60') {
      newCount = 60;
      newTotal = itemPrice * 60;
    } else if (donationType === '100') {
      newCount = 100;
      newTotal = itemPrice * 100;
    } else if (donationType === 'custom' && customCount) {
      const count = parseInt(customCount) || 1;
      newCount = Math.max(1, count);
      newTotal = itemPrice * newCount;
    }
    
    setFormData(prev => ({ 
      ...prev, 
      count: newCount,
      totalAmount: newTotal
    }));
    
  }, [donationType, customCount, campaign]);

  // Auto-fill parcel name when name changes
  useEffect(() => {
    if (formData.name && !formData.parcelName) {
      setFormData(prev => ({ ...prev, parcelName: formData.name }));
    }
  }, [formData.name]);

  // Handle modal close with cleanup
  const handleClose = () => {
    setStep(1);
    setError('');
    setUploadedImage(null);
    setSelectedPackages([]);
    setSelectedAddOns([]);
    onClose();
  };

  // Handle Escape key
  useEffect(() => {
    const handleEsc = (e) => e.key === 'Escape' && handleClose();
    if (isOpen) {
      window.addEventListener('keydown', handleEsc);
      loadRazorpayScript();
    }
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen]);

  const handleNext = () => {
    setError('');
    
    if (step === 1) {
      // Validate required fields
      if (!formData.name || !formData.email || !formData.phone) {
        setError('Please fill in all required fields');
        return;
      }
      
      // Validate email
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email)) {
        setError('Please enter a valid email address');
        return;
      }
      
      // Validate phone
      if (formData.phone.length < 10) {
        setError('Please enter a valid 10-digit phone number');
        return;
      }
    }
    
    // Check authentication before proceeding to step 2
    if (step === 1 && !isAuthenticated) {
      // Save form data temporarily
      sessionStorage.setItem('pendingDonation', JSON.stringify({
        formData,
        donationType,
        customCount,
        selectedPackages,
        selectedAddOns,
        uploadedImage: uploadedImage ? uploadedImage.name : null,
        step: 2,
        campaignId: campaign._id
      }));
      setIsLoginModalOpen(true);
      return;
    }
    
    setStep(step + 1);
  };

  const handleBack = () => {
    setError('');
    setStep(step - 1);
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handlePhoneChange = (e) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 10);
    setFormData(prev => ({
      ...prev,
      phone: value
    }));
  };

  const handleCountChange = (type) => {
    setDonationType(type);
    if (type !== 'custom') {
      setCustomCount('');
    }
  };

  const handleCustomCountChange = (e) => {
    const value = e.target.value.replace(/\D/g, '');
    setCustomCount(value);
    
    if (value && campaign) {
      const count = parseInt(value) || 1;
      const newTotal = campaign.basePrice * count;
      
      setFormData(prev => ({ 
        ...prev, 
        count: count,
        totalAmount: newTotal
      }));
    }
  };

  const handlePackageSelect = (packageId) => {
    setSelectedPackages(prev => {
      const newSelection = prev.includes(packageId) 
        ? prev.filter(id => id !== packageId)
        : [...prev, packageId];
      
      return newSelection;
    });
    
    // Reset uploaded image when package is deselected
    if (!selectedPackages.includes(packageId) && uploadedImage) {
      setUploadedImage(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleAddOnSelect = (addOnId) => {
    setSelectedAddOns(prev => {
      const newSelection = prev.includes(addOnId) 
        ? prev.filter(id => id !== addOnId)
        : [...prev, addOnId];
      
      return newSelection;
    });
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    // Only accept image files
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp', 'image/gif'];
    const maxSize = 5 * 1024 * 1024; // 5MB
    
    if (!allowedTypes.includes(file.type)) {
      setError('Please upload an image file (JPEG, PNG, JPG, WEBP, GIF)');
      return;
    }
    
    if (file.size > maxSize) {
      setError('Image size should be less than 5MB');
      return;
    }
    
    setUploadedImage(file);
    setError('');
  };

  const handleRemoveImage = () => {
    setUploadedImage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Calculate total including packages and addons
  const calculateTotal = (baseAmount = formData.totalAmount) => {
    let total = baseAmount;
    
    // Add package prices
    selectedPackages.forEach(packageId => {
      const pkg = campaign?.packages?.find(p => p._id === packageId);
      if (pkg) total += pkg.price || 0;
    });
    
    // Add addon prices
    selectedAddOns.forEach(addOnId => {
      const addon = campaign?.addOns?.find(a => a._id === addOnId);
      if (addon) total += addon.price || 0;
    });
    
    return Math.round(total); // Round to nearest integer
  };

  const processDonation = async () => {
    try {
      // Final validation before payment
      const totalAmount = calculateTotal();
      
      if (totalAmount < 1) {
        setError('Donation amount must be at least ₹1');
        return;
      }

      // Load Razorpay
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        throw new Error('Payment gateway not available');
      }

      // Create donation order
      const donationOrderData = {
        campaignId: campaign._id,
        baseAmount: campaign.basePrice,
        count: formData.count,
        parcelName: formData.parcelName,
        serviceDate: formData.serviceDate,
        instagramHandle: formData.instagram,
        selectedPackages: selectedPackages,
        selectedAddons: selectedAddOns,
        isAnonymous: formData.isAnonymous,
        customMessage: formData.customMessage
      };

      const orderResult = await campaignDonationAPI.createCampaignDonationOrder(donationOrderData);
      
      if (!orderResult.success) {
        throw new Error(orderResult.message || 'Failed to create donation order');
      }

      const donationId = orderResult.donation.id;
      const razorpayOrder = orderResult.order;

      // Upload user image if a package is selected and file is provided
      if (selectedPackages.length > 0 && uploadedImage) {
        try {
          const formData = new FormData();
          formData.append('media', uploadedImage);
          formData.append('caption', `User upload for ${campaign.title}`);
          formData.append('mediaType', 'image');

          await campaignDonationAPI.uploadUserMedia(donationId, formData);
        } catch (uploadError) {
          console.error('Image upload error:', uploadError);
          // Continue with payment even if upload fails
          toast.error('Image upload failed, but you can continue with payment');
        }
      }

      // Initialize Razorpay
      const razorpayKey = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
      if (!razorpayKey) {
        throw new Error('Payment configuration error');
      }

      const options = {
        key: razorpayKey,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        name: campaign.title,
        description: `Donation for ${campaign.title}`,
        image: campaign.featuredImage?.url || '/logo.png',
        order_id: razorpayOrder.id,
        handler: async (response) => {
          try {
            // Verify payment
            const verificationData = {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              donationId: donationId
            };

            const verifyResponse = await campaignDonationAPI.verifyCampaignDonationPayment(verificationData);
            
            if (verifyResponse.success) {
              // Set donation data for success popup
              setDonationData({
                trackingId: verifyResponse.donation.trackingId,
                amount: verifyResponse.donation.totalAmount,
                campaignTitle: campaign.title,
                selectedPackages: verifyResponse.donation.selectedPackages,
                mediaRequirements: verifyResponse.donation.mediaRequirements,
                date: new Date().toISOString()
              });
              
              // Show success popup
              setShowSuccessPopup(true);
              
              // Update local storage stats
              if (!formData.isAnonymous) {
                const user = authUtils.getUser();
                if (user) {
                  const updatedUser = {
                    ...user,
                    totalDonations: (user.totalDonations || 0) + 1,
                    totalDonated: (user.totalDonated || 0) + verifyResponse.donation.totalAmount
                  };
                  authUtils.updateUser(updatedUser);
                }
              }
            } else {
              toast.error(verifyResponse.message || 'Payment verification failed');
            }
          } catch (verificationError) {
            console.error('Verification error:', verificationError);
            toast.error('Payment verification failed. Please contact support.');
          }
        },
        prefill: {
          name: formData.isAnonymous ? 'Anonymous' : formData.name,
          email: formData.isAnonymous ? 'anonymous@donation.com' : formData.email,
          contact: formData.isAnonymous ? '0000000000' : formData.phone,
        },
        theme: {
          color: '#FF6B35',
        },
        modal: {
          ondismiss: () => {
            toast('Payment cancelled');
            setIsSubmitting(false);
          }
        },
        notes: {
          donation_type: donationType,
          count: formData.count.toString(),
          campaign: campaign.title
        }
      };

      const razorpay = new window.Razorpay(options);
      
      razorpay.on('payment.failed', (response) => {
        console.error('Payment failed:', response.error);
        toast.error(`Payment failed: ${response.error.description || 'Unknown error'}`);
        setIsSubmitting(false);
      });

      razorpay.open();
      
    } catch (error) {
      console.error('Donation error:', error);
      setError(error.message || 'Failed to process donation');
      toast.error(error.message || 'Donation failed. Please try again.');
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async () => {
    // Validate amount
    const totalAmount = calculateTotal();
    
    if (totalAmount < 1) {
      setError('Donation amount must be at least ₹1');
      return;
    }

    // Check if any package is selected and requires image upload
    if (selectedPackages.length > 0 && !uploadedImage) {
      setError('Please upload an image for the selected package');
      return;
    }

    if (!isAuthenticated) {
      sessionStorage.setItem('pendingDonation', JSON.stringify({
        formData,
        donationType,
        customCount,
        selectedPackages,
        selectedAddOns,
        uploadedImage: uploadedImage ? uploadedImage.name : null,
        step: 3,
        campaignId: campaign._id
      }));
      setIsLoginModalOpen(true);
      return;
    }

    setIsSubmitting(true);
    setError('');
    
    // Process donation
    await processDonation();
  };

  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
    setIsLoginModalOpen(false);
    
    // Restore pending donation data
    const pendingDonation = JSON.parse(sessionStorage.getItem('pendingDonation') || '{}');
    if (pendingDonation.formData) {
      setFormData(pendingDonation.formData);
      setDonationType(pendingDonation.donationType);
      setCustomCount(pendingDonation.customCount);
      setSelectedPackages(pendingDonation.selectedPackages || []);
      setSelectedAddOns(pendingDonation.selectedAddOns || []);
      setStep(pendingDonation.step || 2);
      sessionStorage.removeItem('pendingDonation');
    }
  };

  const formatAmount = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: campaign?.currency || 'INR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const itemPrice = campaign?.basePrice || 350;

  if (!isOpen || !campaign) return null;

  const countries = [
    { code: '+91', flag: 'in', name: 'India' },
    { code: '+1', flag: 'us', name: 'United States' },
    { code: '+44', flag: 'gb', name: 'United Kingdom' },
    { code: '+971', flag: 'ae', name: 'UAE' }
  ];

  return (
    <>
      {/* Login Modal */}
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />

      {/* Success Popup */}
      {showSuccessPopup && donationData && (
        <SuccessPopup
          isOpen={showSuccessPopup}
          onClose={() => {
            setShowSuccessPopup(false);
            setDonationData(null);
            handleClose();
          }}
          donationData={donationData}
        />
      )}

      {/* Backdrop */}
      <div 
        className={`fixed inset-0 bg-black/50 z-[100] transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={handleClose}
      />
      
      {/* Modal */}
      <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
        <div 
          className="bg-white rounded-xl w-full max-w-2xl overflow-hidden shadow-2xl max-h-[90vh] flex flex-col"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-orange-500 to-red-500 p-4 flex items-center">
            {step > 1 && (
              <button
                onClick={handleBack}
                className="p-1 hover:bg-white/20 rounded-lg transition-colors mr-2"
                disabled={isSubmitting}
              >
                <ChevronLeft className="w-5 h-5 text-white" />
              </button>
            )}
            <h2 className="text-lg font-bold text-white flex-1">
              {step === 1 ? 'Personal Information' : 
               step === 2 ? 'Make An Unforgettable Donation' : 
               'Select Packages & Addons'}
            </h2>
            <button
              onClick={handleClose}
              className="p-1 hover:bg-white/20 rounded-lg transition-colors"
              disabled={isSubmitting}
            >
              <X className="w-5 h-5 text-white" />
            </button>
          </div>

          {/* Progress Bar */}
          <div className="h-1 w-full bg-gray-100">
            <div 
              className={`h-full transition-all duration-300 bg-gradient-to-r from-orange-500 to-red-500 ${
                step === 1 ? 'w-1/3' : step === 2 ? 'w-2/3' : 'w-full'
              }`}
            />
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6">
            {/* Error Message */}
            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}

            {/* Authentication Warning */}
            {!isAuthenticated && step > 1 && (
              <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg flex items-start gap-2">
                <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-yellow-700">
                  Please login to continue with your donation
                </p>
              </div>
            )}

            {/* Loading Overlay */}
            {isSubmitting && (
              <div className="absolute inset-0 bg-white/80 flex items-center justify-center z-10 rounded-xl">
                <div className="text-center">
                  <Loader2 className="w-12 h-12 text-orange-500 animate-spin mx-auto mb-4" />
                  <p className="text-gray-700 font-medium">Processing your donation...</p>
                  <p className="text-sm text-gray-500 mt-1">Please don't close this window</p>
                </div>
              </div>
            )}

            {/* STEP 1: Personal Information */}
            {step === 1 && (
              <div className="space-y-6 animate-fadeIn">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Donor Name */}
                  <div className="space-y-1.5">
                    <label className="text-gray-700 font-medium text-sm">Donor Name*</label>
                    <div className="relative">
                      <User className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                      <input 
                        type="text" 
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        placeholder="Enter your name" 
                        className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:border-orange-500 focus:ring-2 focus:ring-orange-200 outline-none text-sm"
                        required
                        disabled={isSubmitting}
                      />
                    </div>
                  </div>

                  {/* Email */}
                  <div className="space-y-1.5">
                    <label className="text-gray-700 font-medium text-sm">Email address *</label>
                    <div className="relative">
                      <Mail className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                      <input 
                        type="email" 
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder="you@example.com" 
                        className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:border-orange-500 focus:ring-2 focus:ring-orange-200 outline-none text-sm"
                        required
                        disabled={isSubmitting}
                      />
                    </div>
                  </div>

                  {/* WhatsApp Number */}
                  <div className="space-y-1.5 col-span-1 md:col-span-2">
                    <label className="text-gray-700 font-medium text-sm">WhatsApp Number *</label>
                    <div className="relative">
                      <Phone className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2 z-10" />
                      <div className="flex w-full">
                        <div 
                          className="flex items-center gap-1.5 pl-10 pr-3 border-r border-gray-300 cursor-pointer bg-gray-50 rounded-l-lg min-w-[120px]"
                          onClick={() => !isSubmitting && setIsCountryOpen(!isCountryOpen)}
                        >
                          <img 
                            src={`https://flagcdn.com/${selectedCountry.flag}.svg`} 
                            className="w-4 h-3 object-cover"
                            alt={selectedCountry.name}
                          />
                          <span className="text-gray-600 text-sm">{selectedCountry.code}</span>
                          <ChevronDown className={`w-3 h-3 text-gray-400 ${isCountryOpen ? 'rotate-180' : ''}`} />
                        </div>
                        
                        <input 
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handlePhoneChange}
                          placeholder="9876543210"
                          className="flex-1 px-3 py-3 border border-gray-300 rounded-r-lg focus:border-orange-500 focus:ring-2 focus:ring-orange-200 outline-none text-sm"
                          required
                          disabled={isSubmitting}
                        />
                      </div>

                      {isCountryOpen && (
                        <>
                          <div 
                            className="fixed inset-0 z-40"
                            onClick={() => setIsCountryOpen(false)}
                          />
                          <div className="absolute top-full left-0 mt-1 w-full md:w-64 bg-white border border-gray-200 shadow-lg rounded-lg z-50">
                            {countries.map((country) => (
                              <div 
                                key={country.code}
                                className="px-3 py-2 hover:bg-gray-50 flex items-center gap-2 cursor-pointer"
                                onClick={() => {
                                  setSelectedCountry(country);
                                  setIsCountryOpen(false);
                                }}
                              >
                                <img 
                                  src={`https://flagcdn.com/${country.flag}.svg`} 
                                  className="w-4 h-3 object-cover"
                                  alt={country.name}
                                />
                                <span className="text-sm">{country.code}</span>
                                <span className="text-xs text-gray-500 ml-auto">{country.name}</span>
                              </div>
                            ))}
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Instagram ID */}
                  <div className="space-y-1.5 col-span-1 md:col-span-2">
                    <label className="text-gray-700 font-medium text-sm">Instagram ID (optional)</label>
                    <div className="relative">
                      <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm">@</div>
                      <input 
                        type="text"
                        name="instagram"
                        value={formData.instagram}
                        onChange={handleInputChange}
                        placeholder="username"
                        className="w-full pl-8 pr-3 py-3 border border-gray-300 rounded-lg focus:border-orange-500 focus:ring-2 focus:ring-orange-200 outline-none text-sm"
                        disabled={isSubmitting}
                      />
                    </div>
                  </div>

                  {/* Anonymous Donation */}
                  <div className="col-span-1 md:col-span-2 mt-2">
                    <label className="flex items-center space-x-3 cursor-pointer">
                      <input
                        type="checkbox"
                        name="isAnonymous"
                        checked={formData.isAnonymous}
                        onChange={handleInputChange}
                        className="w-5 h-5 text-orange-600 rounded focus:ring-orange-500"
                        disabled={isSubmitting}
                      />
                      <div>
                        <span className="text-sm font-medium text-gray-700">
                          Make this an anonymous donation
                        </span>
                        <p className="text-xs text-gray-500 mt-1">
                          Your name won't appear publicly
                        </p>
                      </div>
                    </label>
                  </div>
                </div>

                {/* Next Button */}
                <div className="flex justify-end pt-4">
                  <button 
                    onClick={handleNext}
                    disabled={!formData.name || !formData.email || !formData.phone || isSubmitting}
                    className={`px-6 py-3 rounded-lg font-bold text-white transition-all ${
                      !formData.name || !formData.email || !formData.phone || isSubmitting
                        ? 'bg-gray-300 cursor-not-allowed'
                        : 'bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 shadow-md hover:shadow-lg'
                    }`}
                  >
                    {isSubmitting ? 'Processing...' : 'Next'}
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2: Donation Details */}
            {step === 2 && (
              <div className="space-y-6 animate-fadeIn">
                <div className="text-center mb-6">
                  <h3 className="text-xl font-bold text-gray-800 mb-2">Make An Unforgettable Donation</h3>
                  <p className="text-gray-600 text-sm">Your Contribution will support</p>
                </div>
                
                {/* Donation Type Buttons */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {['20 Count', '60 Count', '100 Count', 'Custom'].map((opt, index) => {
                    const value = index === 0 ? '20' : index === 1 ? '60' : index === 2 ? '100' : 'custom';
                    return (
                      <button
                        key={index}
                        onClick={() => handleCountChange(value)}
                        disabled={isSubmitting}
                        className={`py-3 rounded-lg border text-sm font-medium transition-all ${
                          donationType === value 
                            ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white border-transparent shadow-md' 
                            : 'border-gray-300 text-gray-600 hover:border-orange-300 hover:bg-orange-50'
                        } ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {/* Custom Count Input */}
                {donationType === 'custom' && (
                  <div className="p-4 bg-orange-50 rounded-lg border border-orange-200">
                    <input
                      type="text"
                      value={customCount}
                      onChange={handleCustomCountChange}
                      placeholder="Enter custom count"
                      className="w-full px-4 py-3 rounded-lg border border-orange-300 outline-none focus:ring-2 focus:ring-orange-200 bg-white text-sm"
                      disabled={isSubmitting}
                    />
                  </div>
                )}

                {/* Donation Details Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-gray-700 font-medium text-sm">Count</label>
                    <div className="px-4 py-3 rounded-lg border border-gray-300 bg-gray-50 font-medium text-sm">
                      {formData.count}
                    </div>
                  </div>
                  
                  <div className="space-y-1.5">
                    <label className="text-gray-700 font-medium text-sm">Total Amount</label>
                    <div className={`px-4 py-3 rounded-lg border border-green-500 bg-green-50`}>
                      <div className={`text-lg font-bold text-green-700`}>
                        {formatAmount(formData.totalAmount)}
                      </div>
                      <div className="text-xs text-gray-500 mt-0.5">
                        {formData.count} × {formatAmount(itemPrice)} each
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-1.5">
                    <label className="text-gray-700 font-medium text-sm">Service Date</label>
                    <div className="relative">
                      <Calendar className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                      <input 
                        type="date" 
                        name="serviceDate"
                        value={formData.serviceDate}
                        onChange={handleInputChange}
                        min={new Date().toISOString().split('T')[0]}
                        className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:border-orange-500 focus:ring-2 focus:ring-orange-200 outline-none text-sm"
                        disabled={isSubmitting}
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-1.5">
                    <label className="text-gray-700 font-medium text-sm">Name of Parcel</label>
                    <input 
                      type="text" 
                      name="parcelName"
                      value={formData.parcelName}
                      onChange={handleInputChange}
                      placeholder="Enter name for parcel"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:border-orange-500 focus:ring-2 focus:ring-orange-200 outline-none text-sm"
                      disabled={isSubmitting}
                    />
                    <div className="text-xs text-gray-500 mt-1">
                      This name will appear on the parcel label with QR code
                    </div>
                  </div>
                </div>

                {/* Navigation Buttons */}
                <div className="flex justify-between items-center pt-6">
                  <button 
                    onClick={handleBack}
                    disabled={isSubmitting}
                    className="flex items-center gap-2 px-5 py-3 rounded-lg font-medium text-sm text-gray-600 hover:bg-gray-100 transition-colors disabled:opacity-50"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Back
                  </button>
                  <button 
                    onClick={handleNext}
                    disabled={isSubmitting}
                    className={`px-6 py-3 rounded-lg font-bold text-sm transition-all shadow-md hover:shadow-lg ${
                      isSubmitting
                        ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        : 'bg-gradient-to-r from-orange-500 to-red-500 text-white hover:from-orange-600 hover:to-red-600'
                    }`}
                  >
                    {isSubmitting ? 'Processing...' : 'Next'}
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: Packages Selection */}
            {step === 3 && (
              <div className="space-y-6 animate-fadeIn">
                <div className="text-center mb-6">
                  <h3 className="text-xl font-bold text-gray-800 mb-2">Packages & Addons</h3>
                  <p className="text-gray-600 text-sm">Enhance your donation experience</p>
                </div>
                
                {/* Packages Section */}
                {campaign.packages && campaign.packages.length > 0 && (
                  <div className="mb-8">
                    <h4 className="text-lg font-bold text-gray-800 mb-4">Packages</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {campaign.packages.map((pkg) => (
                        <div 
                          key={pkg._id}
                          onClick={() => !isSubmitting && handlePackageSelect(pkg._id)}
                          className={`relative rounded-xl overflow-hidden border-2 cursor-pointer transition-all hover:scale-[1.02] ${
                            selectedPackages.includes(pkg._id)
                              ? 'border-orange-500 ring-2 ring-orange-200 shadow-lg' 
                              : 'border-gray-200 hover:border-orange-300'
                          } ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                          <div className="h-32 flex items-center justify-center bg-gradient-to-br from-orange-100 to-red-100">
                            {pkg.icon ? (
                              <div className="text-4xl">{pkg.icon}</div>
                            ) : (
                              <Package className="w-10 h-10 text-orange-500" />
                            )}
                          </div>
                          <div className={`absolute top-3 right-3 w-6 h-6 rounded-full border flex items-center justify-center ${
                            selectedPackages.includes(pkg._id)
                              ? 'border-orange-500 bg-orange-500' 
                              : 'border-white bg-white/50'
                          }`}>
                            {selectedPackages.includes(pkg._id) && (
                              <Check className="w-3.5 h-3.5 text-white" />
                            )}
                          </div>
                          <div className="p-4 bg-gradient-to-r from-orange-500 to-red-500 text-white">
                            <div className="text-sm font-bold">{pkg.name}</div>
                            <div className="text-xs mt-0.5 opacity-90">{pkg.description}</div>
                            {pkg.price > 0 && (
                              <div className="text-xs font-bold mt-1">+ {formatAmount(pkg.price)}</div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* AddOns Section */}
                {campaign.addOns && campaign.addOns.length > 0 && (
                  <div className="mb-8">
                    <h4 className="text-lg font-bold text-gray-800 mb-4">Addons</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {campaign.addOns.map((addon) => (
                        <div 
                          key={addon._id}
                          onClick={() => !isSubmitting && handleAddOnSelect(addon._id)}
                          className={`relative rounded-lg overflow-hidden border-2 cursor-pointer transition-all hover:scale-[1.02] ${
                            selectedAddOns.includes(addon._id)
                              ? 'border-blue-500 ring-2 ring-blue-200 shadow-lg' 
                              : 'border-gray-200 hover:border-blue-300'
                          } ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                          <div className="p-4 bg-gradient-to-r from-blue-500 to-cyan-500 text-white">
                            <div className="flex items-center justify-between">
                              <div>
                                <div className="text-sm font-bold">{addon.name}</div>
                                <div className="text-xs mt-0.5 opacity-90">{addon.description}</div>
                              </div>
                              {addon.icon && (
                                <div className="text-2xl">{addon.icon}</div>
                              )}
                            </div>
                            {addon.price > 0 && (
                              <div className="text-xs font-bold mt-2">+ {formatAmount(addon.price)}</div>
                            )}
                          </div>
                          <div className={`absolute top-3 right-3 w-6 h-6 rounded-full border flex items-center justify-center ${
                            selectedAddOns.includes(addon._id)
                              ? 'border-blue-500 bg-blue-500' 
                              : 'border-white bg-white/50'
                          }`}>
                            {selectedAddOns.includes(addon._id) && (
                              <Check className="w-3.5 h-3.5 text-white" />
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Image Upload Section (Shown only when any package is selected) */}
                {selectedPackages.length > 0 && (
                  <div className="p-6 bg-orange-50 rounded-xl border border-orange-200 mb-6">
                    <h4 className="text-base font-bold text-gray-800 mb-3 flex items-center gap-2">
                      <FileImage className="w-5 h-5 text-orange-500" />
                      Upload Your Image
                    </h4>
                    
                    {uploadedImage ? (
                      <div className="flex flex-col sm:flex-row items-center gap-6">
                        <div className="rounded-lg overflow-hidden border-2 border-orange-300 shadow-md w-32 h-32">
                          <img 
                            src={URL.createObjectURL(uploadedImage)} 
                            alt="Uploaded preview" 
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1">
                          <div className="text-sm font-medium text-gray-700 mb-1">
                            {uploadedImage.name}
                          </div>
                          <div className="text-xs text-gray-500 mb-4">
                            {Math.round(uploadedImage.size / 1024)} KB • Image
                          </div>
                          <div className="flex gap-2">
                            <button 
                              onClick={handleRemoveImage}
                              disabled={isSubmitting}
                              className="px-4 py-2 text-sm bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors font-medium disabled:opacity-50 flex items-center gap-1"
                            >
                              <Trash2 className="w-4 h-4" />
                              Remove
                            </button>
                            <button 
                              onClick={() => !isSubmitting && fileInputRef.current?.click()}
                              disabled={isSubmitting}
                              className="px-4 py-2 text-sm bg-orange-100 text-orange-600 rounded-lg hover:bg-orange-200 transition-colors font-medium disabled:opacity-50"
                            >
                              Change
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div 
                        onClick={() => !isSubmitting && fileInputRef.current?.click()}
                        className={`border-2 border-dashed border-orange-300 rounded-xl p-6 text-center cursor-pointer hover:border-orange-400 hover:bg-orange-100 transition-all bg-white ${
                          isSubmitting ? 'opacity-50 cursor-not-allowed' : ''
                        }`}
                      >
                        <Camera className="w-10 h-10 text-orange-400 mx-auto mb-3" />
                        <div className="text-base font-medium text-gray-700 mb-1">
                          Choose Image File
                        </div>
                        <div className="text-sm text-gray-500">
                          No Image chosen • Max 5MB
                        </div>
                      </div>
                    )}
                    
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                    
                    <div className="mt-4 text-xs text-gray-500">
                      <p>• Selected package requires an image upload</p>
                      <p>• Supported formats: JPG, PNG, WEBP, GIF</p>
                      <p>• Maximum file size: 5MB</p>
                      <p>• You'll be able to track upload status after payment</p>
                    </div>
                  </div>
                )}

                {/* Total Contribution */}
                <div className="p-6 bg-gradient-to-r from-orange-50 to-red-50 rounded-xl border border-orange-200">
                  <h4 className="text-base font-bold text-gray-800 mb-4">Total Contribution</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center pb-3 border-b border-gray-200">
                      <span className="text-sm text-gray-600">Base Donation:</span>
                      <span className="font-bold text-sm text-gray-800">{formatAmount(formData.totalAmount)}</span>
                    </div>
                    
                    {/* Package Charges */}
                    {selectedPackages.map(packageId => {
                      const pkg = campaign?.packages?.find(p => p._id === packageId);
                      if (pkg && pkg.price > 0) {
                        return (
                          <div key={packageId} className="flex justify-between items-center">
                            <span className="text-sm text-gray-600">{pkg.name}:</span>
                            <span className="font-medium text-sm text-green-600">+ {formatAmount(pkg.price)}</span>
                          </div>
                        );
                      }
                      return null;
                    })}
                    
                    {/* Addon Charges */}
                    {selectedAddOns.map(addOnId => {
                      const addon = campaign?.addOns?.find(a => a._id === addOnId);
                      if (addon && addon.price > 0) {
                        return (
                          <div key={addOnId} className="flex justify-between items-center">
                            <span className="text-sm text-gray-600">{addon.name}:</span>
                            <span className="font-medium text-sm text-green-600">+ {formatAmount(addon.price)}</span>
                          </div>
                        );
                      }
                      return null;
                    })}
                    
                    <div className="pt-4 mt-3 border-t-2 border-orange-300">
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-lg text-gray-900">Total Amount:</span>
                        <span className="text-xl font-bold text-orange-600">
                          {formatAmount(calculateTotal())}
                        </span>
                      </div>
                      <div className="text-xs text-gray-500 mt-1 text-right">
                        Includes all selected packages and addons
                      </div>
                    </div>
                  </div>
                </div>

                {/* Navigation Buttons */}
                <div className="flex justify-between items-center pt-4">
                  <button 
                    onClick={handleBack}
                    disabled={isSubmitting}
                    className="flex items-center gap-2 px-5 py-3 rounded-lg font-medium text-sm text-gray-600 hover:bg-gray-100 transition-colors disabled:opacity-50"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Back
                  </button>
                  <button 
                    onClick={handleSubmit}
                    disabled={isSubmitting || (selectedPackages.length > 0 && !uploadedImage)}
                    className={`px-8 py-3 rounded-lg font-bold text-sm transition-all shadow-lg hover:shadow-xl ${
                      isSubmitting || (selectedPackages.length > 0 && !uploadedImage)
                        ? 'bg-gray-300 cursor-not-allowed text-gray-500'
                        : 'bg-gradient-to-r from-orange-500 to-red-500 text-white hover:from-orange-600 hover:to-red-600'
                    }`}
                  >
                    {isSubmitting ? (
                      <span className="flex items-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Processing...
                      </span>
                    ) : selectedPackages.length > 0 && !uploadedImage ? (
                      'Upload Required Image'
                    ) : (
                      `DONATE NOW ${formatAmount(calculateTotal())}`
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}