import axiosClient from '../axiosClient';

export interface GalleryItem {
  _id: string;
  title: string;
  description: string;
  category: string;
  imageUrl: string;
  publicId: string;
  createdAt: string;
  updatedAt: string;
}

export interface GalleryResponse {
  success: boolean;
  count: number;
  gallery: GalleryItem[];
  message?: string;
}

export interface CreateGalleryData {
  title: string;
  description: string;
  category: string;
  image: File;
}

export interface UpdateGalleryData {
  title?: string;
  description?: string;
  category?: string;
  image?: File;
}

export const galleryAPI = {
  // Get all gallery items (public)
  getAllGallery: (category?: string, search?: string) =>
    axiosClient.get<GalleryResponse>('/gallery', {
      params: {
        category: category || undefined,
        search: search || undefined
      }
    }),

  // Get categories (public)
  getCategories: () =>
    axiosClient.get<{ success: boolean; categories: string[] }>('/gallery/categories'),

  // Get single gallery item (public)
  getGalleryItem: (id: string) =>
    axiosClient.get<{ success: boolean; gallery: GalleryItem; message?: string }>(`/gallery/${id}`),

  // Create gallery item (admin only)
  createGalleryItem: (data: CreateGalleryData) => {
    const formData = new FormData();
    formData.append('title', data.title);
    formData.append('description', data.description);
    formData.append('category', data.category);
    formData.append('image', data.image);

    return axiosClient.post<{ 
      success: boolean; 
      gallery: GalleryItem; 
      message?: string 
    }>('/gallery', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },

  // Update gallery item (admin only)
  updateGalleryItem: (id: string, data: UpdateGalleryData) => {
    const formData = new FormData();
    if (data.title) formData.append('title', data.title);
    if (data.description) formData.append('description', data.description);
    if (data.category) formData.append('category', data.category);
    if (data.image) formData.append('image', data.image);

    return axiosClient.put<{ 
      success: boolean; 
      gallery: GalleryItem; 
      message?: string 
    }>(`/gallery/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },

  // Delete gallery item (admin only)
  deleteGalleryItem: (id: string) =>
    axiosClient.delete<{ success: boolean; message: string }>(`/gallery/${id}`),
};