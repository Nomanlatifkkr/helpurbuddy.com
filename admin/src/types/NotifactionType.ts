// Common types
export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  count?: number;
  total?: number;
  page?: number;
  totalPages?: number;
}

// Ticket types with Cloudinary
export interface Ticket {
  _id: string;
  id: string;
  referenceNumber: string;
  createdBy: {
    _id: string;
    name: string;
    email: string;
    phone?: string;
  };
  queue: string;
  summary: string;
  description: string;
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  priority?: 'low' | 'medium' | 'high' | 'critical';
  attachments: Array<{
    publicId: string;
    url: string;
    originalName: string;
    size: number;
    mimetype: string;
    uploadedAt: string;
  }>;
  adminComments: Array<{
    _id?: string;
    comment: string;
    commentedBy: {
      _id: string;
      name: string;
    };
    createdAt: string;
  }>;
  createdAt: string;
  updatedAt: string;
}

export interface TicketStats {
  total: number;
  open: number;
  inProgress: number;
  resolved: number;
  closed: number;
  byQueue: {
    'Donor Support': number;
    'Technical Support': number;
    'Billing Support': number;
    'Other': number;
  };
}

// Bug Report types with Cloudinary
export interface BugReport {
  _id: string;
  id: string;
  referenceNumber: string;
  reportedBy: {
    _id: string;
    name: string;
    email: string;
    phone?: string;
  };
  title: string;
  description: string;
  status: 'pending' | 'in_progress' | 'resolved' | 'closed';
  attachments: Array<{
    publicId: string;
    url: string;
    originalName: string;
    size: number;
    mimetype: string;
    uploadedBy: string;
  }>;
  adminComments: Array<{
    _id?: string;
    comment: string;
    commentedBy: {
      _id: string;
      name: string;
    };
    createdAt: string;
  }>;
  createdAt: string;
  updatedAt: string;
}

export interface BugStats {
  total: number;
  pending: number;
  inProgress: number;
  resolved: number;
  closed: number;
}

// Contact Message types
export interface ContactMessage {
  _id: string;
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  message: string;
  consent: boolean;
  recaptchaToken: string;
  status: 'new' | 'read' | 'replied' | 'archived';
  createdAt: string;
  updatedAt: string;
}

export interface ContactStats {
  total: number;
  new: number;
  read: number;
  replied: number;
  archived: number;
}

// Combined types for the unified page
export type SupportItem = Ticket | BugReport | ContactMessage;
export type SupportType = 'tickets' | 'bugs' | 'contacts';