// src/utils/adminAuth.ts

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
  isVerified: boolean;
  phone?: string;
  profileImage?: string;
  [key: string]: any;
}

/**
 * Check if admin is authenticated
 */
export const isAdminAuthenticated = (): boolean => {
  const token = localStorage.getItem('admin_token');
  const user = localStorage.getItem('admin_user');
  
  return !!(token && user);
};

/**
 * Get current admin user
 */
export const getAdminUser = (): AdminUser | null => {
  const user = localStorage.getItem('admin_user');
  return user ? JSON.parse(user) : null;
};

/**
 * Get admin token
 */
export const getAdminToken = (): string | null => {
  return localStorage.getItem('admin_token');
};

/**
 * Clear admin authentication
 */
export const clearAdminAuth = (): void => {
  localStorage.removeItem('admin_token');
  localStorage.removeItem('admin_user');
};

/**
 * Check if user has admin role
 */
export const isAdmin = (): boolean => {
  const user = getAdminUser();
  return user?.role === 'admin';
};

/**
 * Require admin authentication for routes
 */
export const requireAdminAuth = (): boolean => {
  if (!isAdminAuthenticated()) {
    window.location.href = '/login';
    return false;
  }
  
  if (!isAdmin()) {
    clearAdminAuth();
    window.location.href = '/login';
    return false;
  }
  
  return true;
};

/**
 * Get admin headers for API calls
 */
export const getAdminHeaders = (): { Authorization: string; 'Content-Type': string } => {
  const token = getAdminToken();
  return {
    'Authorization': token ? `Bearer ${token}` : '',
    'Content-Type': 'application/json',
  };
};

/**
 * Logout admin
 */
export const adminLogout = (): void => {
  clearAdminAuth();
  window.location.href = '/login';
};

/**
 * Update admin user in localStorage
 */
export const updateAdminUser = (userData: Partial<AdminUser>): void => {
  const currentUser = getAdminUser();
  if (currentUser) {
    const updatedUser = { ...currentUser, ...userData };
    localStorage.setItem('admin_user', JSON.stringify(updatedUser));
  }
};

/**
 * Set admin authentication data
 */
export const setAdminAuthData = (token: string, user: AdminUser): void => {
  localStorage.setItem('admin_token', token);
  localStorage.setItem('admin_user', JSON.stringify(user));
};