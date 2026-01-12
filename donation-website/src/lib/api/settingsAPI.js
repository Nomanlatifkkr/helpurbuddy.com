import api from './api';

/**
 * Normalize backend response
 * Handles:
 * 1) Full API response { success, data }
 * 2) Direct object { banner, socialLinks }
 * 3) Direct string (linkedin URL case)
 */
const normalizeSettings = (responseData) => {
  // Case 1: Proper API response
  if (responseData?.success && responseData?.data) {
    console.log(responseData)
    return responseData.data;
  }

  // Case 2: Direct settings object
  if (responseData?.banner || responseData?.socialLinks) {
    return responseData;
  }

  // Case 3: Direct string (LinkedIn URL)
  if (typeof responseData === 'string') {
    return {
      socialLinks: {
        linkedin: responseData
      }
    };
  }

  return null;
};

export const settingsAPI = {
  // ==============================
  // Get all public settings
  // ==============================
  getPublicSettings: async () => {
    try {
      console.log('📡 [API] GET /settings/public');
      const response = await api.get('/settings/public');
      console.log('📋 Raw response:', response.data);

      const data = normalizeSettings(response.data);

      return {
        success: !!data,
        data,
        message: data ? 'Settings loaded' : 'Invalid response'
      };
    } catch (error) {
      console.error('❌ Settings Error:', error.response?.data || error.message);
      return { success: false, data: null };
    }
  },

  // ==============================
  // Get social links only
  // ==============================
  getSocialLinks: async () => {
    try {
      const response = await api.get('/settings/public');
      const data = normalizeSettings(response.data);

      return {
        success: true,
        data: data?.socialLinks || {},
        message: 'Social links loaded'
      };
    } catch (error) {
      console.error('❌ Social Links Error:', error);
      return { success: false, data: {} };
    }
  },

  // ==============================
  // Get banner only
  // ==============================
  getBanner: async () => {
    try {
      const response = await api.get('/settings/public');
      const data = normalizeSettings(response.data);

      return {
        success: true,
        data: data?.banner || null,
        message: 'Banner loaded'
      };
    } catch (error) {
      console.error('❌ Banner Error:', error);
      return { success: false, data: null };
    }
  }
};

export default settingsAPI;
