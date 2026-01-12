'use client'
import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { 
  Mail, Calendar, Edit2, TrendingUp, Target, Award, Users,
  FileText, MessageCircle, Clock, CheckCircle, Package, XCircle,
  ExternalLink, Download, Printer, LogOut, Search, Filter,
  Eye, Image as ImageIcon, Upload, Camera, Video, AlertCircle,
  ChevronRight, RefreshCw, Gift, AlertTriangle, ChevronDown,
  ChevronUp, ThumbsUp, Hash, FileSignature, Bell, Shield,
  Heart, Phone, DollarSign, Tag, MapPin, UserCheck,
  CheckSquare, AlertOctagon, Truck, Home, User, ShieldAlert,
  Globe, ArrowRight, Layers, CameraOff, FileDown
} from 'lucide-react';

// Import your API files directly
import { authAPI } from '../../lib/api/api';
import { donationAPI } from '../../lib/api/donationAPI';
import { campaignDonationAPI } from '../../lib/api/campaignDonationAPI';

// ============ UTILITY FUNCTIONS ============
const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
};

// Campaign donation status colors and icons
const getCampaignStatusConfig = (status) => {
  switch(status?.toLowerCase()) {
    case 'donation placed':
      return {
        color: 'bg-blue-100 text-blue-700 border-blue-200',
        icon: <Package className="w-4 h-4 text-blue-600" />,
        step: 1,
        progress: 20
      };
    case 'payment completed':
      return {
        color: 'bg-green-100 text-green-700 border-green-200',
        icon: <CheckCircle className="w-4 h-4 text-green-600" />,
        step: 2,
        progress: 40
      };
    case 'campaign processing':
      return {
        color: 'bg-yellow-100 text-yellow-700 border-yellow-200',
        icon: <RefreshCw className="w-4 h-4 text-yellow-600" />,
        step: 3,
        progress: 60
      };
    case 'media uploaded':
      return {
        color: 'bg-purple-100 text-purple-700 border-purple-200',
        icon: <Camera className="w-4 h-4 text-purple-600" />,
        step: 4,
        progress: 80
      };
    case 'transferred to beneficiary':
      return {
        color: 'bg-indigo-100 text-indigo-700 border-indigo-200',
        icon: <Truck className="w-4 h-4 text-indigo-600" />,
        step: 5,
        progress: 90
      };
    case 'donation completed':
      return {
        color: 'bg-emerald-100 text-emerald-700 border-emerald-200',
        icon: <Award className="w-4 h-4 text-emerald-600" />,
        step: 6,
        progress: 100
      };
    default:
      return {
        color: 'bg-gray-100 text-gray-700 border-gray-200',
        icon: <Clock className="w-4 h-4 text-gray-600" />,
        step: 0,
        progress: 0
      };
  }
};

// Regular donation status colors and icons
const getRegularStatusConfig = (status) => {
  switch(status?.toLowerCase()) {
    case 'pending':
      return {
        color: 'bg-yellow-100 text-yellow-700 border-yellow-200',
        icon: <Clock className="w-4 h-4 text-yellow-600" />,
        step: 1
      };
    case 'paid':
      return {
        color: 'bg-blue-100 text-blue-700 border-blue-200',
        icon: <CheckCircle className="w-4 h-4 text-blue-600" />,
        step: 2
      };
    case 'accepted':
      return {
        color: 'bg-green-100 text-green-700 border-green-200',
        icon: <ThumbsUp className="w-4 h-4 text-green-600" />,
        step: 3
      };
    case 'completed':
      return {
        color: 'bg-emerald-100 text-emerald-700 border-emerald-200',
        icon: <Award className="w-4 h-4 text-emerald-600" />,
        step: 4
      };
    case 'failed':
      return {
        color: 'bg-red-100 text-red-700 border-red-200',
        icon: <XCircle className="w-4 h-4 text-red-600" />,
        step: 0
      };
    case 'cancelled':
      return {
        color: 'bg-gray-100 text-gray-700 border-gray-200',
        icon: <XCircle className="w-4 h-4 text-gray-600" />,
        step: 0
      };
    default:
      return {
        color: 'bg-gray-100 text-gray-700 border-gray-200',
        icon: <Clock className="w-4 h-4 text-gray-600" />,
        step: 0
      };
  }
};

const getCategoryIcon = (category) => {
  switch(category?.toLowerCase()) {
    case 'education':
      return <FileText className="w-4 h-4 text-blue-500" />;
    case 'healthcare':
      return <Heart className="w-4 h-4 text-red-500" />;
    case 'stray_dog':
      return <Shield className="w-4 h-4 text-green-500" />;
    default:
      return <Gift className="w-4 h-4 text-purple-500" />;
  }
};

