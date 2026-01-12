import axiosClient from '../axiosClient';

export interface Donor {
  id: string;
  name: string;
  email: string;
  phone: string;
  status: 'Active' | 'Blocked';
  role: string;
  isVerified: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateDonorData {
  name: string;
  email: string;
  phone: string;
  password: string;
}

export interface UpdateDonorData {
  name?: string;
  email?: string;
  phone?: string;
}

export interface DonorsResponse {
  success: boolean;
  donors: Donor[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface DonorResponse {
  success: boolean;
  donor: Donor;
  message?: string;
}

export const donorAPI = {
  // Get all donors (admin only)
  getAllDonors: (page?: number, limit?: number, search?: string, status?: string) =>
    axiosClient.get<DonorsResponse>('/donors', {
      params: {
        page: page || 1,
        limit: limit || 20,
        search,
        status
      }
    }),

  // Get single donor by ID
  getDonorById: (id: string) =>
    axiosClient.get<DonorResponse>(`/donors/${id}`),

  // Create new donor
  createDonor: (data: CreateDonorData) =>
    axiosClient.post<DonorResponse>('/donors', data),

  // Update donor
  updateDonor: (id: string, data: UpdateDonorData) =>
    axiosClient.put<DonorResponse>(`/donors/${id}`, data),

  // Update donor status
  updateDonorStatus: (id: string, status: 'Active' | 'Blocked') =>
    axiosClient.put<DonorResponse>(`/donors/${id}/status`, { status }),

  // Delete donor
  deleteDonor: (id: string) =>
    axiosClient.delete<{ success: boolean; message: string }>(`/donors/${id}`),

  // Get my donor profile
  getMyProfile: () =>
    axiosClient.get<DonorResponse>('/donors/profile/me'),

  // Update my donor profile
  updateMyProfile: (data: { name?: string; phone?: string }) =>
    axiosClient.put<DonorResponse>('/donors/profile/update', data),
};