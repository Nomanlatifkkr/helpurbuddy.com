import axiosClient from '../axiosClient'
import type { Blog, BlogFormData} from '../../types/BlogTypes'

// Blog API
export const blogAPI = {
  // Get all blogs
  getAllBlogs: (params?: {
    page?: number;
    limit?: number;
    category?: string;
    featured?: boolean;
    published?: boolean;
    search?: string;
  }) =>
    axiosClient.get<{
      success: boolean;
      message?: string;
      data: Blog[];
      count: number;
      total: number;
      page: number;
      totalPages: number;
    }>('/blogs', { params }),

  // Get single blog by slug
  getBlogBySlug: (slug: string) =>
    axiosClient.get<{
      success: boolean;
      message?: string;
      data: Blog;
    }>(`/blogs/${slug}`),

  // Get featured blog for homepage
  getFeaturedBlog: () =>
    axiosClient.get<{
      success: boolean;
      message?: string;
      data: Blog | null;
    }>('/blogs/featured/homepage'),

  // Get blog categories
  getCategories: () =>
    axiosClient.get<{
      success: boolean;
      message?: string;
      data: string[];
    }>('/blogs/categories'),

  // Create new blog
  createBlog: (formData: FormData) =>
    axiosClient.post<{
      success: boolean;
      message?: string;
      data: Blog;
    }>('/blogs', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }),

  // Update blog
  updateBlog: (id: string, formData: FormData) =>
    axiosClient.put<{
      success: boolean;
      message?: string;
      data: Blog;
    }>(`/blogs/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }),

  // Delete blog
  deleteBlog: (id: string) =>
    axiosClient.delete<{
      success: boolean;
      message?: string;
    }>(`/blogs/${id}`),

  // Upload blog images (separate endpoint if needed)
  uploadBlogImages: (formData: FormData) =>
    axiosClient.post<{
      success: boolean;
      message?: string;
      data: {
        images: Array<{
          public_id: string;
          url: string;
          originalName: string;
        }>;
      };
    }>('/blogs/upload/images', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }),
};