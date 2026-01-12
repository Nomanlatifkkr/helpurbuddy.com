'use client'
import React from 'react';
import { CheckCircle, Copy, Share2, Download, QrCode, Calendar, Package, Video, Image } from 'lucide-react';
import { useState } from 'react';

const SuccessPopup = ({ isOpen, onClose, donationData, isCampaign = false }) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen || !donationData) return null;

  const copyTrackingId = () => {
    navigator.clipboard.writeText(donationData.trackingId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const shareDonation = () => {
    if (navigator.share) {
      navigator.share({
        title: 'My Donation',
        text: `I just made a donation to support a great cause! Tracking ID: ${donationData.trackingId}`,
        url: window.location.href,
      });
    }
  };

  const downloadReceipt = () => {
    // In a real app, this would download the actual receipt
    const receiptContent = `
      Donation Receipt
      =================
      
      Tracking ID: ${donationData.trackingId}
      Amount: ₹${donationData.amount}
      ${isCampaign ? `Campaign: ${donationData.campaignTitle}` : `Category: ${donationData.category}`}
      Date: ${new Date().toLocaleDateString()}
      Status: ${donationData.currentStatus || 'Completed'}
      
      Thank you for your generous donation!
      
      ${process.env.NEXT_PUBLIC_APP_NAME || 'Donation Platform'}
    `;
    
    const blob = new Blob([receiptContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `receipt-${donationData.trackingId}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const getMediaRequirements = () => {
    if (!isCampaign || !donationData.selectedPackages) return [];
    
    const requirements = [];
    donationData.selectedPackages.forEach(pkg => {
      if (pkg.mediaType === 'image' || pkg.mediaType === 'both') {
        requirements.push({ type: 'image', label: 'Photos', icon: Image });
      }
      if (pkg.mediaType === 'video' || pkg.mediaType === 'both') {
        requirements.push({ type: 'video', label: 'Videos', icon: Video });
      }
      if (pkg.mediaType === 'certificate') {
        requirements.push({ type: 'certificate', label: 'Certificate', icon: Package });
      }
    });
    
    return requirements;
  };

  const mediaRequirements = getMediaRequirements();

  return (
    <>
      <div className="fixed inset-0 bg-black/50 z-[300] transition-opacity duration-300" onClick={onClose} />
      
      <div className="fixed inset-0 z-[310] flex items-center justify-center p-4">
        <div 
          className="bg-white rounded-xl w-full max-w-md overflow-hidden shadow-2xl animate-fadeIn"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-green-500 to-emerald-500 p-6 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 rounded-full mb-4">
              <CheckCircle className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Thank You! 🙏</h2>
            <p className="text-white/90">
              Your donation has been successfully processed
            </p>
          </div>

          {/* Content */}
          <div className="p-6">
            {/* Tracking ID */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-medium text-gray-700">Tracking ID</h3>
                <button
                  onClick={copyTrackingId}
                  className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1"
                >
                  {copied ? 'Copied!' : 'Copy'}
                  <Copy className="w-3 h-3" />
                </button>
              </div>
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-gray-800 tracking-wider">
                  {donationData.trackingId}
                </div>
                <p className="text-sm text-gray-500 mt-2">
                  Use this ID to track your donation status
                </p>
              </div>
            </div>

            {/* Donation Details */}
            <div className="space-y-4 mb-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-xs text-gray-500">Amount</p>
                  <p className="font-bold text-lg text-gray-800">
                    ₹{donationData.amount.toLocaleString()}
                  </p>
                </div>
                
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-xs text-gray-500">Status</p>
                  <p className="font-bold text-green-600">
                    {donationData.currentStatus || 'Completed'}
                  </p>
                </div>
              </div>

              {isCampaign && donationData.campaignTitle && (
                <div className="bg-blue-50 p-3 rounded-lg">
                  <p className="text-xs text-gray-500">Campaign</p>
                  <p className="font-medium text-gray-800">{donationData.campaignTitle}</p>
                </div>
              )}

              {!isCampaign && donationData.category && (
                <div className="bg-blue-50 p-3 rounded-lg">
                  <p className="text-xs text-gray-500">Category</p>
                  <p className="font-medium text-gray-800">
                    {donationData.category === 'education' ? '📚 Education' : 
                     donationData.category === 'healthcare' ? '🏥 Healthcare' : 
                     donationData.category === 'stray_dog' ? '🐕 Stray Animals' : 'Other'}
                  </p>
                </div>
              )}

              {donationData.impactDetails?.description && (
                <div className="bg-green-50 p-3 rounded-lg">
                  <p className="text-xs text-gray-500">Impact</p>
                  <p className="text-sm text-gray-700">{donationData.impactDetails.description}</p>
                </div>
              )}
            </div>

            {/* Media Requirements for Campaign Donations */}
            {isCampaign && mediaRequirements.length > 0 && (
              <div className="mb-6">
                <h4 className="font-medium text-gray-700 mb-3">What to Expect Next:</h4>
                <div className="space-y-2">
                  {mediaRequirements.map((req, index) => (
                    <div key={index} className="flex items-center gap-3 p-2 bg-orange-50 rounded-lg">
                      <req.icon className="w-5 h-5 text-orange-500" />
                      <span className="text-sm text-gray-700">
                        We'll upload <span className="font-medium">{req.label}</span> as per your package selection
                      </span>
                    </div>
                  ))}
                  <div className="flex items-center gap-3 p-2 bg-blue-50 rounded-lg">
                    <Calendar className="w-5 h-5 text-blue-500" />
                    <span className="text-sm text-gray-700">
                      You'll receive email updates at every milestone
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              <button
                onClick={shareDonation}
                className="flex items-center justify-center gap-2 py-3 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
              >
                <Share2 className="w-4 h-4" />
                <span className="text-sm font-medium">Share</span>
              </button>
              
              <button
                onClick={downloadReceipt}
                className="flex items-center justify-center gap-2 py-3 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-lg transition-colors"
              >
                <Download className="w-4 h-4" />
                <span className="text-sm font-medium">Receipt</span>
              </button>
            </div>

            {/* Next Steps */}
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <h4 className="font-medium text-gray-700 mb-2">Next Steps</h4>
              <ul className="text-sm text-gray-600 space-y-2">
                <li className="flex items-start gap-2">
                  <div className="w-5 h-5 rounded-full bg-green-100 text-green-600 flex items-center justify-center text-xs mt-0.5">
                    1
                  </div>
                  <span>You'll receive a confirmation email shortly</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-5 h-5 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs mt-0.5">
                    2
                  </div>
                  <span>Track your donation status using the Tracking ID</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-5 h-5 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center text-xs mt-0.5">
                    3
                  </div>
                  <span>We'll send updates as your donation progresses</span>
                </li>
              </ul>
            </div>

            {/* Close Button */}
            <button
              onClick={onClose}
              className="w-full py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg font-bold hover:from-green-600 hover:to-emerald-600 transition-all shadow-md hover:shadow-lg"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default SuccessPopup;