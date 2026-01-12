import axiosClient from '../axiosClient';

// Types based on simplified backend model
export interface BannerSettings {
  image?: {
    publicId: string;
    url: string;
  };
  video?: {
    publicId: string;
    url: string;
    format: string;
    duration: number;
  };
  externalVideoUrl?: string;
  title: string;
  description: string;
  altText: string;
  isActive: boolean;
  mediaType: 'image' | 'uploaded-video' | 'external-video';
}

export interface SocialLinksSettings {
  facebook: string;
  twitter: string;
  instagram: string;
  linkedin: string;
  youtube: string;
}

export interface SEOSettings {
  metaTitle: string;
  metaDescription: string;
  metaKeywords: string;
  googleAnalyticsId: string;
}

export interface SettingsData {
  _id: string;
  banner: BannerSettings;
  socialLinks: SocialLinksSettings;
  seo: SEOSettings;
  updatedBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PublicSettings {
  banner: BannerSettings;
  socialLinks: SocialLinksSettings;
}

// Settings API
export const settingsAPI = {
  // Get all settings (admin only)
  getSettings: () =>
    axiosClient.get<{ 
      success: boolean; 
      message?: string; 
      data: SettingsData 
    }>('/settings'),

  // Get specific settings section
  getSettingsSection: (section: string) =>
    axiosClient.get<{ 
      success: boolean; 
      message?: string; 
      data: any 
    }>(`/settings/section/${section}`),

  // Get public settings (for frontend website)
  getPublicSettings: () =>
    axiosClient.get<{ 
      success: boolean; 
      message?: string; 
      data: PublicSettings 
    }>('/settings/public'),

  // Update banner (with video support)
  updateBanner: (data: FormData) =>
    axiosClient.put<{ 
      success: boolean; 
      message?: string; 
      data: BannerSettings 
    }>(
      '/settings/banner',
      data,
      { 
        headers: { 
          'Content-Type': 'multipart/form-data' 
        } 
      }
    ),

  // Update social links
  updateSocialLinks: (data: SocialLinksSettings) =>
    axiosClient.put<{ 
      success: boolean; 
      message?: string; 
      data: SocialLinksSettings 
    }>('/settings/social-links', data),

  // Update SEO settings
  updateSEOSettings: (data: SEOSettings) =>
    axiosClient.put<{ 
      success: boolean; 
      message?: string; 
      data: SEOSettings 
    }>('/settings/seo', data),

  // Update all settings
  updateAllSettings: (data: FormData) =>
    axiosClient.put<{ 
      success: boolean; 
      message?: string; 
      data: SettingsData 
    }>(
      '/settings/all',
      data,
      { 
        headers: { 
          'Content-Type': 'multipart/form-data' 
        } 
      }
    ),

  // Reset to defaults
  resetSettings: () =>
    axiosClient.delete<{ 
      success: boolean; 
      message?: string; 
      data: SettingsData 
    }>('/settings/reset'),
};

export default settingsAPI;