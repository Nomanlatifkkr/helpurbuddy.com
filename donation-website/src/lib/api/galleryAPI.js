// lib/galleryAPI.js
import api from './api';

export const galleryAPI = {
  // Get all gallery items (public access)
  getAllGallery: (category, search) => {
    let url = '/gallery';
    const params = new URLSearchParams();
    
    if (category && category !== 'ALL IMAGES') {
      params.append('category', category);
    }
    
    if (search) {
      params.append('search', search);
    }
    
    if (params.toString()) {
      url += `?${params.toString()}`;
    }
    
    return api.get(url);
  },

  // Get gallery categories
  getCategories: () => api.get('/gallery/categories'),

  // Get single gallery item
  getGalleryItem: (id) => api.get(`/gallery/${id}`),

  // Create gallery item (admin only)
  createGalleryItem: async (galleryData, imageFile) => {
    const formData = new FormData();
    
    // Append text fields
    formData.append('title', galleryData.title);
    formData.append('description', galleryData.description);
    formData.append('category', galleryData.category);
    
    // Append image file
    if (imageFile) {
      formData.append('image', imageFile);
    }
    
    // Get token for authorization
    const token = localStorage.getItem('token');
    
    // Use axios directly for FormData
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/gallery`, {
      method: 'POST',
      headers: {
        ...(token && { 'Authorization': `Bearer ${token}` })
      },
      body: formData
    });
    
    return response.json();
  },

  // Update gallery item (admin only)
  updateGalleryItem: async (id, galleryData, imageFile) => {
    const formData = new FormData();
    
    // Append text fields
    if (galleryData.title) formData.append('title', galleryData.title);
    if (galleryData.description) formData.append('description', galleryData.description);
    if (galleryData.category) formData.append('category', galleryData.category);
    
    // Append image file if provided
    if (imageFile) {
      formData.append('image', imageFile);
    }
    
    // Get token for authorization
    const token = localStorage.getItem('token');
    
    // Use fetch for FormData with PUT
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/gallery/${id}`, {
      method: 'PUT',
      headers: {
        ...(token && { 'Authorization': `Bearer ${token}` })
      },
      body: formData
    });
    
    return response.json();
  },

  // Delete gallery item (admin only)
  deleteGalleryItem: (id) => api.delete(`/gallery/${id}`),
};