'use client'
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  CheckCircle, 
  Download, 
  Share2, 
  Home,
  ExternalLink,
  Mail,
  FileText,
  Heart,
  Sparkles
} from 'lucide-react';
import toast from 'react-hot-toast';
import { authUtils } from '../lib/api/api';
import { donationAPI } from '../lib/api/donationAPI';

const SuccessPopup = ({ isOpen, onClose, donationData }) => {
  const router = useRouter();
  const [donationDetails, setDonationDetails] = useState(donationData);
  const [receiptUrl, setReceiptUrl] = useState('');
  const [isGeneratingReceipt, setIsGeneratingReceipt] = useState(false);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      
      // Generate receipt URL
      if (donationData?.trackingId) {
        setReceiptUrl(`${window.location.origin}/receipt/${donationData.trackingId}`);
      }
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, donationData]);

  if (!isOpen) return null;

  const categoryInfo = {
    education: {
      icon: '📚',
      title: 'Education Support',
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
      impact: 'children educated'
    },
    healthcare: {
      icon: '🏥',
      title: 'Healthcare Support',
      color: 'text-[#9568FF]',
      bgColor: 'bg-purple-50',
      impact: 'lives improved'
    }
  };

  const info = categoryInfo[donationDetails?.category || 'education'];

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'I just made a donation!',
          text: `I donated ₹${donationDetails?.amount} to ELPURBUDDY Foundation for ${info.title}. Join me in making a difference!`,
          url: window.location.href,
        });
      } else {
        await navigator.clipboard.writeText(
          `I donated ₹${donationDetails?.amount} to ELPURBUDDY Foundation for ${info.title}. Join me in making a difference!`
        );
        toast.success('Copied to clipboard!');
      }
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const handleDownloadReceipt = async () => {
    setIsGeneratingReceipt(true);
    try {
      // In a real app, this would generate/retrieve a PDF
      const receiptContent = `
        ELPURBUDDY Foundation
        Donation Receipt
        
        Tracking ID: ${donationDetails.trackingId}
        Amount: ₹${donationDetails.amount}
        Category: ${info.title}
        Date: ${new Date().toLocaleDateString()}
        
        Thank you for your generous donation!
        This receipt is eligible for 80G tax deduction.
      `;
      
      const blob = new Blob([receiptContent], { type: 'text/plain' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `receipt-${donationDetails.trackingId}.txt`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast.success('Receipt downloaded!');
    } catch (error) {
      console.error('Download error:', error);
      toast.error('Failed to download receipt');
    } finally {
      setIsGeneratingReceipt(false);
    }
  };

  const handleViewProfile = () => {
    onClose();
    router.push('/profile');
  };

  const handleDonateMore = () => {
    onClose();
    // You might want to trigger another donation modal
    toast.success('Thank you! You can donate again anytime.');
  };

  const impactMessages = [
    "Your donation helps provide education to underprivileged children",
    "You're making healthcare accessible to those in need",
    "Together, we're building a better future",
    "Your generosity creates lasting impact",
    "Every rupee makes a difference"
  ];

  const randomImpactMessage = impactMessages[Math.floor(Math.random() * impactMessages.length)];

  return (
    <>
      {/* Overlay */}
      <div 
        className="fixed inset-0 bg-black/70 z-[250] backdrop-blur-sm transition-opacity duration-300"
        onClick={onClose}
      />
      
      {/* Popup */}
      <div className="fixed inset-0 z-[260] flex items-center justify-center p-4">
        <div 
          className="bg-white w-full max-w-[500px] max-h-[90vh] rounded-2xl shadow-2xl overflow-hidden flex flex-col animate-fadeIn"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header with Celebration */}
          <div className="relative bg-gradient-to-r from-green-500 to-emerald-600 p-6 text-center">
            <div className="absolute top-0 left-0 right-0 flex justify-center">
              <Sparkles className="w-8 h-8 text-yellow-300 animate-pulse" />
            </div>
            
            <div className="flex justify-center mb-4">
              <div className="relative">
                <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center">
                  <CheckCircle className="w-16 h-16 text-white" />
                </div>
                <Heart className="w-8 h-8 text-red-400 absolute -top-2 -right-2 animate-bounce" />
              </div>
            </div>
            
            <h2 className="text-3xl font-bold text-white mb-2">Thank You! 🎉</h2>
            <p className="text-white/90 text-lg">Your donation has been successfully processed</p>
          </div>

          {/* Content with Scroll */}
          <div className="flex-1 overflow-y-auto p-6">
            {/* Donation Summary */}
            <div className="mb-6">
              <div className={`${info.bgColor} rounded-xl p-5 mb-4`}>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{info.icon}</span>
                    <div>
                      <h3 className="font-bold text-gray-800">{info.title}</h3>
                      <p className="text-sm text-gray-600">Category</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-3xl font-bold text-green-600">₹{donationDetails?.amount?.toLocaleString()}</div>
                    <p className="text-sm text-gray-600">Amount Donated</p>
                  </div>
                </div>
                
                <div className="border-t border-gray-200 pt-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-sm text-gray-600">Tracking ID</p>
                      <p className="font-bold text-gray-800">{donationDetails?.trackingId}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-600">Date</p>
                      <p className="font-medium text-gray-800">{new Date().toLocaleDateString()}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Impact Message */}
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
                <div className="flex items-start gap-3">
                  <Sparkles className="w-6 h-6 text-blue-500 flex-shrink-0 mt-1" />
                  <div>
                    <h4 className="font-bold text-blue-800 mb-1">Your Impact</h4>
                    <p className="text-blue-700">{randomImpactMessage}</p>
                    {donationDetails?.impactDetails?.livesImpacted && (
                      <p className="text-blue-700 mt-2 font-medium">
                        🎯 Estimated Impact: {donationDetails.impactDetails.livesImpacted} {info.impact}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Next Steps */}
            <div className="mb-8">
              <h3 className="text-lg font-bold text-gray-800 mb-4">Next Steps</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <Mail className="w-5 h-5 text-gray-600" />
                  <div className="flex-1">
                    <p className="font-medium text-gray-800">Confirmation Email</p>
                    <p className="text-sm text-gray-600">Check your email for donation details</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <FileText className="w-5 h-5 text-gray-600" />
                  <div className="flex-1">
                    <p className="font-medium text-gray-800">Tax Receipt (80G)</p>
                    <p className="text-sm text-gray-600">Available for download for tax benefits</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <ExternalLink className="w-5 h-5 text-gray-600" />
                  <div className="flex-1">
                    <p className="font-medium text-gray-800">Track Progress</p>
                    <p className="text-sm text-gray-600">Follow how your donation is being used</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="border-t border-gray-200 p-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                onClick={handleDownloadReceipt}
                disabled={isGeneratingReceipt}
                className="flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg font-medium hover:from-blue-600 hover:to-blue-700 transition-all disabled:opacity-70"
              >
                {isGeneratingReceipt ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Download className="w-5 h-5" />
                    Download Receipt
                  </>
                )}
              </button>
              
              <button
                onClick={handleShare}
                className="flex items-center justify-center gap-2 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-all"
              >
                <Share2 className="w-5 h-5" />
                Share Impact
              </button>
              
              <button
                onClick={handleViewProfile}
                className="flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg font-medium hover:from-orange-600 hover:to-orange-700 transition-all"
              >
                <Home className="w-5 h-5" />
                View Dashboard
              </button>
              
              <button
                onClick={handleDonateMore}
                className="flex items-center justify-center gap-2 px-4 py-3 border-2 border-green-500 text-green-600 rounded-lg font-medium hover:bg-green-50 transition-all"
              >
                <Heart className="w-5 h-5" />
                Donate Again
              </button>
            </div>
            
            {/* Close Button */}
            <button
              onClick={onClose}
              className="w-full mt-4 text-sm text-gray-500 hover:text-gray-700 font-medium"
            >
              Close
            </button>
          </div>
        </div>
      </div>

      {/* Celebration Animation Styles */}
      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
        
        @media (max-width: 640px) {
          .max-h-\[90vh\] {
            max-height: 85vh;
          }
        }
      `}</style>
    </>
  );
};

export default SuccessPopup;