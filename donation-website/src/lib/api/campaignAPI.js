// lib/campaignAPI.js
import api from './api';

export const campaignAPI = {
  /* ===============================
     PUBLIC
  ================================ */

  getAllCampaigns: () => api.get('/campaigns'),

  searchCampaigns: (params) =>
    api.get('/campaigns/search', { params }),

  getCampaignByCategory: (slug) =>
    api.get(`/campaigns/category/${slug}`),

  getCampaignBySubCategory: (slug) =>
    api.get(`/campaigns/subcategory/${slug}`),

  checkSubcategoryAvailability: (slug) =>
    api.get(`/campaigns/check-subcategory/${slug}`),

  getAllSubcategories: () =>
    api.get('/campaigns/subcategories/all'),

  getCampaignById: (id) =>
    api.get(`/campaigns/${id}`),

  /* ===============================
     USER
  ================================ */

  likeCampaign: (id) =>
    api.post(`/campaigns/${id}/like`),

  /* ===============================
     ADMIN
  ================================ */

  getAllCampaignsAdmin: () =>
    api.get('/campaigns/admin/all'),

  getCampaignByIdAdmin: (id) =>
    api.get(`/campaigns/admin/${id}`),

  createCampaign: async (data) => {
    const formData = new FormData();

    Object.entries(data).forEach(([key, value]) => {
      if (Array.isArray(value)) {
        value.forEach((v) => formData.append(key, v));
      } else {
        formData.append(key, value);
      }
    });

    return api.post('/campaigns', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  updateCampaign: async (id, data) => {
    const formData = new FormData();

    Object.entries(data).forEach(([key, value]) => {
      if (Array.isArray(value)) {
        value.forEach((v) => formData.append(key, v));
      } else {
        formData.append(key, value);
      }
    });

    return api.put(`/campaigns/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  deleteCampaign: (id) =>
    api.delete(`/campaigns/${id}`),
};
