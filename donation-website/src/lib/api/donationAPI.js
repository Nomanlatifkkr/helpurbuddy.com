import api from './api';

export const donationAPI = {
  // Create donation order
  createDonationOrder: (donationData) => 
    api.post('/donations/create-order', donationData),

  // Verify donation payment
  verifyDonationPayment: (paymentData) => 
    api.post('/donations/verify-payment', paymentData),

  // Get user's donations
  getMyDonations: (params = {}) => 
    api.get('/donations/my-donations', { params }),

  // Get donation by ID
  getDonationById: (id) => 
    api.get(`/donations/${id}`),

  // Get donation by tracking ID
  getDonationByTrackingId: (trackingId) => 
    api.get(`/donations/tracking/${trackingId}`),

  // Update donation status (admin only)
  updateDonationStatus: (id, statusData) => 
    api.put(`/donations/${id}/status`, statusData),

  // Assign beneficiary (admin only)
  assignBeneficiary: (id, beneficiaryData) => 
    api.put(`/donations/${id}/beneficiary`, beneficiaryData),

  // Upload donation images (admin only)
  uploadDonationImages: async (id, formData) => {
    // Use FormData for file uploads
    const response = await api.post(`/donations/${id}/images`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response;
  },

  // Generate tax receipt (admin only)
  generateTaxReceipt: (id, receiptData) => 
    api.post(`/donations/${id}/generate-receipt`, receiptData),

  // Get all donations (admin only)
  getAllDonations: (params = {}) => 
    api.get('/donations/admin/all', { params }),

  // Get donation analytics (admin only)
  getDonationAnalytics: (params = {}) => 
    api.get('/donations/analytics', { params }),

  // Get dashboard stats (admin only)
  getDashboardStats: () => 
    api.get('/donations/dashboard-stats'),
};