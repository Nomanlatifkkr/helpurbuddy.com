// services/campaignDonationService.ts
import axiosClient from '../axiosClient';
import type {
  CampaignDonation,
  CampaignDonationsListResponse,
  AnalyticsResponse,
  DashboardStats,
  Filters,
  UpdateStatusRequest,
  AssignBeneficiaryRequest,
  UpdateAssignmentRequest,
  EmailNotificationRequest,
  BulkUpdateRequest
} from '../../types/campaignDonation';

const campaignDonationService = {
  // Get all donations with filters
  getAllDonations: async (params?: Filters): Promise<CampaignDonationsListResponse> => {
    const response = await axiosClient.get<CampaignDonationsListResponse>('/campaign-donations/admin/all', { params });
    return response; // ✅ return only data
  },

  // Get analytics
  getAnalytics: async (): Promise<AnalyticsResponse> => {
    const response = await axiosClient.get<AnalyticsResponse>('/campaign-donations/admin/analytics');
    return response;
  },

  // Get dashboard stats
  getDashboardStats: async (): Promise<{ success: boolean; stats: DashboardStats }> => {
    const response = await axiosClient.get<{ success: boolean; stats: DashboardStats }>('/campaign-donations/admin/dashboard-stats');
    return response;
  },

  // Update donation status
  updateStatus: async (id: string, data: UpdateStatusRequest): Promise<any> => {
    const response = await axiosClient.put(`/campaign-donations/${id}/status`, data);
    return response.data;
  },

  // Get single donation
  getDonation: async (id: string): Promise<{ success: boolean; donation: CampaignDonation }> => {
    const response = await axiosClient.get<{ success: boolean; donation: CampaignDonation }>(`/campaign-donations/${id}`);
    return response;
  },

  // Assign beneficiary
  assignBeneficiary: async (id: string, data: AssignBeneficiaryRequest): Promise<any> => {
    const response = await axiosClient.put(`/campaign-donations/${id}/assign-beneficiary`, data);
    return response.data;
  },

  // Update assignment
  updateAssignment: async (id: string, data: UpdateAssignmentRequest): Promise<any> => {
    const response = await axiosClient.put(`/campaign-donations/${id}/assignment`, data);
    return response.data;
  },

  // Upload admin media
  uploadAdminMedia: async (id: string, formData: FormData): Promise<any> => {
    const response = await axiosClient.post(
      `/campaign-donations/${id}/upload-admin-media`,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    return response.data;
  },

  // Delete media
  deleteMedia: async (donationId: string, mediaId: string): Promise<any> => {
    const response = await axiosClient.delete(`/campaign-donations/${donationId}/media/${mediaId}`);
    return response.data;
  },

  // Track donation
  trackDonation: async (trackingId: string): Promise<{ success: boolean; donation: CampaignDonation }> => {
    const response = await axiosClient.get<{ success: boolean; donation: CampaignDonation }>(`/campaign-donations/track/${trackingId}`);
    return response;
  },

  // Send email notification
  sendEmail: async (id: string, data: EmailNotificationRequest): Promise<any> => {
    const response = await axiosClient.post(`/campaign-donations/${id}/send-email`, data);
    return response.data;
  },

  // Export donations
  exportDonations: async (params: Filters): Promise<Blob> => {
    const response = await axiosClient.get('/campaign-donations/admin/export', {
      params,
      responseType: 'blob'
    });
    return response.data;
  },

  // Bulk update status
  bulkUpdateStatus: async (data: BulkUpdateRequest): Promise<any> => {
    const response = await axiosClient.post('/campaign-donations/admin/bulk-status', data);
    return response.data;
  },

  // Get user upload required donations
  getUserUploadRequiredDonations: async (): Promise<{ success: boolean; donations: CampaignDonation[] }> => {
    const response = await axiosClient.get<{ success: boolean; donations: CampaignDonation[] }>('/campaign-donations/my-uploads-required');
    return response;
  }
};

export default campaignDonationService;
