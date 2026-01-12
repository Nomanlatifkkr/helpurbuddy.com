import api from './api';

export const campaignDonationAPI = {
  // ===============================
  // 1. CREATE CAMPAIGN DONATION ORDER
  // ===============================
  createCampaignDonationOrder: (donationData) => 
    api.post('/campaign-donations/create-order', donationData),

  // ===============================
  // 2. VERIFY CAMPAIGN DONATION PAYMENT
  // ===============================
  verifyCampaignDonationPayment: (paymentData) => 
    api.post('/campaign-donations/verify-payment', paymentData),

  // ===============================
  // 3. UPLOAD USER MEDIA
  // ===============================
  uploadUserMedia: async (id, formData) => {
    const response = await api.post(`/campaign-donations/${id}/upload-user-media`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response;
  },

  // ===============================
  // 4. GET USER'S CAMPAIGN DONATIONS
  // ===============================
  getMyCampaignDonations: (params = {}) => 
    api.get('/campaign-donations/my-donations', { params }),

  // ===============================
  // 5. GET CAMPAIGN DONATION BY ID
  // ===============================
  getCampaignDonationById: (id) => 
    api.get(`/campaign-donations/${id}`),

  // ===============================
  // 6. TRACK CAMPAIGN DONATION (PUBLIC)
  // ===============================
  trackCampaignDonation: (trackingId) => 
    api.get(`/campaign-donations/track/${trackingId}`),

  // ===============================
  // 7. UPDATE DONATION STATUS (ADMIN)
  // ===============================
  updateCampaignDonationStatus: (id, statusData) => 
    api.put(`/campaign-donations/${id}/status`, statusData),

  // ===============================
  // 8. ASSIGN BENEFICIARY (ADMIN)
  // ===============================
  assignBeneficiary: (id, beneficiaryData) => 
    api.put(`/campaign-donations/${id}/assign-beneficiary`, beneficiaryData),

  // ===============================
  // 9. UPDATE DONATION ASSIGNMENT (ADMIN)
  // ===============================
  updateDonationAssignment: (id, assignmentData) => 
    api.put(`/campaign-donations/${id}/assignment`, assignmentData),

  // ===============================
  // 10. UPLOAD ADMIN MEDIA
  // ===============================
  uploadAdminMedia: async (id, formData) => {
    const response = await api.post(`/campaign-donations/${id}/upload-admin-media`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response;
  },

  // ===============================
  // 11. DELETE MEDIA (ADMIN)
  // ===============================
  deleteCampaignDonationMedia: (donationId, mediaId) => 
    api.delete(`/campaign-donations/${donationId}/media/${mediaId}`),

  // ===============================
  // 12. GET ALL CAMPAIGN DONATIONS (ADMIN)
  // ===============================
  getAllCampaignDonations: (params = {}) => 
    api.get('/campaign-donations/admin/all', { params }),

  // ===============================
  // 13. GET CAMPAIGN DONATION ANALYTICS (ADMIN)
  // ===============================
  getCampaignDonationAnalytics: (params = {}) => 
    api.get('/campaign-donations/admin/analytics', { params }),

  // ===============================
  // 14. GET USER UPLOAD REQUIRED DONATIONS
  // ===============================
  getUserUploadRequiredDonations: () => 
    api.get('/campaign-donations/my-uploads-required'),

  // ===============================
  // 15. GET DONATION BY TRACKING ID (USER)
  // ===============================
  getCampaignDonationByTrackingId: (trackingId) => 
    api.get(`/campaign-donations/track/${trackingId}`)
};