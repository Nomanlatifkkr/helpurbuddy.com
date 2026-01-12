'use client'
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { authUtils } from '../lib/api/api';
import { donationAPI } from '../lib/api/donationAPI';
import LoginModal from './LoginModal';
import SuccessPopup from './SuccessPopup';
import Image from 'next/image';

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

// Razorpay test mode limit (1 lakh INR)
const RAZORPAY_MAX_AMOUNT = 100000;

// Demo images
const demoImages = {
  education: {
    banner: '/demo/education-banner.jpg', // Replace with your actual image path
    alt: 'Children studying in classroom',
    fallback: 'bg-gradient-to-r from-orange-500 via-amber-500 to-yellow-500'
  },
  healthcare: {
    banner: '/demo/healthcare-banner.jpg', // Replace with your actual image path
    alt: 'Healthcare workers helping patients',
    fallback: 'bg-gradient-to-r from-purple-500 via-violet-500 to-indigo-500'
  }
};

export const DonationModal = ({ isOpen, onClose }) => {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('education');
  const [amount, setAmount] = useState('1000');
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [customAmount, setCustomAmount] = useState('');
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [donationData, setDonationData] = useState(null);
  const [amountError, setAmountError] = useState('');

  // Initialize user data
  useEffect(() => {
    if (typeof window !== 'undefined' && authUtils.isAuthenticated()) {
      const user = authUtils.getUser();
      if (user) {
        setName(user.name || '');
        setEmail(user.email || '');
        setMobile(user.phone || '');
      }
    }
  }, []);

  const theme = activeTab === 'education' 
    ? { 
        primary: '#FF7A00', 
        button: 'bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700' 
      }
    : { 
        primary: '#9568FF', 
        button: 'bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700' 
      };

  useEffect(() => {
    const handleEsc = (e) => e.key === 'Escape' && onClose();
    if (isOpen) {
      window.addEventListener('keydown', handleEsc);
      loadRazorpayScript();
    }
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  // Validate amount on change
  useEffect(() => {
    const amountNum = parseInt(amount || '0');
    if (amountNum > RAZORPAY_MAX_AMOUNT) {
      setAmountError(`Amount exceeds maximum allowed (₹${RAZORPAY_MAX_AMOUNT.toLocaleString()})`);
    } else {
      setAmountError('');
    }
  }, [amount]);

  if (!isOpen) return null;

  const presetAmounts = [1000, 5000, 10000, 20000];

  const handleCustomAmount = (value) => {
    const numValue = parseInt(value) || 0;
    
    if (numValue > RAZORPAY_MAX_AMOUNT) {
      toast.error(`Amount cannot exceed ₹${RAZORPAY_MAX_AMOUNT.toLocaleString()}`);
      return;
    }
    
    if (numValue >= 10 && numValue <= 1000000) {
      setAmount(numValue.toString());
      setCustomAmount('');
      toast.success(`Amount set to ₹${numValue.toLocaleString()}`);
    } else {
      toast.error('Amount must be between ₹10 and ₹10,00,000');
    }
  };

  const processDonation = async () => {
    setIsSubmitting(true);
    setAmountError('');

    try {
      const amountNum = parseInt(amount);
      
      // Final validation
      if (amountNum > RAZORPAY_MAX_AMOUNT) {
        setAmountError(`Amount (₹${amountNum.toLocaleString()}) exceeds maximum allowed (₹${RAZORPAY_MAX_AMOUNT.toLocaleString()})`);
        toast.error('Please reduce the donation amount');
        setIsSubmitting(false);
        return;
      }

      if (amountNum < 10) {
        toast.error('Minimum donation amount is ₹10');
        setIsSubmitting(false);
        return;
      }

      console.log('🚀 Starting donation...', {
        amount: amountNum,
        category: activeTab,
        isAnonymous
      });

      // Create donation order
      const donationData = {
        amount: amountNum,
        category: activeTab,
        name: isAnonymous ? 'Anonymous' : name,
        email: isAnonymous ? 'anonymous@example.com' : email,
        mobile: isAnonymous ? '0000000000' : mobile,
        isAnonymous
      };

      const orderResult = await donationAPI.createDonationOrder(donationData);
      
      if (!orderResult.success) {
        throw new Error(orderResult.message || 'Failed to create donation');
      }

      console.log('✅ Order created:', orderResult.order.id);

      // Load Razorpay
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        throw new Error('Payment gateway not available');
      }

      // Initialize Razorpay
      const razorpayKey = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
      if (!razorpayKey) {
        throw new Error('Payment configuration error');
      }

      const options = {
        key: razorpayKey,
        amount: orderResult.order.amount,
        currency: 'INR',
        name: 'ELPURBUDDY Foundation',
        description: `Donation for ${activeTab === 'education' ? 'Education Support' : 'Healthcare Support'}`,
        image: '/logo.png',
        order_id: orderResult.order.id,
        handler: async (response) => {
          try {
            console.log('✅ Payment successful, verifying...');

            // Verify payment
            const verificationData = {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              donationId: orderResult.donation.id
            };

            const verifyResponse = await donationAPI.verifyDonationPayment(verificationData);
            
            if (verifyResponse.success) {
              // Set donation data for success popup
              setDonationData({
                trackingId: verifyResponse.donation.trackingId,
                amount: verifyResponse.donation.amount,
                category: verifyResponse.donation.category,
                impactDetails: verifyResponse.donation.impactDetails
              });
              
              // Show success popup
              setShowSuccessPopup(true);
              
              // Update user stats in local storage
              if (!isAnonymous) {
                const user = authUtils.getUser();
                if (user) {
                  const updatedUser = {
                    ...user,
                    totalDonations: (user.totalDonations || 0) + 1,
                    totalDonated: (user.totalDonated || 0) + amountNum
                  };
                  authUtils.updateUser(updatedUser);
                }
              }
            } else {
              toast.error(verifyResponse.message || 'Payment verification failed');
            }
          } catch (verificationError) {
            console.error('❌ Verification error:', verificationError);
            toast.error('Payment verification failed. Please contact support.');
          }
        },
        prefill: {
          name: isAnonymous ? 'Anonymous' : name,
          email: isAnonymous ? 'anonymous@example.com' : email,
          contact: isAnonymous ? '0000000000' : mobile,
        },
        theme: {
          color: theme.primary,
        },
        modal: {
          ondismiss: () => {
            toast('Payment cancelled');
            setIsSubmitting(false);
          }
        },
        notes: {
          category: activeTab,
          isAnonymous: isAnonymous.toString()
        }
      };

      console.log('📋 Razorpay options:', options);

      const razorpay = new window.Razorpay(options);
      
      razorpay.on('payment.failed', (response) => {
        console.error('❌ Payment failed:', response.error);
        toast.error(`Payment failed: ${response.error.description || 'Unknown error'}`);
        setIsSubmitting(false);
      });

      razorpay.open();
      
    } catch (error) {
      console.error('❌ Donation error:', error);
      toast.error(error.message || 'Failed to process donation');
      setIsSubmitting(false);
    }
  };

  const handleDonation = async () => {
    const amountNum = parseInt(amount || '0');
    
    // Validation
    if (amountNum > RAZORPAY_MAX_AMOUNT) {
      setAmountError(`Amount (₹${amountNum.toLocaleString()}) exceeds maximum allowed (₹${RAZORPAY_MAX_AMOUNT.toLocaleString()})`);
      toast.error('Please reduce the donation amount');
      return;
    }

    if (!amount || amountNum < 10) {
      toast.error('Minimum donation amount is ₹10');
      return;
    }

    if (!isAnonymous) {
      if (!name.trim()) {
        toast.error('Please enter your name');
        return;
      }
      if (!email.trim() || !/\S+@\S+\.\S+/.test(email)) {
        toast.error('Please enter a valid email');
        return;
      }
      // Mobile validation is optional for now
    }

    // Check authentication
    if (!authUtils.isAuthenticated()) {
      sessionStorage.setItem('pendingDonation', JSON.stringify({
        amount: parseInt(amount),
        name: isAnonymous ? 'Anonymous' : name,
        email: isAnonymous ? 'anonymous@example.com' : email,
        mobile: isAnonymous ? '0000000000' : mobile,
        category: activeTab,
        isAnonymous
      }));
      setShowLoginModal(true);
      return;
    }

    await processDonation();
  };

  const handleLoginSuccess = () => {
    setShowLoginModal(false);
    const pendingDonation = JSON.parse(sessionStorage.getItem('pendingDonation') || '{}');
    if (pendingDonation.amount) {
      setAmount(pendingDonation.amount.toString());
      setName(pendingDonation.name);
      setEmail(pendingDonation.email);
      setMobile(pendingDonation.mobile);
      setIsAnonymous(pendingDonation.isAnonymous);
      setActiveTab(pendingDonation.category || 'education');
      sessionStorage.removeItem('pendingDonation');
      
      // Validate amount after setting
      setTimeout(() => {
        const amountNum = parseInt(pendingDonation.amount);
        if (amountNum > RAZORPAY_MAX_AMOUNT) {
          setAmountError(`Amount (₹${amountNum.toLocaleString()}) exceeds maximum allowed (₹${RAZORPAY_MAX_AMOUNT.toLocaleString()})`);
          toast.error('Amount exceeds limit. Please reduce amount.');
        } else {
          processDonation();
        }
      }, 100);
    }
  };

  const handleSuccessPopupClose = () => {
    setShowSuccessPopup(false);
    setDonationData(null);
    onClose();
  };

  return (
    <>
      <div className="fixed inset-0 z-[200] flex justify-center items-center p-2 sm:p-4">
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm" 
          onClick={onClose}
        />
        
        <div className="relative bg-white w-full max-w-[480px] max-h-[90vh] md:max-h-[95vh] rounded-xl md:rounded-2xl shadow-2xl overflow-hidden flex flex-col mx-2 sm:mx-4">
          {/* Header */}
          <div className="flex justify-between items-center px-4 sm:px-5 py-3 sm:py-4 border-b border-gray-100 sticky top-0 bg-white z-10">
            <h2 className="text-lg sm:text-xl font-bold text-gray-800">Make a Donation</h2>
            <button 
              onClick={onClose} 
              className="text-gray-400 hover:text-gray-600 text-xl sm:text-2xl p-1 transition-colors"
              aria-label="Close"
              disabled={isSubmitting}
            >
              ✕
            </button>
          </div>

          {/* Content Container with Scroll */}
          <div className="flex-1 overflow-y-auto">
            {/* Tabs */}
            <div className="flex gap-2 px-4 sm:px-5 pt-4 sticky top-0 bg-white z-5">
              <button
                onClick={() => setActiveTab('education')}
                disabled={isSubmitting}
                className={`flex-1 py-2.5 sm:py-3 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                  activeTab === 'education'
                    ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-md'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                } ${isSubmitting ? 'opacity-70 cursor-not-allowed' : ''}`}
              >
                📚 Education
              </button>
              <button
                onClick={() => setActiveTab('healthcare')}
                disabled={isSubmitting}
                className={`flex-1 py-2.5 sm:py-3 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                  activeTab === 'healthcare'
                    ? 'bg-gradient-to-r from-purple-500 to-indigo-500 text-white shadow-md'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                } ${isSubmitting ? 'opacity-70 cursor-not-allowed' : ''}`}
              >
                🏥 Healthcare
              </button>
            </div>

            <form className="px-4 sm:px-5 py-3 sm:py-4" onSubmit={(e) => e.preventDefault()}>
              {/* Banner with Demo Image */}
              <div className="relative h-32 sm:h-40 md:h-48 rounded-xl overflow-hidden mb-4 sm:mb-6 shadow-md">
                {/* Fallback gradient background */}
                <div className={`absolute inset-0 ${demoImages[activeTab].fallback} flex items-center justify-center`}>
                  <div className="text-center text-white p-4 z-10">
                    <h3 className="text-lg sm:text-2xl md:text-3xl font-bold mb-1 sm:mb-2">
                      {activeTab === 'education' ? '📚 Support Education' : '🏥 Support Healthcare'}
                    </h3>
                    <p className="text-xs sm:text-sm md:text-base opacity-90">
                      {activeTab === 'education' 
                        ? 'Help children get access to quality education' 
                        : 'Provide healthcare for those in need'}
                    </p>
                  </div>
                  {/* Overlay pattern */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
                </div>
                
                {/* Optional: Add actual image when available */}
                {/* <Image
                  src={demoImages[activeTab].banner}
                  alt={demoImages[activeTab].alt}
                  fill
                  className="object-cover"
                  sizes="(max-width: 480px) 100vw, 480px"
                  priority
                /> */}
              </div>

              {/* Amount Selection */}
              <div className="mb-4 sm:mb-6">
                <label className="block text-sm font-semibold text-gray-700 mb-2 sm:mb-3">
                  Select Amount (₹)
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-2 gap-2 sm:gap-3 mb-3 sm:mb-4">
                  {presetAmounts.map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => {
                        if (amt > RAZORPAY_MAX_AMOUNT) {
                          setAmountError(`Amount (₹${amt.toLocaleString()}) exceeds maximum allowed (₹${RAZORPAY_MAX_AMOUNT.toLocaleString()})`);
                          toast.error('Amount exceeds limit');
                        } else {
                          setAmount(amt.toString());
                          setAmountError('');
                          toast.success(`Amount set to ₹${amt.toLocaleString()}`);
                        }
                      }}
                      disabled={isSubmitting || amt > RAZORPAY_MAX_AMOUNT}
                      className={`py-3 sm:py-4 rounded-lg font-semibold transition-all text-xs sm:text-sm ${
                        amount === amt.toString()
                          ? activeTab === 'education'
                            ? 'bg-orange-50 text-orange-600 border-2 border-orange-400 shadow-sm'
                            : 'bg-purple-50 text-purple-600 border-2 border-purple-400 shadow-sm'
                          : amt > RAZORPAY_MAX_AMOUNT
                            ? 'border border-red-300 text-red-500 bg-red-50 opacity-70'
                            : 'border border-gray-200 text-gray-700 hover:border-gray-300 hover:bg-gray-50'
                      } ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      ₹{amt.toLocaleString()}
                      {amt > RAZORPAY_MAX_AMOUNT && (
                        <span className="block text-xs text-red-500 mt-1">Over Limit</span>
                      )}
                    </button>
                  ))}
                </div>
                
                {/* Amount Error Message */}
                {amountError && (
                  <div className="mb-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                    <div className="flex items-start gap-2">
                      <div className="text-red-600 text-sm">⚠️</div>
                      <div>
                        <p className="text-sm text-red-700 font-medium">{amountError}</p>
                        <p className="text-xs text-red-600 mt-1">
                          Maximum allowed: ₹{RAZORPAY_MAX_AMOUNT.toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
                
                {/* Custom Amount */}
                <div className="mb-3">
                  <label className="block text-sm font-medium text-gray-600 mb-2">
                    Or enter custom amount:
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <div className="relative flex-1">
                      <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">₹</span>
                      <input
                        type="number"
                        value={customAmount}
                        onChange={(e) => {
                          const value = e.target.value.replace(/\D/g, '');
                          const numValue = parseInt(value) || 0;
                          if (numValue > RAZORPAY_MAX_AMOUNT) {
                            setAmountError(`Cannot exceed ₹${RAZORPAY_MAX_AMOUNT.toLocaleString()}`);
                          } else {
                            setAmountError('');
                          }
                          setCustomAmount(value);
                        }}
                        placeholder="Enter amount"
                        className="w-full border border-gray-300 rounded-lg pl-9 pr-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        min="10"
                        max={RAZORPAY_MAX_AMOUNT}
                        step="10"
                        disabled={isSubmitting}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCustomAmount(customAmount)}
                      disabled={!customAmount || isSubmitting}
                      className="px-4 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 disabled:bg-gray-300 disabled:bg-none disabled:cursor-not-allowed text-white rounded-lg text-sm font-medium transition-all whitespace-nowrap"
                    >
                      Apply
                    </button>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    Amount range: ₹10 - ₹{RAZORPAY_MAX_AMOUNT.toLocaleString()}
                  </p>
                </div>
                
                <div className="flex justify-between items-center text-sm p-3 bg-gray-50 rounded-lg">
                  <span className="text-gray-600 font-medium">Selected amount:</span>
                  <span className={`font-bold text-lg sm:text-xl ${
                    parseInt(amount || '0') > RAZORPAY_MAX_AMOUNT ? 'text-red-600' : 'text-gray-800'
                  }`}>
                    ₹{(parseInt(amount || 0)).toLocaleString()}
                  </span>
                </div>
              </div>

            

              {/* Donor Information */}
              {!isAnonymous && (
                <div className="space-y-3 sm:space-y-4 mb-4 sm:mb-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your full name"
                      className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      required
                      disabled={isSubmitting}
                    />
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        required
                        disabled={isSubmitting}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Mobile Number
                      </label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">+91</span>
                        <input
                          type="tel"
                          value={mobile}
                          onChange={(e) => {
                            const value = e.target.value.replace(/\D/g, '').slice(0, 10);
                            setMobile(value);
                          }}
                          placeholder="9876543210"
                          className="w-full border border-gray-300 rounded-lg pl-12 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          maxLength="10"
                          disabled={isSubmitting}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Donate Button */}
              <div className="mt-4 sm:mt-6 pb-3 sm:pb-4">
                <button
                  type="button"
                  onClick={handleDonation}
                  disabled={isSubmitting || parseInt(amount || '0') > RAZORPAY_MAX_AMOUNT}
                  className={`w-full py-3 sm:py-4 text-white rounded-lg font-bold text-base sm:text-lg transition-all shadow-lg hover:shadow-xl ${theme.button} ${
                    isSubmitting || parseInt(amount || '0') > RAZORPAY_MAX_AMOUNT 
                    ? 'opacity-70 cursor-not-allowed' 
                    : ''
                  }`}
                >
                  {isSubmitting ? (
                    <span className="flex items-center justify-center gap-3">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Processing...
                    </span>
                  ) : parseInt(amount || '0') > RAZORPAY_MAX_AMOUNT ? (
                    'Amount Exceeds Limit'
                  ) : (
                    `Donate ₹${(parseInt(amount || 0)).toLocaleString()}`
                  )}
                </button>
                
                {!authUtils.isAuthenticated() && (
                  <p className="text-xs text-gray-500 text-center mt-3">
                    🔒 You'll be asked to login before payment
                  </p>
                )}
                
                <div className="mt-4 text-center">
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-2 text-xs text-gray-500">
                    <div className="flex items-center gap-1">
                      <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      <span>100% Secure</span>
                    </div>
                    <span className="hidden sm:inline">•</span>
                    <div className="flex items-center gap-1">
                      <svg className="w-4 h-4 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M4 4a2 2 0 00-2 2v4a2 2 0 002 2V6h10a2 2 0 00-2-2H4zm2 6a2 2 0 012-2h8a2 2 0 012 2v4a2 2 0 01-2 2H8a2 2 0 01-2-2v-4zm6 4a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                      </svg>
                      <span>80G Tax Deductible</span>
                    </div>
                    <span className="hidden sm:inline">•</span>
                    <div className="flex items-center gap-1">
                      <svg className="w-4 h-4 text-orange-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 8a6 6 0 01-7.743 5.743L10 14l-1 1-1 1H6v2H2v-4l4.257-4.257A6 6 0 1118 8zm-6-4a1 1 0 100 2 2 2 0 012 2 1 1 0 102 0 4 4 0 00-4-4z" clipRule="evenodd" />
                      </svg>
                      <span>Real Impact</span>
                    </div>
                  </div>
                  
                
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>

      {showLoginModal && (
        <LoginModal
          isOpen={showLoginModal}
          onClose={() => {
            setShowLoginModal(false);
            sessionStorage.removeItem('pendingDonation');
            toast.info('Login cancelled');
          }}
          onLoginSuccess={handleLoginSuccess}
        />
      )}

      {showSuccessPopup && donationData && (
        <SuccessPopup
          isOpen={showSuccessPopup}
          onClose={handleSuccessPopupClose}
          donationData={donationData}
        />
      )}
    </>
  );
};

export default DonationModal;