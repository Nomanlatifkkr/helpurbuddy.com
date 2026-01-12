import axiosClient from '../axiosClient';
import type { Ticket, BugReport, ContactMessage } from '../../types/NotifactionType';

// Ticket API
export const ticketAPI = {
  getAllTickets: (params?: any) =>
    axiosClient.get<{ 
      success: boolean; 
      message?: string; 
      data: Ticket[]; 
      count: number; 
      total: number; 
      page: number; 
      totalPages: number 
    }>('/Ticket', { params }),

  getTicketById: (id: string) =>
    axiosClient.get<{ 
      success: boolean; 
      message?: string; 
      data: Ticket 
    }>(`/Ticket/${id}`),

  updateTicketStatus: (id: string, status: string) =>
    axiosClient.put<{ 
      success: boolean; 
      message?: string; 
      data: Ticket 
    }>(`/Ticket/${id}/status`, { status }),

  addComment: (id: string, comment: string) =>
    axiosClient.post<{ 
      success: boolean; 
      message?: string; 
      data: { 
        comments: any[]; 
        lastComment: any 
      } 
    }>(`/Ticket/${id}/comments`, { comment }),

  deleteTicket: (id: string) =>
    axiosClient.delete<{ 
      success: boolean; 
      message?: string 
    }>(`/Ticket/${id}`),

  // UPDATED: For Cloudinary - now uses publicId instead of filename
  downloadAttachment: (publicId: string) =>
    axiosClient.get(`/Ticket/download/${publicId}`),

  deleteAttachment: (ticketId: string, publicId: string) =>
    axiosClient.delete<{ 
      success: boolean; 
      message?: string; 
      data: { attachments: any[] } 
    }>(`/Ticket/${ticketId}/attachments/${publicId}`),
};

// Bug Report API
export const bugAPI = {
  getAllBugs: (params?: any) =>
    axiosClient.get<{ 
      success: boolean; 
      message?: string; 
      data: BugReport[]; 
      count: number 
    }>('/bug', { params }),

  getBugById: (id: string) =>
    axiosClient.get<{ 
      success: boolean; 
      message?: string; 
      data: BugReport 
    }>(`/bug/${id}`),

  updateBugStatus: (id: string, status: string) =>
    axiosClient.put<{ 
      success: boolean; 
      message?: string; 
      data: BugReport 
    }>(`/bug/${id}/status`, { status }),

  addComment: (id: string, comment: string) =>
    axiosClient.post<{ 
      success: boolean; 
      message?: string; 
      data: BugReport 
    }>(`/bug/${id}/comments`, { comment }),

  deleteBug: (id: string) =>
    axiosClient.delete<{ 
      success: boolean; 
      message?: string 
    }>(`/bug/${id}`),

  // UPDATED: For Cloudinary - now uses publicId instead of filename
  downloadAttachment: (publicId: string) =>
    axiosClient.get(`/bug/download/${publicId}`),
};

// Contact Message API
export const contactAPI = {
  getAllContacts: (params?: any) =>
    axiosClient.get<{ 
      success: boolean; 
      message?: string; 
      data: ContactMessage[]; 
      count: number 
    }>('/contact', { params }),

  deleteContact: (id: string) =>
    axiosClient.delete<{ 
      success: boolean; 
      message?: string 
    }>(`/contact/${id}`),

  updateContactStatus: (id: string, status: string) =>
    axiosClient.put<{ 
      success: boolean; 
      message?: string; 
      data: ContactMessage 
    }>(`/contact/${id}/status`, { status }),
};