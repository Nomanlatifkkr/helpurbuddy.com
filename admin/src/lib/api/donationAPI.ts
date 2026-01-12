import axiosClient from '../axiosClient';
import { toast } from 'react-hot-toast';

// Types
export interface Donation {
  _id: string;
  trackingId: string;
  user: {
    _id: string;
    name: string;
    email: string;
  };
  amount: number;
  category: 'education' | 'healthcare' | 'stray_dog' | 'other';
  name: string;
  email: string;
  mobile: string;
  isAnonymous: boolean;
  status: 'pending' | 'paid' | 'accepted' | 'completed' | 'failed' | 'cancelled';
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  impactDetails?: {
    description: string;
    livesImpacted: number;
  };
  beneficiary?: {
    name: string;
    location: string;
    age?: number;
    details?: string;
    assignedDate?: string;
  };
  images?: Array<{
    url: string;
    caption?: string;
    uploadedAt: string;
  }>;
  notes?: string;
  receiptUrl?: string;
  taxCertificateNo?: string;
  isTaxReceiptGenerated: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DonationStats {
  today: { count: number; amount: number };
  yesterday: { count: number; amount: number };
  thisMonth: { count: number; amount: number };
  lastMonth: { count: number; amount: number };
  total: { count: number; amount: number };
  statusCounts: Record<string, number>;
}

export interface PaginatedResponse {
  success: boolean;
  donations: Donation[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

// Donation API Service
export const donationAPI = {
  // Get all donations with filters - ADMIN ONLY
  getAllDonationsAdmin: (params = {}) => {
    const filterParams: any = {};
    
    // Add filter parameters
    if (params.status && params.status !== 'all') filterParams.status = params.status;
    if (params.category && params.category !== 'all') filterParams.category = params.category;
    if (params.startDate) filterParams.startDate = params.startDate;
    if (params.endDate) filterParams.endDate = params.endDate;
    if (params.search) filterParams.search = params.search;
    if (params.page) filterParams.page = params.page;
    if (params.limit) filterParams.limit = params.limit;
    
    return axiosClient.get('/donations/admin/all', { params: filterParams });
  },

  // Get donation stats - ADMIN ONLY
  getDashboardStats: () => {
    return axiosClient.get('/donations/admin/stats');
  },

  // Get single donation by ID
  getDonationById: (id: string) => {
    if (!id) {
      throw new Error('Donation ID is required');
    }
    return axiosClient.get(`/donations/${id}`);
  },

  // Update donation status - ADMIN ONLY
  updateDonationStatus: (id: string, data: { status: string; notes?: string }) => {
    if (!id) {
      throw new Error('Donation ID is required');
    }
    return axiosClient.put(`/donations/${id}/status`, data);
  },

  // Assign beneficiary - ADMIN ONLY
  assignBeneficiary: (id: string, data: { 
    name: string; 
    location: string; 
    age?: number; 
    details?: string 
  }) => {
    if (!id) {
      throw new Error('Donation ID is required');
    }
    return axiosClient.put(`/donations/${id}/beneficiary`, data);
  },

  // Upload images - ADMIN ONLY
  uploadDonationImages: (id: string, formData: FormData) => {
    if (!id) {
      throw new Error('Donation ID is required');
    }
    return axiosClient.post(`/donations/${id}/images`, formData, {
      headers: { 
        'Content-Type': 'multipart/form-data',
      },
      timeout: 60000
    });
  },

  // Generate tax receipt - ADMIN ONLY
  generateTaxReceipt: (id: string, data: { certificateNo?: string }) => {
    if (!id) {
      throw new Error('Donation ID is required');
    }
    return axiosClient.post(`/donations/${id}/generate-receipt`, data);
  },

  // Update tracking info - ADMIN ONLY
  updateTrackingInfo: (id: string, data: { trackingId?: string; notes?: string; status?: string }) => {
    if (!id) {
      throw new Error('Donation ID is required');
    }
    return axiosClient.put(`/donations/${id}/tracking`, data);
  },

  // Track donation (Public)
  trackDonation: (trackingId: string) => {
    if (!trackingId) {
      throw new Error('Tracking ID is required');
    }
    return axiosClient.get(`/donations/track/${trackingId}`);
  },

  // Export donations to CSV - ADMIN ONLY
  exportDonations: (params = {}) => {
    const filterParams: any = {};
    
    if (params.status && params.status !== 'all') filterParams.status = params.status;
    if (params.category && params.category !== 'all') filterParams.category = params.category;
    if (params.startDate) filterParams.startDate = params.startDate;
    if (params.endDate) filterParams.endDate = params.endDate;
    if (params.search) filterParams.search = params.search;
    
    return axiosClient.get('/donations/export', { 
      params: filterParams,
      responseType: 'blob'
    });
  },

  // Send custom email to donor - ADMIN ONLY
  sendDonorEmail: (donationId: string, subject: string, message: string) => {
    if (!donationId) {
      throw new Error('Donation ID is required');
    }
    return axiosClient.post(`/donations/${donationId}/send-email`, {
      subject,
      message
    });
  }
};

// Helper function to prepare form data for image upload
export const prepareDonationImageFormData = (files: File[], caption?: string) => {
  const formData = new FormData();
  
  files.forEach((file, index) => {
    formData.append('images', file);
  });
  
  if (caption) {
    formData.append('caption', caption);
  }
  
  return formData;
};

// Helper function to format currency
export const formatDonationCurrency = (amount: number, currency: string = 'INR') => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0,
  }).format(amount);
};

