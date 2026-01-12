// lib/api.js
import axios from 'axios';

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

/* ===============================
   AXIOS INSTANCE
================================ */
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

/* ===============================
   REQUEST INTERCEPTOR
================================ */
api.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

/* ===============================
   RESPONSE INTERCEPTOR
================================ */
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.message ||
      'Something went wrong';

    // Auto logout on 401
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }

    return Promise.reject({
      message,
      status: error.response?.status,
      data: error.response?.data,
    });
  }
);

/* ===============================
   AUTH APIs ONLY
================================ */
export const authAPI = {
  register: (userData) => api.post('/auth/register', userData),

  verifyRegistrationOTP: (data) =>
    api.post('/auth/verify-registration', data),

  login: (credentials) => api.post('/auth/login', credentials),

  forgotPassword: (email) =>
    api.post('/auth/forgot-password', { email }),

  verifyOTP: (data) => api.post('/auth/verify-otp', data),

  resetPassword: (data) => api.post('/auth/reset-password', data),

  resendOTP: (email, type = 'register') =>
    api.post('/auth/resend-otp', { email, type }),

  getCurrentUser: () => api.get('/auth/me'),

  updateProfile: (data) => api.put('/auth/profile', data),

  changePassword: (data) => api.put('/auth/change-password', data),

  test: () => api.get('/auth/test'),
};

/* ===============================
   AUTH UTILITIES
================================ */
export const authUtils = {
  setAuthData: (token, user) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
    }
  },

  getToken: () => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('token');
    }
    return null;
  },

  getUser: () => {
    if (typeof window !== 'undefined') {
      const user = localStorage.getItem('user');
      return user ? JSON.parse(user) : null;
    }
    return null;
  },

  isAuthenticated: () => {
    if (typeof window !== 'undefined') {
      return !!localStorage.getItem('token');
    }
    return false;
  },

  logout: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/';
    }
  },

  clearAuth: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
  },

  updateUser: (userData) => {
    if (typeof window !== 'undefined') {
      const currentUser = localStorage.getItem('user');
      if (currentUser) {
        const user = JSON.parse(currentUser);
        localStorage.setItem(
          'user',
          JSON.stringify({ ...user, ...userData })
        );
      }
    }
  },
};

/* ===============================
   BUG APIs
================================ */
export const bugAPI = {
  // Report a bug (with file uploads)
  reportBug: async (bugData, attachments = []) => {
    const formData = new FormData();
    
    // Append text fields
    formData.append('title', bugData.title);
    formData.append('description', bugData.description);
    
    // Append files if any
    attachments.forEach(file => {
      formData.append('attachments', file);
    });
    
    // Get token for authorization
    const token = authUtils.getToken();
    
    // Use axios directly for FormData
    const response = await axios.post(`${API_URL}/bug`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
        ...(token && { 'Authorization': `Bearer ${token}` })
      }
    });
    
    return response.data;
  },
  
  // Get user's bug reports
  getUserBugs: () => api.get('/bug/my-bugs'),
  
  // Get bug by ID
  getBugById: (id) => api.get(`/bug/${id}`),
  
  // Get all bugs (admin)
  getAllBugs: () => api.get('/bug'),
  
  // Update bug status (admin)
  updateBugStatus: (id, status) => api.put(`/bug/${id}/status`, { status }),
  
  // Add admin comment (admin)
  addBugComment: (id, comment) => api.post(`/bug/${id}/comments`, { comment }),
};

/* ===============================
   TICKET APIs
================================ */
export const ticketAPI = {
  // Create a new ticket (with file uploads)
  createTicket: async (ticketData) => {
    const formData = new FormData();
    
    // Append text fields
    formData.append('queue', ticketData.queue);
    formData.append('summary', ticketData.summary);
    formData.append('description', ticketData.description);
    
    // Append files if any
    if (ticketData.attachments && ticketData.attachments.length > 0) {
      ticketData.attachments.forEach(file => {
        formData.append('attachments', file);
      });
    }
    
    // Get token for authorization
    const token = authUtils.getToken();
    
    // Use axios directly for FormData
    const response = await axios.post(`${API_URL}/Ticket`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
        ...(token && { 'Authorization': `Bearer ${token}` })
      }
    });
    
    return response.data;
  },
  
  // Get user's tickets
  getUserTickets: () => api.get('/Ticket/my-tickets'),
  
  // Get ticket by ID
  getTicketById: (id) => api.get(`/Ticket/${id}`),
  
  // Download attachment
  downloadAttachment: (filename) => api.get(`/Ticket/download/${filename}`, {
    responseType: 'blob'
  }),
  
  // Admin only - get all tickets
  getAllTickets: () => api.get('/Ticket'),
  
  // Admin only - update ticket status
  updateTicketStatus: (id, status) => api.put(`/Ticket/${id}/status`, { status }),
  
  // Admin only - add comment
  addComment: (id, comment) => api.post(`/Ticket/${id}/comments`, { comment }),
};

/* ===============================
   CONTACT APIs
================================ */
export const contactAPI = {
  // Submit contact form
  submitContact: (contactData) => api.post('/contact', contactData),
  
  // Get all contacts (admin)
  getAllContacts: () => api.get('/contact'),
  
  // Delete contact (admin)
  deleteContact: (id) => api.delete(`/contact/${id}`),
};

export default api;