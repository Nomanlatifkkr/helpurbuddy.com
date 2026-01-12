// src/lib/adminApi.ts
import axiosClient from "./axiosClient";

// Types
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface UserData {
  name?: string;
  phone?: string;
  profileImage?: string;
  [key: string]: any;
}

export interface PasswordData {
  currentPassword: string;
  newPassword: string;
}

export interface ResetPasswordData {
  email: string;
  otp: string;
  newPassword: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: string;
  isVerified: boolean;
  isActive?: boolean;
  profileImage?: string;
  createdAt?: string;
}

// Admin Auth APIs
export const adminAuthAPI = {
  // Admin login
  login: (credentials: LoginCredentials) => 
    axiosClient.post<{ token: string; user: User }>('/auth/admin/login', credentials),
  
  // Get current admin user
  getCurrentAdmin: () => 
    axiosClient.get<User>('/auth/me'),
  
  // Update admin profile
  updateAdminProfile: (userData: UserData) => 
    axiosClient.put<User>('/auth/admin/profile', userData),
  
  // Change admin password
  changeAdminPassword: (passwordData: PasswordData) => 
    axiosClient.put('/auth/admin/change-password', passwordData),
  
  // Forgot password (admin)
  forgotPassword: (email: string) => 
    axiosClient.post('/auth/forgot-password', { email }),
  
  // Reset password (admin)
  resetPassword: (resetData: ResetPasswordData) => 
    axiosClient.post('/auth/reset-password', resetData),
  
  // Logout (client-side)
  logout: () => {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_user');
    
  }
};

// Admin User Management APIs
export const adminUserAPI = {
  // Get all users
  getAllUsers: (page: number = 1, limit: number = 20) => 
    axiosClient.get<{ users: User[]; pagination: any }>(
      '/auth/admin/users', 
      { params: { page, limit } }
    ),
  
  // Get user by ID
  getUserById: (id: string) => 
    axiosClient.get<User>(`/auth/admin/users/${id}`),
  
  // Update user role
  updateUserRole: (id: string, role: string) => 
    axiosClient.put<User>(`/auth/admin/users/${id}/role`, { role }),
  
  // Update user status
  updateUserStatus: (id: string, isActive: boolean) => 
    axiosClient.put<User>(`/auth/admin/users/${id}/status`, { isActive }),
  
  // Delete user
  deleteUser: (id: string) => 
    axiosClient.delete(`/auth/admin/users/${id}`),
};

// Test API connection
export const testAPI = {
  checkConnection: () => 
    axiosClient.get('/status'),
  getAdminInfo: () => 
    axiosClient.get('/admin/info')
};

export default {
  adminAuthAPI,
  adminUserAPI,
  testAPI
};