// Helper function to get status configuration
export const getDonationStatusConfig = (status: string) => {
  const configs: Record<string, { color: string; label: string; icon: string }> = {
    pending: { 
      color: '#F59E0B', 
      label: 'Pending', 
      icon: 'pending' 
    },
    paid: { 
      color: '#3B82F6', 
      label: 'Paid', 
      icon: 'paid' 
    },
    accepted: { 
      color: '#22C55E', 
      label: 'Accepted', 
      icon: 'check_circle' 
    },
    completed: { 
      color: '#10B981', 
      label: 'Completed', 
      icon: 'done_all' 
    },
    failed: { 
      color: '#DC2626', 
      label: 'Failed', 
      icon: 'error' 
    },
    cancelled: { 
      color: '#6B7280', 
      label: 'Cancelled', 
      icon: 'cancel' 
    }
  };
  
  return configs[status] || { color: '#6B7280', label: status, icon: 'help' };
};

// Helper function to get category label
export const getDonationCategoryLabel = (category: string) => {
  const labels: Record<string, string> = {
    education: 'Education',
    healthcare: 'Healthcare',
    stray_dog: 'Stray Dogs',
    other: 'Other',
  };
  return labels[category] || category;
};

// Helper function to export donations to CSV
export const exportDonationsToCSV = (donations: Donation[], filename: string = 'donations.csv') => {
  const headers = [
    'Tracking ID',
    'Donor Name',
    'Donor Email',
    'Mobile',
    'Amount',
    'Category',
    'Status',
    'Payment Date',
    'Is Anonymous',
    'Beneficiary Name',
    'Beneficiary Location',
    'Tax Receipt Generated',
    'Certificate No',
    'Notes'
  ];
  
  const csvData = donations.map(donation => [
    donation.trackingId,
    donation.name,
    donation.email,
    donation.mobile,
    donation.amount,
    donation.category,
    donation.status,
    new Date(donation.createdAt).toLocaleDateString(),
    donation.isAnonymous ? 'Yes' : 'No',
    donation.beneficiary?.name || '',
    donation.beneficiary?.location || '',
    donation.isTaxReceiptGenerated ? 'Yes' : 'No',
    donation.taxCertificateNo || '',
    donation.notes || ''
  ]);
  
  const csvContent = [
    headers.join(','),
    ...csvData.map(row => row.map(cell => `"${cell}"`).join(','))
  ].join('\n');
  
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

// Calculate stats from donations array
export const calculateDonationStats = (donations: Donation[]) => {
  const overall = {
    totalDonations: donations.length,
    totalRaised: donations.reduce((sum, donation) => sum + donation.amount, 0),
    anonymousDonations: donations.filter(d => d.isAnonymous).length,
    pendingAmount: donations
      .filter(d => d.status === 'pending')
      .reduce((sum, d) => sum + d.amount, 0),
  };
  
  const byStatus = {
    pending: donations.filter(d => d.status === 'pending').length,
    paid: donations.filter(d => d.status === 'paid').length,
    accepted: donations.filter(d => d.status === 'accepted').length,
    completed: donations.filter(d => d.status === 'completed').length,
    failed: donations.filter(d => d.status === 'failed').length,
    cancelled: donations.filter(d => d.status === 'cancelled').length,
  };
  
  const byCategory = {
    education: donations.filter(d => d.category === 'education').length,
    healthcare: donations.filter(d => d.category === 'healthcare').length,
    stray_dog: donations.filter(d => d.category === 'stray_dog').length,
    other: donations.filter(d => d.category === 'other').length,
  };
  
  return { overall, byStatus, byCategory };
};

// Toast wrapper for API calls
export const handleApiCall = async (
  apiCall: Promise<any>,
  successMessage?: string,
  errorMessage?: string
) => {
  try {
    const result = await apiCall;
    if (successMessage) {
      toast.success(successMessage);
    }
    return result;
  } catch (error: any) {
    const message = errorMessage || error?.message || 'Something went wrong';
    toast.error(message);
    throw error;
  }
};