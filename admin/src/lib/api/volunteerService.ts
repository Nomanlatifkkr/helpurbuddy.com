import axiosClient from '../axiosClient';
import type {
  Volunteer,
  VolunteerStats,
  PaginatedResponse
} from '../../types/VolunteerType'

export const volunteerAPI = {
  // Get all volunteers with filters
  getAllVolunteers: (params?: {
    page?: number;
    limit?: number;
    status?: 'pending' | 'approved' | 'rejected' | 'cancelled';
    volunteerType?: string;
    city?: string;
    isBloodDonor?: boolean;
    search?: string;
  }) => 
    axiosClient.get<{
      success: boolean;
      message?: string;
      data: Volunteer[];
      count: number;
      stats: {
        total: number;
        pending: number;
        approved: number;
        rejected: number;
        cancelled: number;
      };
      pagination: {
        page: number;
        limit: number;
        total: number;
        pages: number;
      };
    }>('/volunteers', { params }),

  // Get volunteer by ID
  getVolunteerById: (id: string) =>
    axiosClient.get<{
      success: boolean;
      message?: string;
      data: Volunteer;
    }>(`/volunteers/${id}`),

  // Get volunteer statistics
  getVolunteerStats: () =>
    axiosClient.get<{
      success: boolean;
      message?: string;
      data: VolunteerStats;
    }>('/volunteers/stats'),

  // Approve volunteer
  approveVolunteer: (id: string) =>
    axiosClient.put<{
      success: boolean;
      message?: string;
      data: {
        volunteer: {
          id: string;
          status: string;
          approvedAt: string;
          approvedBy: {
            id: string;
            name: string;
          };
        };
        user: {
          id: string;
          name: string;
          email: string;
          role: string;
        };
      };
    }>(`/volunteers/${id}/approve`),

  // Reject volunteer
  rejectVolunteer: (id: string, reason: string) =>
    axiosClient.put<{
      success: boolean;
      message?: string;
      data: {
        volunteer: {
          id: string;
          status: string;
          rejectionReason: string;
          updatedAt: string;
        };
      };
    }>(`/volunteers/${id}/reject`, { reason }),

  // Cancel volunteer
  cancelVolunteer: (id: string, reason?: string) =>
    axiosClient.put<{
      success: boolean;
      message?: string;
      data: {
        volunteer: {
          id: string;
          status: string;
          cancellationReason?: string;
          updatedAt: string;
        };
      };
    }>(`/volunteers/${id}/cancel`, { reason }),

  // Get my volunteer application (for user)
  getMyVolunteerApplication: () =>
    axiosClient.get<{
      success: boolean;
      message?: string;
      data: Volunteer;
    }>('/volunteers/my-application'),

  // Update my volunteer application (for user)
  updateMyVolunteerApplication: (data: Partial<Volunteer>) =>
    axiosClient.put<{
      success: boolean;
      message?: string;
      data: Volunteer;
    }>('/volunteers/my-application', data),
};