// ============ PDF RECEIPT GENERATOR ============
const generateReceiptPDF = (donation, type = 'campaign') => {
  const doc = new jsPDF();
  
  // Header
  doc.setFillColor(249, 115, 22); // Orange
  doc.rect(0, 0, 210, 30, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text('ELPURBUDDY FOUNDATION', 105, 15, { align: 'center' });
  doc.setFontSize(10);
  doc.text('Main Gate, Durgapur, West Bengal, 713203, India', 105, 22, { align: 'center' });
  doc.text('helpurbuddy@gmail.com | +91 70472 47316', 105, 27, { align: 'center' });
  
  // Title
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(18);
  doc.text('DONATION RECEIPT', 105, 40, { align: 'center' });
  
  // Receipt details
  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  
  const details = [
    ['Receipt No:', donation.trackingId || donation._id],
    ['Date:', formatDate(donation.createdAt)],
    ['Donation Type:', type === 'campaign' ? 'Campaign Donation' : 'Regular Donation']
  ];
  
  if (type === 'campaign') {
    details.push(['Campaign:', donation.campaignTitle]);
    details.push(['Base Amount:', `₹${donation.baseAmount}`]);
    details.push(['Quantity:', donation.count]);
    details.push(['Packages:', donation.selectedPackages?.length || 0]);
    details.push(['Addons:', donation.selectedAddons?.length || 0]);
    details.push(['Total Amount:', `₹${donation.totalAmount}`]);
  } else {
    details.push(['Category:', donation.category?.replace('_', ' ').toUpperCase()]);
    details.push(['Amount:', `₹${donation.amount}`]);
    if (donation.beneficiary?.name) {
      details.push(['Beneficiary:', donation.beneficiary.name]);
    }
  }
  
  details.push(['Status:', type === 'campaign' ? donation.currentStatus : donation.status]);
  details.push(['Payment Status:', 'Paid']);
  
  let yPos = 55;
  details.forEach(([label, value]) => {
    doc.setFont('helvetica', 'bold');
    doc.text(label, 20, yPos);
    doc.setFont('helvetica', 'normal');
    doc.text(value.toString(), 70, yPos);
    yPos += 8;
  });
  
  // Tax exemption section
  yPos += 10;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('TAX EXEMPTION CERTIFICATE', 105, yPos, { align: 'center' });
  yPos += 10;
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  const taxText = [
    'This is to certify that the donation is eligible for tax exemption under Section 80G of',
    'the Income Tax Act, 1961. 50% of the donated amount can be claimed as deduction.',
    '',
    'Certificate No: 80G-' + (donation.taxCertificateNo || donation.trackingId || donation._id),
    'Registered under Section 12A of the Income Tax Act, 1961',
    '',
    'For any queries regarding tax benefits, contact helpurbuddy@gmail.com'
  ];
  
  taxText.forEach(line => {
    doc.text(line, 105, yPos, { align: 'center' });
    yPos += 6;
  });
  
  // Footer
  yPos += 10;
  doc.setFontSize(9);
  doc.setTextColor(100, 100, 100);
  const footerText = [
    'Thank you for your generous contribution to our cause.',
    'Your donation makes a difference in the lives of those in need.',
    'This is a computer-generated receipt. No signature required.'
  ];
  
  footerText.forEach(line => {
    doc.text(line, 105, yPos, { align: 'center' });
    yPos += 5;
  });
  
  // Save the PDF
  const fileName = `Receipt_${donation.trackingId || donation._id}_${Date.now()}.pdf`;
  doc.save(fileName);
};

// ============ EDIT PROFILE MODAL ============
const EditProfileModal = ({ user, isOpen, onClose, onUpdate }) => {
  const [formData, setFormData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    address: {
      street: user?.address?.street || '',
      city: user?.address?.city || '',
      state: user?.address?.state || '',
      pincode: user?.address?.pincode || '',
    },
    taxDetails: {
      pan: user?.taxDetails?.pan || '',
      address: user?.taxDetails?.address || '',
    }
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Handle nested fields
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      // Prepare data for API
      const updateData = {
        name: formData.name,
        phone: formData.phone,
        ...(formData.address.street && { address: formData.address }),
        ...(formData.taxDetails.pan && { taxDetails: formData.taxDetails })
      };

      const response = await authAPI.updateProfile(updateData);
      
      if (response.success) {
        setSuccess('Profile updated successfully!');
        
        // Update local storage
        if (typeof window !== 'undefined') {
          const currentUser = localStorage.getItem('user');
          if (currentUser) {
            const userData = JSON.parse(currentUser);
            const updatedUser = { ...userData, ...response.user };
            localStorage.setItem('user', JSON.stringify(updatedUser));
          }
        }
        
        // Notify parent component
        if (onUpdate) {
          onUpdate(response.user);
        }
        
        // Close modal after 2 seconds
        setTimeout(() => {
          onClose();
        }, 2000);
      } else {
        setError(response.message || 'Failed to update profile');
      }
    } catch (error) {
      console.error('Update error:', error);
      setError(error.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0  bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl max-w-4xl w-full max-h-[80vh] overflow-y-auto">
        {/* Modal Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold text-gray-800">Edit Profile</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-2xl"
            >
              &times;
            </button>
          </div>
        </div>

        {/* Modal Content */}
        <form onSubmit={handleSubmit} className="p-6">
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg">
              {error}
            </div>
          )}
          
          {success && (
            <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-700 rounded-lg">
              {success}
            </div>
          )}

          <div className="space-y-6">
            {/* Personal Information */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Personal Information</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    required
                    disabled={loading}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    disabled={loading}
                  />
                </div>
              </div>
            </div>

            {/* Address Information */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Address Information</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Street Address
                  </label>
                  <input
                    type="text"
                    name="address.street"
                    value={formData.address.street}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    disabled={loading}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      City
                    </label>
                    <input
                      type="text"
                      name="address.city"
                      value={formData.address.city}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                      disabled={loading}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      State
                    </label>
                    <input
                      type="text"
                      name="address.state"
                      value={formData.address.state}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                      disabled={loading}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Pincode
                    </label>
                    <input
                      type="text"
                      name="address.pincode"
                      value={formData.address.pincode}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                      disabled={loading}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Tax Information (for receipts) */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Tax Information (Optional)</h3>
              <p className="text-sm text-gray-600 mb-4">
                Provide your PAN details for 80G tax exemption certificates
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    PAN Number
                  </label>
                  <input
                    type="text"
                    name="taxDetails.pan"
                    value={formData.taxDetails.pan}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 uppercase"
                    disabled={loading}
                    maxLength="10"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Tax Address
                  </label>
                  <input
                    type="text"
                    name="taxDetails.address"
                    value={formData.taxDetails.address}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    disabled={loading}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Modal Footer */}
          <div className="mt-8 pt-6 border-t border-gray-200 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-lg hover:opacity-90 transition disabled:opacity-50"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Saving...
                </span>
              ) : (
                'Save Changes'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ============ DONATION DETAILS MODAL ============
const DonationDetailsModal = ({ donation, isOpen, onClose }) => {
  if (!isOpen || !donation) return null;
  
  const isCampaign = donation.campaignId;
  const statusConfig = isCampaign 
    ? getCampaignStatusConfig(donation.currentStatus)
    : getRegularStatusConfig(donation.status);
  
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl max-w-3xl w-full max-h-[80vh] overflow-y-auto">
        {/* Modal Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold text-gray-800">Donation Details</h2>
            <p className="text-sm text-gray-500">Tracking ID: {donation.trackingId || 'Generating...'}</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl"
          >
            &times;
          </button>
        </div>
        
        {/* Modal Content */}
        <div className="p-6">
          {/* Donation Info */}
          <div className="mb-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
              <div>
                <h3 className="text-lg font-bold text-gray-800">
                  {isCampaign ? donation.campaignTitle : `Regular Donation - ${donation.category}`}
                </h3>
                <div className="flex items-center gap-2 mt-2">
                  <span className={`inline-flex items-center gap-1 text-xs font-semibold px-3 py-1 rounded-full ${statusConfig.color}`}>
                    {statusConfig.icon}
                    {isCampaign ? donation.currentStatus : donation.status}
                  </span>
                  <span className="text-xs text-gray-500">
                    {formatDate(donation.createdAt)}
                  </span>
                </div>
              </div>
              
              <div className="text-right">
                <div className="text-2xl font-bold text-green-600">
                  {formatCurrency(donation.totalAmount || donation.amount)}
                </div>
                <div className="text-sm text-gray-500">
                  {isCampaign ? 'Campaign Donation' : 'Regular Donation'}
                </div>
              </div>
            </div>
          </div>
          
          {/* Details */}
          <div className="space-y-6">
            {isCampaign && (
              <>
                {/* Packages */}
                {donation.selectedPackages?.length > 0 && (
                  <div>
                    <h4 className="font-semibold text-gray-700 mb-3">Selected Packages</h4>
                    <div className="space-y-2">
                      {donation.selectedPackages.map((pkg, idx) => (
                        <div key={idx} className="flex items-center justify-between text-sm p-3 bg-gray-50 rounded-lg">
                          <span className="text-gray-700">{pkg.packageName}</span>
                          <span className="font-medium">₹{pkg.packagePrice}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                {/* Addons */}
                {donation.selectedAddons?.length > 0 && (
                  <div>
                    <h4 className="font-semibold text-gray-700 mb-3">Selected Addons</h4>
                    <div className="space-y-2">
                      {donation.selectedAddons.map((addon, idx) => (
                        <div key={idx} className="flex items-center justify-between text-sm p-3 bg-gray-50 rounded-lg">
                          <span className="text-gray-700">{addon.name}</span>
                          <span className="font-medium">₹{addon.price}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
            
            {/* Beneficiary Info */}
            {donation.beneficiary && (
              <div>
                <h4 className="font-semibold text-gray-700 mb-3">Beneficiary Information</h4>
                <div className="bg-blue-50 p-4 rounded-lg">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <p className="text-sm text-gray-500">Name</p>
                      <p className="font-medium">{donation.beneficiary.name}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Location</p>
                      <p className="font-medium">{donation.beneficiary.location}</p>
                    </div>
                    {donation.beneficiary.age && (
                      <div>
                        <p className="text-sm text-gray-500">Age</p>
                        <p className="font-medium">{donation.beneficiary.age}</p>
                      </div>
                    )}
                    {donation.beneficiary.contact && (
                      <div>
                        <p className="text-sm text-gray-500">Contact</p>
                        <p className="font-medium">{donation.beneficiary.contact}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
            
            {/* Impact Details */}
            {donation.impactDetails && (
              <div>
                <h4 className="font-semibold text-gray-700 mb-3">Impact Details</h4>
                <div className="bg-green-50 p-4 rounded-lg">
                  <p className="text-gray-700">{donation.impactDetails.description}</p>
                  {donation.impactDetails.livesImpacted && (
                    <p className="text-sm text-green-600 mt-2">
                      Lives Impacted: <span className="font-bold">{donation.impactDetails.livesImpacted}</span>
                    </p>
                  )}
                </div>
              </div>
            )}
            
            {/* Contact Information */}
            <div>
              <h4 className="font-semibold text-gray-700 mb-3">Contact Support</h4>
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-gray-400 mt-0.5" />
                    <div>
                      <p className="font-medium text-gray-700">Address</p>
                      <p className="text-sm text-gray-600">Main Gate, Durgapur, West Bengal, 713203, India</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Phone className="w-5 h-5 text-gray-400 mt-0.5" />
                    <div>
                      <p className="font-medium text-gray-700">Phone</p>
                      <p className="text-sm text-gray-600">+91 70472 47316</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Mail className="w-5 h-5 text-gray-400 mt-0.5" />
                    <div>
                      <p className="font-medium text-gray-700">Email</p>
                      <p className="text-sm text-gray-600">helpurbuddy@gmail.com</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Modal Footer */}
        <div className="sticky bottom-0 bg-white border-t border-gray-200 p-6 flex flex-wrap gap-3">
          <button
            onClick={() => {
              generateReceiptPDF(donation, isCampaign ? 'campaign' : 'regular');
            }}
            className="flex items-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition"
          >
            <Download className="w-4 h-4" />
            Download Receipt
          </button>
          
          <a
            href={`https://wa.me/917047247316?text=Hello! I have a query about my donation (Tracking ID: ${donation.trackingId})`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-4 py-2 border border-green-500 text-green-600 rounded-lg hover:bg-green-50 transition"
          >
            <MessageCircle className="w-4 h-4" />
            WhatsApp Support
          </a>
          
          <Link
            href="/report-bugs"
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
          >
            <AlertCircle className="w-4 h-4" />
            Report Issue
          </Link>
          
          <button
            onClick={onClose}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition ml-auto"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

// ============ SUB-COMPONENTS ============

// 1. UserProfileHeader Component
const UserProfileHeader = ({ user, loading, onEditClick }) => {
  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-6 mb-6 animate-pulse">
        <div className="flex items-start gap-4">
          <div className="w-16 h-16 bg-gray-200 rounded-full"></div>
          <div className="flex-1 space-y-3">
            <div className="h-6 bg-gray-200 rounded w-1/4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            <div className="h-4 bg-gray-200 rounded w-1/3"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
      <div className="flex flex-col lg:flex-row lg:items-start gap-6">
        {/* Avatar and Basic Info */}
        <div className="flex items-start gap-4">
          <div className="w-20 h-20 bg-gradient-to-r from-orange-500 to-red-500 rounded-full flex items-center justify-center">
            <span className="text-white text-3xl font-bold">
              {(user?.name || 'U').charAt(0).toUpperCase()}
            </span>
          </div>
          
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-2xl font-bold text-gray-800">
                {user?.name || 'User'}
              </h1>
              <button
                onClick={onEditClick}
                className="flex items-center gap-1 text-sm text-orange-600 hover:text-orange-700"
              >
                <Edit2 className="w-4 h-4" />
                Edit Profile
              </button>
            </div>
            
            <div className="flex flex-col gap-2 text-gray-600">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4" />
                <span className="text-sm">{user?.email || 'Not provided'}</span>
                <span className="text-xs px-2 py-0.5 bg-green-100 text-green-700 rounded-full">
                  Verified
                </span>
              </div>
              
              {user?.phone && (
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4" />
                  <span className="text-sm">{user.phone}</span>
                </div>
              )}
              
              <div className="flex items-center gap-2">
                <UserCheck className="w-4 h-4" />
                <span className="text-sm capitalize">{user?.role || 'donor'}</span>
              </div>
            </div>
          </div>
        </div>

       
      </div>

      {/* Additional Information */}
      <div className="mt-6 pt-6 border-t border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Account Information */}
          <div>
            <h4 className="font-semibold text-gray-700 mb-3">Account Information</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Member Since</span>
                <span className="font-medium">{formatDate(user?.createdAt)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Account Status</span>
                <span className="font-medium text-green-600">Active</span>
              </div>
              <div className="flex justify-between">
                
              </div>
            </div>
          </div>

          {/* Address Information */}
          {(user?.address?.city || user?.taxDetails?.pan) && (
            <div>
              <h4 className="font-semibold text-gray-700 mb-3">Additional Information</h4>
              <div className="space-y-2 text-sm">
                {user?.address?.city && (
                  <div className="flex justify-between">
                    <span className="text-gray-500">Location</span>
                    <span className="font-medium">
                      {user.address.city}, {user.address.state}
                    </span>
                  </div>
                )}
                {user?.taxDetails?.pan && (
                  <div className="flex justify-between">
                    <span className="text-gray-500">PAN Number</span>
                    <span className="font-medium">{user.taxDetails.pan}</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mt-6 pt-6 border-t border-gray-200">
        <div className="flex flex-wrap gap-3">
          <button
            onClick={onEditClick}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-lg hover:opacity-90 transition"
          >
            <Edit2 className="w-4 h-4" />
            Edit Profile
          </button>
          
        
          
         
        </div>
      </div>
    </div>
  );
};

// 2. DonationStats Component
const DonationStats = ({ stats, loading }) => {
  if (loading) {
    return (
      <div className="mb-6">
        <h2 className="text-lg font-bold text-gray-800 mb-4">Your Impact</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1,2,3,4].map(i => (
            <div key={i} className="bg-white rounded-xl shadow-sm p-5">
              <div className="animate-pulse">
                <div className="h-8 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const statCards = [
    {
      title: 'Total Donations',
      value: stats?.totalDonations || 0,
      icon: <Award className="w-5 h-5" />,
      color: 'bg-green-50 text-green-700',
      iconColor: 'text-green-600',
      description: 'All donations combined'
    },
    {
      title: 'Total Donated',
      value: `₹${(stats?.totalAmount || 0).toLocaleString()}`,
      icon: <TrendingUp className="w-5 h-5" />,
      color: 'bg-blue-50 text-blue-700',
      iconColor: 'text-blue-600',
      description: 'Total amount contributed'
    },
    {
      title: 'Campaign Donations',
      value: stats?.campaignDonations || 0,
      icon: <Target className="w-5 h-5" />,
      color: 'bg-purple-50 text-purple-700',
      iconColor: 'text-purple-600',
      description: 'Campaign-based donations'
    },
    {
      title: 'Regular Donations',
      value: stats?.regularDonations || 0,
      icon: <Heart className="w-5 h-5" />,
      color: 'bg-orange-50 text-orange-700',
      iconColor: 'text-orange-600',
      description: 'Direct donations'
    }
  ];

  return (
    <div className="mb-6">
      <h2 className="text-lg font-bold text-gray-800 mb-4">Your Impact</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, index) => (
          <div 
            key={index} 
            className="bg-white rounded-xl shadow-sm p-5 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between mb-3">
              <div className={`p-2 rounded-lg ${stat.color}`}>
                <div className={stat.iconColor}>
                  {stat.icon}
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold">{stat.value}</div>
                <div className="text-xs text-gray-500">{stat.title}</div>
              </div>
            </div>
            <div className="text-xs text-gray-600">
              {stat.description}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// 3. DonationTabs Component
const DonationTabs = ({ activeTab, onTabChange, stats }) => {
  const tabs = [
    {
      id: 'recent',
      label: 'Recent Donations',
      icon: <Clock className="w-4 h-4" />,
      count: stats?.totalDonations || 0
    },
    {
      id: 'tracking',
      label: 'Donation Tracking',
      icon: <Package className="w-4 h-4" />,
      count: stats?.trackingCount || 0
    },
    {
      id: 'campaigns',
      label: 'Campaign Donations',
      icon: <Target className="w-4 h-4" />,
      count: stats?.campaignDonations || 0
    },
    {
      id: 'regular',
      label: 'Regular Donations',
      icon: <Heart className="w-4 h-4" />,
      count: stats?.regularDonations || 0
    },
    {
      id: 'receipts',
      label: 'Receipts',
      icon: <FileText className="w-4 h-4" />,
      count: stats?.receiptsCount || 0
    }
  ];

  return (
    <div className="mb-6">
      <div className="flex flex-wrap gap-2 border-b border-gray-200 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`flex items-center gap-2 px-3 sm:px-4 py-2 sm:py-3 rounded-t-lg text-sm font-medium transition-colors whitespace-nowrap ${
              activeTab === tab.id
                ? 'bg-white border-t border-x border-gray-200 text-orange-600'
                : 'text-gray-600 hover:text-orange-600 hover:bg-gray-50'
            }`}
          >
            {tab.icon}
            <span className="hidden sm:inline">{tab.label}</span>
            <span className="sm:hidden">{tab.label.split(' ')[0]}</span>
            {tab.count > 0 && (
              <span className={`text-xs px-2 py-0.5 rounded-full ${
                activeTab === tab.id 
                  ? 'bg-orange-100 text-orange-700' 
                  : 'bg-gray-100 text-gray-700'
              }`}>
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
};

// 4. CampaignDonationTrackingCard Component
const CampaignDonationTrackingCard = ({ donation }) => {
  const [expanded, setExpanded] = useState(false);
  const [showMedia, setShowMedia] = useState(false);
  
  const statusConfig = getCampaignStatusConfig(donation.currentStatus);
  const trackingHistory = donation.trackingHistory || [];
  
  // Sort tracking history by step
  const sortedHistory = [...trackingHistory].sort((a, b) => a.step - b.step);
  
  // Define all possible steps in order
  const allSteps = [
    { step: 1, status: 'Donation Placed', description: 'Donation order created' },
    { step: 2, status: 'Payment Completed', description: 'Payment verified and completed' },
    { step: 3, status: 'Campaign Processing', description: 'Processing your donation' },
    { step: 4, status: 'Media Uploaded', description: 'Images/videos uploaded' },
    { step: 5, status: 'Transferred to Beneficiary', description: 'Transferred to beneficiary' },
    { step: 6, status: 'Donation Completed', description: 'Donation completed successfully' }
  ];

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden mb-6">
      {/* Header */}
      <div className="p-4 sm:p-6 border-b border-gray-200">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className={`inline-flex items-center gap-1 text-xs font-semibold px-3 py-1 rounded-full ${statusConfig.color}`}>
                {statusConfig.icon}
                {donation.currentStatus}
              </span>
              {donation.paymentStatus === 'paid' ? (
                <span className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1 rounded-full bg-green-100 text-green-700">
                  <CheckCircle className="w-3 h-3" />
                  Paid
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1 rounded-full bg-yellow-100 text-yellow-700">
                  <Clock className="w-3 h-3" />
                  Pending
                </span>
              )}
            </div>
            <h3 className="text-lg font-bold text-gray-800">{donation.campaignTitle}</h3>
            <p className="text-sm text-gray-600 mt-1">Tracking ID: {donation.trackingId || 'Generating...'}</p>
          </div>
          
          <div className="text-right">
            <div className="text-2xl font-bold text-green-600">
              {formatCurrency(donation.totalAmount)}
            </div>
            <p className="text-sm text-gray-500">Donated on {formatDate(donation.createdAt)}</p>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="px-4 sm:px-6 py-4 bg-gray-50 border-b border-gray-200">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">Progress</span>
          <span className="text-sm font-bold text-orange-600">{statusConfig.progress}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-gradient-to-r from-orange-500 to-red-500 h-2 rounded-full transition-all duration-500"
            style={{ width: `${statusConfig.progress}%` }}
          ></div>
        </div>
      </div>

      {/* Packages and Addons */}
      <div className="p-4 sm:p-6 border-b border-gray-200">
        <h4 className="font-semibold text-gray-700 mb-3">Packages & Addons</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {donation.selectedPackages?.length > 0 && (
            <div>
              <h5 className="text-sm font-medium text-gray-600 mb-2">Packages</h5>
              <div className="space-y-2">
                {donation.selectedPackages.map((pkg, idx) => (
                  <div key={idx} className="flex items-center justify-between text-sm">
                    <span className="text-gray-700 truncate">{pkg.packageName}</span>
                    <span className="font-medium whitespace-nowrap">₹{pkg.packagePrice}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {donation.selectedAddons?.length > 0 && (
            <div>
              <h5 className="text-sm font-medium text-gray-600 mb-2">Addons</h5>
              <div className="space-y-2">
                {donation.selectedAddons.map((addon, idx) => (
                  <div key={idx} className="flex items-center justify-between text-sm">
                    <span className="text-gray-700 truncate">{addon.name}</span>
                    <span className="font-medium whitespace-nowrap">₹{addon.price}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
        
        {/* Summary */}
        <div className="mt-4 pt-4 border-t border-gray-200">
          <div className="flex items-center justify-between">
            <span className="font-medium text-gray-700">Base Amount ({donation.count} × ₹{donation.baseAmount})</span>
            <span className="font-medium">₹{donation.baseAmount * donation.count}</span>
          </div>
          {donation.packageTotal > 0 && (
            <div className="flex items-center justify-between mt-2">
              <span className="text-gray-600">Packages Total</span>
              <span className="font-medium">₹{donation.packageTotal}</span>
            </div>
          )}
          {donation.addonTotal > 0 && (
            <div className="flex items-center justify-between mt-2">
              <span className="text-gray-600">Addons Total</span>
              <span className="font-medium">₹{donation.addonTotal}</span>
            </div>
          )}
          <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-200">
            <span className="font-bold text-gray-800">Total Amount</span>
            <span className="text-xl font-bold text-green-600">₹{donation.totalAmount}</span>
          </div>
        </div>
      </div>

      {/* Tracking Timeline */}
      <div className="p-4 sm:p-6 border-b border-gray-200">
        <button
          onClick={() => setExpanded(!expanded)}
          className="flex items-center justify-between w-full mb-4"
        >
          <h4 className="font-semibold text-gray-700">Tracking Timeline</h4>
          {expanded ? (
            <ChevronUp className="w-5 h-5 text-gray-500" />
          ) : (
            <ChevronDown className="w-5 h-5 text-gray-500" />
          )}
        </button>
        
        {expanded && (
          <div className="relative pl-8 space-y-6">
            {/* Vertical Line */}
            <div className="absolute left-3 top-0 bottom-0 w-0.5 bg-gray-200" />
            
            {allSteps.map((step, index) => {
              const historyItem = sortedHistory.find(h => h.status === step.status);
              const isCompleted = statusConfig.step >= step.step;
              const isCurrent = statusConfig.step === step.step;
              
              return (
                <div key={step.step} className="relative flex items-start gap-4">
                  {/* Step Circle */}
                  <div className={`absolute -left-7 w-6 h-6 rounded-full border-4 border-white flex items-center justify-center z-10 ${
                    isCompleted ? 'bg-green-500' : 'bg-gray-300'
                  }`}>
                    {isCompleted ? (
                      <CheckCircle className="w-3 h-3 text-white" />
                    ) : (
                      <span className="text-xs text-white font-bold">{step.step}</span>
                    )}
                  </div>
                  
                  {/* Step Content */}
                  <div className={`flex-1 p-4 rounded-lg ${isCurrent ? 'bg-blue-50 border border-blue-100' : 'bg-gray-50'}`}>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <h5 className={`font-semibold ${isCompleted ? 'text-gray-800' : 'text-gray-600'}`}>
                          {step.status}
                        </h5>
                        {historyItem ? (
                          <p className="text-sm text-gray-600 mt-1">{historyItem.description}</p>
                        ) : (
                          <p className="text-sm text-gray-500 mt-1">{step.description}</p>
                        )}
                      </div>
                      {isCurrent && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full bg-blue-100 text-blue-700 self-start sm:self-auto">
                          <RefreshCw className="w-3 h-3 animate-spin" />
                          Current
                        </span>
                      )}
                    </div>
                    
                    {historyItem && (
                      <div className="mt-2 flex flex-col sm:flex-row sm:items-center justify-between text-xs text-gray-500 gap-1">
                        <span>Updated by: {historyItem.updatedBy || 'System'}</span>
                        <span>{formatDate(historyItem.date)}</span>
                      </div>
                    )}
                    
                    {/* Media Uploads for Media Uploaded step */}
                    {step.status === 'Media Uploaded' && donation.uploadedMedia?.length > 0 && (
                      <div className="mt-3">
                        <button
                          onClick={() => setShowMedia(!showMedia)}
                          className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700"
                        >
                          <Camera className="w-4 h-4" />
                          {showMedia ? 'Hide Media' : 'Show Media'} ({donation.uploadedMedia.length})
                        </button>
                        
                        {showMedia && (
                          <div className="mt-3 grid grid-cols-2 md:grid-cols-4 gap-3">
                            {donation.uploadedMedia.map((media, idx) => (
                              <div key={idx} className="border border-gray-200 rounded-lg overflow-hidden">
                                <div className="relative aspect-square bg-gray-100">
                                  {media.type === 'image' ? (
                                    <div className="absolute inset-0 flex items-center justify-center">
                                      <ImageIcon className="w-8 h-8 text-gray-400" />
                                    </div>
                                  ) : media.type === 'video' ? (
                                    <div className="absolute inset-0 flex items-center justify-center">
                                      <Video className="w-8 h-8 text-gray-400" />
                                    </div>
                                  ) : (
                                    <div className="absolute inset-0 flex items-center justify-center">
                                      <FileText className="w-8 h-8 text-gray-400" />
                                    </div>
                                  )}
                                </div>
                                <div className="p-2">
                                  <p className="text-xs font-medium truncate">{media.caption || media.type}</p>
                                  <a
                                    href={media.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 mt-1"
                                  >
                                    <Download className="w-3 h-3" />
                                    Download
                                  </a>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                    
                    {/* Beneficiary info for Transferred step */}
                    {step.status === 'Transferred to Beneficiary' && donation.beneficiary && (
                      <div className="mt-3 p-3 bg-white rounded border border-gray-200">
                        <h6 className="font-medium text-gray-700 mb-2">Beneficiary Details</h6>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                          <div>
                            <span className="text-gray-500">Name:</span>
                            <p className="font-medium">{donation.beneficiary.name}</p>
                          </div>
                          <div>
                            <span className="text-gray-500">Location:</span>
                            <p className="font-medium">{donation.beneficiary.location}</p>
                          </div>
                          {donation.beneficiary.contact && (
                            <div>
                              <span className="text-gray-500">Contact:</span>
                              <p className="font-medium">{donation.beneficiary.contact}</p>
                            </div>
                          )}
                          {donation.beneficiary.details && (
                            <div className="col-span-1 sm:col-span-2">
                              <span className="text-gray-500">Details:</span>
                              <p className="font-medium">{donation.beneficiary.details}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="p-4 sm:p-6">
        <div className="flex flex-wrap gap-3">
          <button 
            onClick={() => generateReceiptPDF(donation, 'campaign')}
            className="flex items-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition"
          >
            <Download className="w-4 h-4" />
            Download Receipt
          </button>
          
          {donation.uploadedMedia?.length > 0 && (
            <button 
              onClick={() => setShowMedia(!showMedia)}
              className="flex items-center gap-2 px-4 py-2 border border-blue-500 text-blue-600 rounded-lg hover:bg-blue-50 transition"
            >
              <Camera className="w-4 h-4" />
              View Media ({donation.uploadedMedia.length})
            </button>
          )}
          
          <a
            href={`https://wa.me/917047247316?text=Hello! I have a query about my donation (Tracking ID: ${donation.trackingId})`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-4 py-2 border border-green-500 text-green-600 rounded-lg hover:bg-green-50 transition"
          >
            <MessageCircle className="w-4 h-4" />
            WhatsApp Support
          </a>
          
          <Link
            href="/report-bugs"
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
          >
            <AlertCircle className="w-4 h-4" />
            Report Issue
          </Link>
        </div>
        
        {/* Contact Information */}
        <div className="mt-4 p-4 bg-gray-50 rounded-lg">
          <h5 className="font-medium text-gray-700 mb-2">Contact Information</h5>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium">Address</p>
                <p className="text-gray-600">Main Gate, Durgapur, West Bengal, 713203, India</p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <Phone className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium">Phone</p>
                <p className="text-gray-600">+91 70472 47316</p>
              </div>
            </div>
            <div className="flex items-start gap-2 sm:col-span-2">
              <Mail className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium">Email</p>
                <p className="text-gray-600">helpurbuddy@gmail.com</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// 5. RegularDonationTrackingCard Component
const RegularDonationTrackingCard = ({ donation }) => {
  const statusConfig = getRegularStatusConfig(donation.status);
  
  // Define regular donation steps
  const regularSteps = [
    { step: 1, status: 'pending', label: 'Payment Pending', description: 'Waiting for payment confirmation' },
    { step: 2, status: 'paid', label: 'Payment Confirmed', description: 'Payment successfully received' },
    { step: 3, status: 'accepted', label: 'Donation Accepted', description: 'Donation accepted for processing' },
    { step: 4, status: 'completed', label: 'Completed', description: 'Donation delivered successfully' }
  ];

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden mb-6">
      {/* Header */}
      <div className="p-4 sm:p-6 border-b border-gray-200">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className={`inline-flex items-center gap-1 text-xs font-semibold px-3 py-1 rounded-full ${statusConfig.color}`}>
                {statusConfig.icon}
                {donation.status.charAt(0).toUpperCase() + donation.status.slice(1)}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1 rounded-full bg-blue-100 text-blue-700">
                {getCategoryIcon(donation.category)}
                {donation.category.replace('_', ' ').toUpperCase()}
              </span>
            </div>
            <h3 className="text-lg font-bold text-gray-800">Regular Donation</h3>
            <p className="text-sm text-gray-600 mt-1">Tracking ID: {donation.trackingId}</p>
          </div>
          
          <div className="text-right">
            <div className="text-2xl font-bold text-green-600">
              {formatCurrency(donation.amount)}
            </div>
            <p className="text-sm text-gray-500">Donated on {formatDate(donation.createdAt)}</p>
          </div>
        </div>
      </div>

      {/* Impact Details */}
      {donation.impactDetails && (
        <div className="p-4 sm:p-6 border-b border-gray-200 bg-blue-50">
          <div className="flex items-start gap-3">
            <Target className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
            <div>
              <h4 className="font-semibold text-blue-800 mb-1">Your Impact</h4>
              <p className="text-blue-700">{donation.impactDetails.description}</p>
              {donation.impactDetails.livesImpacted && (
                <p className="text-sm text-blue-600 mt-1">
                  Lives Impacted: <span className="font-bold">{donation.impactDetails.livesImpacted}</span>
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Beneficiary Info */}
      {donation.beneficiary && (
        <div className="p-4 sm:p-6 border-b border-gray-200">
          <h4 className="font-semibold text-gray-700 mb-3">Beneficiary Information</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-500">Name</p>
              <p className="font-medium">{donation.beneficiary.name}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Location</p>
              <p className="font-medium">{donation.beneficiary.location}</p>
            </div>
            {donation.beneficiary.age && (
              <div>
                <p className="text-sm text-gray-500">Age</p>
                <p className="font-medium">{donation.beneficiary.age}</p>
              </div>
            )}
            {donation.beneficiary.assignedDate && (
              <div>
                <p className="text-sm text-gray-500">Assigned Date</p>
                <p className="font-medium">{formatDate(donation.beneficiary.assignedDate)}</p>
              </div>
            )}
            {donation.beneficiary.details && (
              <div className="col-span-1 md:col-span-2">
                <p className="text-sm text-gray-500">Details</p>
                <p className="font-medium">{donation.beneficiary.details}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Images */}
      {donation.images && donation.images.length > 0 && (
        <div className="p-4 sm:p-6 border-b border-gray-200">
          <h4 className="font-semibold text-gray-700 mb-3">Delivery Images</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {donation.images.map((image, idx) => (
              <div key={idx} className="border border-gray-200 rounded-lg overflow-hidden">
                <div className="relative aspect-square bg-gray-100">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <ImageIcon className="w-8 h-8 text-gray-400" />
                  </div>
                </div>
                <div className="p-2">
                  <p className="text-xs font-medium truncate">{image.caption || 'Delivery Image'}</p>
                  <a
                    href={image.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 mt-1"
                  >
                    <Download className="w-3 h-3" />
                    Download
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Status Timeline */}
      <div className="p-4 sm:p-6">
        <h4 className="font-semibold text-gray-700 mb-4">Donation Progress</h4>
        <div className="relative pl-8 space-y-4">
          {/* Vertical Line */}
          <div className="absolute left-3 top-0 bottom-0 w-0.5 bg-gray-200" />
          
          {regularSteps.map((step, index) => {
            const isCompleted = statusConfig.step >= step.step;
            const isCurrent = statusConfig.step === step.step;
            
            return (
              <div key={step.step} className="relative flex items-start gap-4">
                {/* Step Circle */}
                <div className={`absolute -left-7 w-6 h-6 rounded-full border-4 border-white flex items-center justify-center z-10 ${
                  isCompleted ? 'bg-green-500' : 'bg-gray-300'
                }`}>
                  {isCompleted ? (
                    <CheckCircle className="w-3 h-3 text-white" />
                  ) : (
                    <span className="text-xs text-white font-bold">{step.step}</span>
                  )}
                </div>
                
                {/* Step Content */}
                <div className={`flex-1 p-3 rounded-lg ${isCurrent ? 'bg-blue-50 border border-blue-100' : 'bg-gray-50'}`}>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h5 className={`font-semibold ${isCompleted ? 'text-gray-800' : 'text-gray-600'}`}>
                        {step.label}
                      </h5>
                      <p className="text-sm text-gray-500 mt-1">{step.description}</p>
                    </div>
                    {isCurrent && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full bg-blue-100 text-blue-700 self-start sm:self-auto">
                        <RefreshCw className="w-3 h-3 animate-spin" />
                        Current
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="p-4 sm:p-6 border-t border-gray-200">
        <div className="flex flex-wrap gap-3">
          <button 
            onClick={() => generateReceiptPDF(donation, 'regular')}
            className="flex items-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition"
          >
            <Download className="w-4 h-4" />
            Download Receipt
          </button>
          
          {donation.images?.length > 0 && (
            <a
              href={donation.images[0]?.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-4 py-2 border border-blue-500 text-blue-600 rounded-lg hover:bg-blue-50 transition"
            >
              <ImageIcon className="w-4 h-4" />
              View Images
            </a>
          )}
          
          <a
            href={`https://wa.me/917047247316?text=Hello! I have a query about my regular donation (Tracking ID: ${donation.trackingId})`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-4 py-2 border border-green-500 text-green-600 rounded-lg hover:bg-green-50 transition"
          >
            <MessageCircle className="w-4 h-4" />
            WhatsApp Support
          </a>
          
          <Link
            href="/report-bugs"
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
          >
            <AlertCircle className="w-4 h-4" />
            Report Issue
          </Link>
        </div>
        
        {/* Contact Information */}
        <div className="mt-4 p-4 bg-gray-50 rounded-lg">
          <h5 className="font-medium text-gray-700 mb-2">Contact Information</h5>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium">Address</p>
                <p className="text-gray-600">Main Gate, Durgapur, West Bengal, 713203, India</p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <Phone className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium">Phone</p>
                <p className="text-gray-600">+91 70472 47316</p>
              </div>
            </div>
            <div className="flex items-start gap-2 sm:col-span-2">
              <Mail className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium">Email</p>
                <p className="text-gray-600">helpurbuddy@gmail.com</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// 6. RecentDonations Component
const RecentDonations = ({ donations, loading }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [selectedDonation, setSelectedDonation] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
        <div className="animate-pulse space-y-4">
          {[1,2,3].map(i => (
            <div key={i} className="h-24 bg-gray-200 rounded-lg"></div>
          ))}
        </div>
      </div>
    );
  }

  const filteredDonations = donations
    .filter(donation => {
      const matchesSearch = 
        donation.trackingId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        donation.campaignTitle?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        donation.category?.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesType = 
        filterType === 'all' ||
        (filterType === 'campaign' && donation.campaignId) ||
        (filterType === 'regular' && !donation.campaignId);
      
      return matchesSearch && matchesType;
    })
    .slice(0, 5); // Show only recent 5

  if (filteredDonations.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
        <div className="text-center py-10">
          <div className="text-gray-400 text-6xl mb-4">📋</div>
          <h3 className="text-lg font-bold text-gray-700 mb-2">No recent donations found</h3>
          <p className="text-gray-500 mb-6">Make your first donation to see them here</p>
          <Link 
            href="/causes"
            className="inline-block bg-gradient-to-r from-orange-500 to-red-500 text-white px-6 py-3 rounded-lg font-medium hover:shadow-lg transition-shadow"
          >
            Donate Now
          </Link>
        </div>
      </div>
    );
  }

  const openModal = (donation) => {
    setSelectedDonation(donation);
    setModalOpen(true);
  };

  return (
    <>
      <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
          <h2 className="text-lg font-bold text-gray-800">Recent Donations</h2>
          
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search donations..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg w-full sm:w-64 text-sm"
              />
            </div>
            
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="border border-gray-300 rounded-lg px-4 py-2 text-sm"
            >
              <option value="all">All Types</option>
              <option value="campaign">Campaign</option>
              <option value="regular">Regular</option>
            </select>
          </div>
        </div>

        <div className="space-y-4">
          {filteredDonations.map((donation) => {
            const isCampaign = donation.campaignId;
            const statusConfig = isCampaign 
              ? getCampaignStatusConfig(donation.currentStatus)
              : getRegularStatusConfig(donation.status);
            
            return (
              <div key={donation._id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <div className={`p-2 rounded-lg ${statusConfig.color.replace('border-', 'bg-').replace('text-', '').split(' ')[0]}`}>
                      {statusConfig.icon}
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-800">
                        {isCampaign ? donation.campaignTitle : `Regular Donation - ${donation.category}`}
                      </h4>
                      <div className="flex flex-col sm:flex-row sm:items-center gap-3 mt-1">
                        <span className={`text-xs font-medium px-2 py-1 rounded ${statusConfig.color}`}>
                          {isCampaign ? donation.currentStatus : donation.status}
                        </span>
                        <span className="text-xs text-gray-500">
                          ID: {donation.trackingId || 'Generating...'}
                        </span>
                        <span className="text-xs text-gray-500">
                          {formatDate(donation.createdAt)}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <div className="text-xl font-bold text-green-600">
                      {formatCurrency(donation.totalAmount || donation.amount)}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      {isCampaign ? 'Campaign' : 'Regular'}
                    </div>
                  </div>
                </div>
                
                <div className="flex flex-col sm:flex-row sm:items-center justify-between mt-4 gap-3">
                  <div className="flex items-center gap-2">
                    {isCampaign && donation.selectedPackages?.length > 0 && (
                      <span className="text-sm text-gray-600">
                        Packages: {donation.selectedPackages.length}
                      </span>
                    )}
                    {!isCampaign && donation.impactDetails?.description && (
                      <span className="text-sm text-gray-600 truncate">
                        {donation.impactDetails.description}
                      </span>
                    )}
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => openModal(donation)}
                      className="flex items-center gap-1 text-sm text-orange-600 hover:text-orange-700"
                    >
                      <Eye className="w-4 h-4" />
                      View Details
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Modal */}
      <DonationDetailsModal
        donation={selectedDonation}
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
      />
    </>
  );
};

// 7. DonationTracking Component (Main tracking view)
const DonationTracking = ({ donations, loading }) => {
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterType, setFilterType] = useState('all');

  if (loading) {
    return (
      <div className="space-y-6">
        {[1,2,3].map(i => (
          <div key={i} className="bg-white rounded-xl shadow-lg border border-gray-200 p-6 animate-pulse">
            <div className="h-6 bg-gray-200 rounded w-1/4 mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
            <div className="h-4 bg-gray-200 rounded w-2/3"></div>
          </div>
        ))}
      </div>
    );
  }

  // Filter donations
  const filteredDonations = donations.filter(donation => {
    const isCampaign = donation.campaignId;
    
    // Type filter
    const matchesType = 
      filterType === 'all' ||
      (filterType === 'campaign' && isCampaign) ||
      (filterType === 'regular' && !isCampaign);
    
    // Status filter
    const matchesStatus = 
      filterStatus === 'all' ||
      (isCampaign && donation.currentStatus?.toLowerCase() === filterStatus.toLowerCase()) ||
      (!isCampaign && donation.status?.toLowerCase() === filterStatus.toLowerCase());
    
    return matchesType && matchesStatus;
  });

  // Sort by date (newest first)
  const sortedDonations = [...filteredDonations].sort((a, b) => 
    new Date(b.createdAt) - new Date(a.createdAt)
  );

  if (sortedDonations.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="text-center py-10">
          <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-gray-700 mb-2">No donations found</h3>
          <p className="text-gray-500 mb-6">Try changing your filters or make a donation</p>
          <Link 
            href="/causes"
            className="inline-block bg-gradient-to-r from-orange-500 to-red-500 text-white px-6 py-3 rounded-lg font-medium hover:shadow-lg transition-shadow"
          >
            Browse Campaigns
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <h2 className="text-lg font-bold text-gray-800">Donation Tracking</h2>
          
          <div className="flex flex-col sm:flex-row gap-3">
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="border border-gray-300 rounded-lg px-4 py-2 text-sm"
            >
              <option value="all">All Types</option>
              <option value="campaign">Campaign</option>
              <option value="regular">Regular</option>
            </select>
            
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="border border-gray-300 rounded-lg px-4 py-2 text-sm"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
              <option value="pending">Pending</option>
            </select>
          </div>
        </div>
      </div>

      {/* Donation Cards */}
      <div className="space-y-6">
        {sortedDonations.map((donation) => (
          donation.campaignId ? (
            <CampaignDonationTrackingCard key={donation._id} donation={donation} />
          ) : (
            <RegularDonationTrackingCard key={donation._id} donation={donation} />
          )
        ))}
      </div>
    </div>
  );
};

// 8. CampaignDonationsList Component
const CampaignDonationsList = ({ donations, loading }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedDonation, setSelectedDonation] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="space-y-4">
            {[1,2,3].map(i => (
              <div key={i} className="h-20 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const campaignDonations = donations.filter(d => d.campaignId);
  
  const filteredDonations = campaignDonations.filter(donation => {
    const matchesSearch = 
      donation.trackingId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      donation.campaignTitle?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = 
      statusFilter === 'all' || 
      donation.currentStatus?.toLowerCase() === statusFilter.toLowerCase();
    
    return matchesSearch && matchesStatus;
  });

  const openModal = (donation) => {
    setSelectedDonation(donation);
    setModalOpen(true);
  };

  return (
    <>
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
          <h2 className="text-lg font-bold text-gray-800">Campaign Donations</h2>
          
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search campaign donations..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg w-full sm:w-64 text-sm"
              />
            </div>
            
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border border-gray-300 rounded-lg px-4 py-2 text-sm"
            >
              <option value="all">All Status</option>
              <option value="donation placed">Donation Placed</option>
              <option value="payment completed">Payment Completed</option>
              <option value="campaign processing">Campaign Processing</option>
              <option value="media uploaded">Media Uploaded</option>
              <option value="transferred to beneficiary">Transferred to Beneficiary</option>
              <option value="donation completed">Donation Completed</option>
            </select>
          </div>
        </div>

        {filteredDonations.length === 0 ? (
          <div className="text-center py-10">
            <Target className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-gray-700 mb-2">No campaign donations found</h3>
            <p className="text-gray-500">You haven't made any campaign donations yet</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredDonations.map((donation) => {
              const statusConfig = getCampaignStatusConfig(donation.currentStatus);
              
              return (
                <div key={donation._id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <div className={`p-2 rounded-lg ${statusConfig.color.replace('border-', 'bg-').replace('text-', '').split(' ')[0]}`}>
                        {statusConfig.icon}
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-800">{donation.campaignTitle}</h4>
                        <div className="flex flex-col sm:flex-row sm:items-center gap-3 mt-1">
                          <span className={`text-xs font-medium px-2 py-1 rounded ${statusConfig.color}`}>
                            {donation.currentStatus}
                          </span>
                          <span className="text-xs text-gray-500">
                            ID: {donation.trackingId || 'Generating...'}
                          </span>
                          <span className="text-xs text-gray-500">
                            {formatDate(donation.createdAt)}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 mt-2">
                          <span className="text-sm text-gray-600">
                            Packages: {donation.selectedPackages?.length || 0}
                          </span>
                          <span className="text-sm text-gray-600">
                            Addons: {donation.selectedAddons?.length || 0}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <div className="text-xl font-bold text-green-600">
                        {formatCurrency(donation.totalAmount)}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        {donation.count} × ₹{donation.baseAmount}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between mt-4 gap-3">
                    <div className="flex items-center gap-2">
                      <div className="w-32 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-gradient-to-r from-orange-500 to-red-500 h-2 rounded-full"
                          style={{ width: `${statusConfig.progress}%` }}
                        ></div>
                      </div>
                      <span className="text-xs font-medium text-gray-700">{statusConfig.progress}%</span>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openModal(donation)}
                        className="flex items-center gap-1 text-sm text-orange-600 hover:text-orange-700"
                      >
                        <Eye className="w-4 h-4" />
                        View Details
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal */}
      <DonationDetailsModal
        donation={selectedDonation}
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
      />
    </>
  );
};

// 9. RegularDonationsList Component
const RegularDonationsList = ({ donations, loading }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [selectedDonation, setSelectedDonation] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="space-y-4">
            {[1,2,3].map(i => (
              <div key={i} className="h-20 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const regularDonations = donations.filter(d => !d.campaignId);
  
  const filteredDonations = regularDonations.filter(donation => {
    const matchesSearch = 
      donation.trackingId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      donation.category?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = 
      categoryFilter === 'all' || 
      donation.category?.toLowerCase() === categoryFilter.toLowerCase();
    
    return matchesSearch && matchesCategory;
  });

  const categories = ['education', 'healthcare', 'stray_dog', 'other'];

  const openModal = (donation) => {
    setSelectedDonation(donation);
    setModalOpen(true);
  };

  return (
    <>
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
          <h2 className="text-lg font-bold text-gray-800">Regular Donations</h2>
          
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search regular donations..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg w-full sm:w-64 text-sm"
              />
            </div>
            
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="border border-gray-300 rounded-lg px-4 py-2 text-sm"
            >
              <option value="all">All Categories</option>
              {categories.map(category => (
                <option key={category} value={category}>
                  {category.replace('_', ' ').toUpperCase()}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filteredDonations.length === 0 ? (
          <div className="text-center py-10">
            <Heart className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-gray-700 mb-2">No regular donations found</h3>
            <p className="text-gray-500">You haven't made any regular donations yet</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredDonations.map((donation) => {
              const statusConfig = getRegularStatusConfig(donation.status);
              
              return (
                <div key={donation._id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <div className={`p-2 rounded-lg ${statusConfig.color.replace('border-', 'bg-').replace('text-', '').split(' ')[0]}`}>
                        {statusConfig.icon}
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span className={`text-xs font-medium px-2 py-1 rounded ${statusConfig.color}`}>
                            {donation.status.charAt(0).toUpperCase() + donation.status.slice(1)}
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full bg-blue-100 text-blue-700">
                            {getCategoryIcon(donation.category)}
                            {donation.category.replace('_', ' ').toUpperCase()}
                          </span>
                        </div>
                        <h4 className="font-bold text-gray-800">Regular Donation</h4>
                        <div className="flex flex-col sm:flex-row sm:items-center gap-3 mt-1">
                          <span className="text-xs text-gray-500">
                            ID: {donation.trackingId}
                          </span>
                          <span className="text-xs text-gray-500">
                            {formatDate(donation.createdAt)}
                          </span>
                          {donation.isAnonymous && (
                            <span className="text-xs text-gray-500">(Anonymous)</span>
                          )}
                        </div>
                        {donation.impactDetails?.description && (
                          <p className="text-sm text-gray-600 mt-2">{donation.impactDetails.description}</p>
                        )}
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <div className="text-xl font-bold text-green-600">
                        {formatCurrency(donation.amount)}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        {donation.beneficiary ? 'With Beneficiary' : 'No Beneficiary'}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between mt-4 gap-3">
                    <div className="flex items-center gap-2">
                      {donation.beneficiary && (
                        <span className="text-sm text-gray-600">
                          Beneficiary: {donation.beneficiary.name}
                        </span>
                      )}
                      {donation.images?.length > 0 && (
                        <span className="text-sm text-gray-600">
                          Images: {donation.images.length}
                        </span>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openModal(donation)}
                        className="flex items-center gap-1 text-sm text-orange-600 hover:text-orange-700"
                      >
                        <Eye className="w-4 h-4" />
                        View Details
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal */}
      <DonationDetailsModal
        donation={selectedDonation}
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
      />
    </>
  );
};

// 10. Receipts Component
const Receipts = ({ donations, loading }) => {
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear().toString());

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-6"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1,2,3].map(i => (
              <div key={i} className="h-48 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Filter donations that have receipts
  const receipts = donations.filter(d => 
    d.isTaxReceiptGenerated || d.receiptUrl || d.taxCertificateNo
  );

  const financialYears = ['2024', '2023', '2022', '2021'];
  
  const filteredReceipts = receipts.filter(receipt => {
    const receiptYear = new Date(receipt.createdAt).getFullYear().toString();
    return receiptYear === selectedYear;
  });

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
        <div>
          <h2 className="text-lg font-bold text-gray-800 mb-2">Tax Receipts</h2>
          <p className="text-gray-600 text-sm">Download 80G tax exemption certificates</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-gray-400" />
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
            >
              {financialYears.map(year => (
                <option key={year} value={year}>Financial Year {year}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {filteredReceipts.length === 0 ? (
        <div className="text-center py-10">
          <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-gray-700 mb-2">No receipts found for {selectedYear}</h3>
          <p className="text-gray-500">Tax receipts will be available after donation completion</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredReceipts.map((receipt, index) => {
            const isCampaign = receipt.campaignId;
            const statusConfig = isCampaign 
              ? getCampaignStatusConfig(receipt.currentStatus)
              : getRegularStatusConfig(receipt.status);
            
            return (
              <div key={receipt._id || index} className="border border-gray-200 rounded-lg p-5 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className="p-3 bg-blue-50 rounded-lg">
                    <FileText className="w-6 h-6 text-blue-600" />
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-green-600">
                      {formatCurrency(receipt.totalAmount || receipt.amount)}
                    </div>
                    <div className="text-xs text-gray-500">{formatDate(receipt.createdAt)}</div>
                  </div>
                </div>
                
                <h3 className="font-bold text-gray-800 mb-2">
                  {receipt.campaignTitle || `Donation - ${receipt.category}`}
                </h3>
                
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Tracking ID:</span>
                    <span className="font-medium">{receipt.trackingId || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Certificate No:</span>
                    <span className="font-medium">{receipt.taxCertificateNo || 'Pending'}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Status:</span>
                    <span className={`text-xs font-medium px-2 py-1 rounded ${statusConfig.color}`}>
                      {isCampaign ? receipt.currentStatus : receipt.status}
                    </span>
                  </div>
                </div>
                
                <div className="flex gap-2">
                  <button
                    onClick={() => generateReceiptPDF(receipt, isCampaign ? 'campaign' : 'regular')}
                    className="flex-1 flex items-center justify-center gap-2 bg-orange-50 text-orange-600 hover:bg-orange-100 py-2 rounded-lg text-sm font-medium"
                  >
                    <Download className="w-4 h-4" />
                    Download Receipt
                  </button>
                  
                  <button 
                    onClick={() => generateReceiptPDF(receipt, isCampaign ? 'campaign' : 'regular')}
                    className="flex-1 flex items-center justify-center gap-2 border border-gray-300 hover:bg-gray-50 py-2 rounded-lg text-sm font-medium"
                  >
                    <Printer className="w-4 h-4" />
                    Print
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-8 p-6 bg-gray-50 rounded-lg">
        <h4 className="font-bold text-gray-800 mb-3">Tax Benefits Information</h4>
        <ul className="space-y-2 text-sm text-gray-600">
          <li>• All donations are eligible for 50% tax deduction under Section 80G</li>
          <li>• Receipts can be used while filing Income Tax Returns</li>
          <li>• Certificates are valid for the financial year in which donation was made</li>
          <li>• For any queries regarding tax benefits, contact helpurbuddy@gmail.com</li>
        </ul>
      </div>
    </div>
  );
};

// 11. SupportSection Component
const SupportSection = () => {
  const supportOptions = [
    {
      title: 'Chat with us on WhatsApp',
      contact: '+91 70472 47316',
      icon: <MessageCircle className="w-5 h-5" />,
      color: 'bg-green-50 text-green-700',
      action: 'https://wa.me/917047247316',
      type: 'whatsapp'
    },
    {
      title: 'Send us an Email',
      contact: 'helpurbuddy@gmail.com',
      icon: <Mail className="w-5 h-5" />,
      color: 'bg-blue-50 text-blue-700',
      action: 'mailto:helpurbuddy@gmail.com',
      type: 'email'
    },
    {
      title: 'Get on call with us',
      contact: '+91 70472 47316',
      icon: <Phone className="w-5 h-5" />,
      color: 'bg-purple-50 text-purple-700',
      action: 'tel:+917047247316',
      type: 'phone'
    },
    {
      title: 'Visit Our Office',
      contact: 'Main Gate, Durgapur, West Bengal, 713203',
      icon: <MapPin className="w-5 h-5" />,
      color: 'bg-orange-50 text-orange-700',
      action: 'https://maps.google.com/?q=Main+Gate+Durgapur+West+Bengal+713203',
      type: 'map'
    }
  ];

  return (
    <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
      <h2 className="text-lg font-bold text-gray-800 mb-6">Support</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {supportOptions.map((option, index) => (
          <Link
            key={index}
            href={option.action}
            target={option.type !== 'phone' && option.type !== 'email' ? '_blank' : '_self'}
            rel="noopener noreferrer"
            className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-all hover:border-orange-300"
          >
            <div className="flex items-start gap-4">
              <div className={`p-3 rounded-lg ${option.color}`}>
                {option.icon}
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-gray-800 mb-1">{option.title}</h3>
                <p className="text-gray-600 text-sm">{option.contact}</p>
              </div>
              <ExternalLink className="w-4 h-4 text-gray-400" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

// ============ MAIN PROFILE PAGE COMPONENT ============
export default function ProfilePage() {
  const [activeTab, setActiveTab] = useState('recent');
  const [user, setUser] = useState(null);
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showEditModal, setShowEditModal] = useState(false);
  const [stats, setStats] = useState({
    totalDonations: 0,
    totalAmount: 0,
    campaignDonations: 0,
    regularDonations: 0,
    trackingCount: 0,
    receiptsCount: 0
  });

  const fetchUserData = async () => {
    try {
      const response = await authAPI.getCurrentUser();
      console.log('User response:', response); // Debug log
      
      // Your backend returns { success: true, user: { ... } }
      if (response.success) {
        setUser(response.user); // Note: response.user, not response.data
        
        // Update localStorage with complete user data
        if (typeof window !== 'undefined') {
          const currentUser = localStorage.getItem('user');
          if (currentUser) {
            const userData = JSON.parse(currentUser);
            const updatedUser = { ...userData, ...response.user };
            localStorage.setItem('user', JSON.stringify(updatedUser));
          }
        }
      } else {
        console.error('Failed to fetch user:', response.message);
      }
    } catch (error) {
      console.error('Error fetching user:', error);
      // Handle error - redirect to login if unauthorized
      if (error.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/';
      }
    }
  };

  const fetchDonations = async () => {
    try {
      setLoading(true);
      
      // Fetch both regular and campaign donations
      const [regularResponse, campaignResponse] = await Promise.all([
        donationAPI.getMyDonations().catch(err => ({ success: false, donations: [] })),
        campaignDonationAPI.getMyCampaignDonations().catch(err => ({ success: false, donations: [] }))
      ]);

      const regularDonations = regularResponse.success ? regularResponse.donations || [] : [];
      const campaignDonations = campaignResponse.success ? campaignResponse.donations || [] : [];

      // Combine all donations
      const allDonations = [
        ...regularDonations,
        ...campaignDonations
      ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

      setDonations(allDonations);

      // Calculate stats
      const campaignCount = campaignDonations.length;
      const regularCount = regularDonations.length;
      
      const totalAmount = allDonations.reduce((sum, d) => 
        sum + (d.totalAmount || d.amount || 0), 0
      );
      
      // Tracking count (donations with tracking IDs)
      const trackingCount = allDonations.filter(d => d.trackingId).length;
      
      // Receipts count (donations with tax receipts)
      const receiptsCount = allDonations.filter(d => 
        d.isTaxReceiptGenerated || d.receiptUrl || d.taxCertificateNo
      ).length;

      setStats({
        totalDonations: campaignCount + regularCount,
        totalAmount,
        campaignDonations: campaignCount,
        regularDonations: regularCount,
        trackingCount,
        receiptsCount
      });

    } catch (error) {
      console.error('Error fetching donations:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserData();
    fetchDonations();
  }, []);

  const handleUpdateUser = (updatedUser) => {
    setUser(prev => ({ ...prev, ...updatedUser }));
    
    // Also update localStorage
    if (typeof window !== 'undefined') {
      const currentUser = localStorage.getItem('user');
      if (currentUser) {
        const userData = JSON.parse(currentUser);
        const newUserData = { ...userData, ...updatedUser };
        localStorage.setItem('user', JSON.stringify(newUserData));
      }
    }
  };

  const handleRefresh = () => {
    fetchUserData();
    fetchDonations();
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  };

  const renderTabContent = () => {
    switch(activeTab) {
      case 'recent':
        return <RecentDonations donations={donations} loading={loading} />;
      case 'tracking':
        return <DonationTracking donations={donations} loading={loading} />;
      case 'campaigns':
        return <CampaignDonationsList donations={donations} loading={loading} />;
      case 'regular':
        return <RegularDonationsList donations={donations} loading={loading} />;
      case 'receipts':
        return <Receipts donations={donations} loading={loading} />;
      default:
        return <RecentDonations donations={donations} loading={loading} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-20 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb and Header */}
        <div className="mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center text-sm text-gray-500">
              <Link href="/" className="hover:text-orange-600">Home</Link>
              <span className="mx-2">›</span>
              <span className="text-gray-700 font-medium">Profile</span>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={handleRefresh}
                disabled={loading}
                className="flex items-center gap-2 text-sm text-gray-600 hover:text-orange-600 disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">{loading ? 'Refreshing...' : 'Refresh'}</span>
              </button>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 text-sm text-red-600 hover:text-red-700"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        </div>

        {/* User Profile Header */}
        <UserProfileHeader 
          user={user} 
          loading={loading} 
          onEditClick={() => setShowEditModal(true)}
        />
        
        {/* Edit Profile Modal */}
        <EditProfileModal
          user={user}
          isOpen={showEditModal}
          onClose={() => setShowEditModal(false)}
          onUpdate={handleUpdateUser}
        />
        
        {/* Donation Statistics */}
        <DonationStats stats={stats} loading={loading} />
        
        {/* Tabs Navigation */}
        <DonationTabs 
          activeTab={activeTab} 
          onTabChange={setActiveTab} 
          stats={stats}
        />
        
        {/* Tab Content */}
        <div className="mb-6">
          {renderTabContent()}
        </div>
        
        {/* Support Section - Only show if not on tracking tab (since tracking already has support buttons) */}
        {activeTab !== 'tracking' && <SupportSection />}
      </div>
    </div>
  );
}