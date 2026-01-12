export interface CampaignDonation {
  _id: string;
  trackingId: string;
  userId: string;
  userName: string;
  userEmail: string;
  userPhone?: string;
  campaignId: string;
  campaignTitle: string;
  campaignSlug: string;
  baseAmount: number;
  count: number;
  totalAmount: number;
  selectedPackages: Array<{
    packageId: string;
    packageName: string;
    packagePrice: number;
    mediaType: string;
    description: string;
    quantity: number;
    requiresUpload: boolean;
    userMediaUploaded: boolean;
  }>;
  selectedAddons: Array<{
    addonId: string;
    name: string;
    price: number;
    description: string;
  }>;
  parcelName: string;
  serviceDate: Date;
  instagramHandle?: string;
  customMessage?: string;
  razorpayOrderId: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
  paymentDate?: Date;
  currentStatus: string;
  isAnonymous: boolean;
  beneficiary?: {
    name: string;
    location: string;
    contact?: string;
    details?: string;
    assignedDate: Date;
  };
  assignedTo?: string;
  priority?: 'low' | 'medium' | 'high';
  adminNotes?: string;
  mediaRequirements: {
    requiresImage: boolean;
    requiresVideo: boolean;
    requiresCertificate: boolean;
    userUploadRequired: boolean;
  };
  mediaUploadProgress: {
    images: number;
    videos: number;
    certificates: number;
    userUploads: number;
  };
  uploadedMedia: Array<{
    _id: string;
    type: 'image' | 'video' | 'certificate';
    url: string;
    publicId: string;
    thumbnailUrl?: string;
    caption?: string;
    uploadedAt: Date;
    uploadedBy: string;
    uploadedByUser: boolean;
    size: number;
    format: string;
    isRequired?: boolean;
  }>;
  trackingHistory: Array<{
    _id: string;
    step: number;
    status: string;
    description: string;
    updatedBy: string;
    date: Date;
  }>;
  emailSent: boolean;
  isCompleted: boolean;
  completionDate?: Date;
  deviceInfo?: string;
  ipAddress?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CampaignDonationsListResponse {
  success: boolean;
  donations: CampaignDonation[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
  stats?: {
    totalDonations: number;
    totalAmount: number;
    pendingDonations: number;
    completedDonations: number;
    awaitingUserUpload: number;
  };
}

export interface AnalyticsResponse {
  success: boolean;
  analytics: {
    today: {
      count: number;
      amount: number;
    };
    yesterday: {
      count: number;
      amount: number;
    };
    thisMonth: {
      count: number;
      amount: number;
    };
    lastMonth: {
      count: number;
      amount: number;
    };
    total: {
      count: number;
      amount: number;
    };
    statusCounts: Record<string, number>;
    topCampaigns: Array<{
      _id: string;
      count: number;
      amount: number;
    }>;
    packageDistribution: Array<{
      _id: string;
      count: number;
      totalAmount: number;
    }>;
  };
}

export interface DashboardStats {
  total: {
    count: number;
    amount: number;
  };
  today: number;
  activeCampaigns: number;
  statusDistribution: Record<string, number>;
  topCampaigns: Array<{
    _id: string;
    count: number;
    amount: number;
  }>;
  recentDonations: Array<{
    trackingId: string;
    userName: string;
    totalAmount: number;
    currentStatus: string;
    createdAt: Date;
    campaignId?: {
      title: string;
    };
  }>;
}

export interface UpdateStatusRequest {
  status: string;
  description?: string;
  notes?: string;
}

export interface UpdateStatusResponse {
  success: boolean;
  message: string;
  donation: {
    id: string;
    trackingId: string;
    currentStatus: string;
    trackingHistory: any[];
    updatedAt: Date;
  };
}

export interface AssignBeneficiaryRequest {
  name: string;
  location: string;
  contact?: string;
  details?: string;
}

export interface UpdateAssignmentRequest {
  assignedTo?: string;
  priority?: 'low' | 'medium' | 'high';
  adminNotes?: string;
}

export interface EmailNotificationRequest {
  subject: string;
  message: string;
  type?: 'status_update' | 'media_upload' | 'beneficiary_assigned' | 'custom';
}

export interface BulkUpdateRequest {
  ids: string[];
  status: string;
}

export interface Filters {
  search?: string;
  status?: string;
  paymentStatus?: string;
  startDate?: string;
  endDate?: string;
  campaignId?: string;
  mediaRequired?: string;
  page?: number;
  limit?: number;
}

// Response interfaces for service methods
export interface CampaignDonationsResponse {
  success: boolean;
  donations: CampaignDonation[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
  stats?: {
    totalDonations: number;
    totalAmount: number;
    pendingDonations: number;
    completedDonations: number;
    awaitingUserUpload: number;
  };
}

// Additional interfaces for complete coverage
export interface UploadMediaResponse {
  success: boolean;
  message: string;
  media: {
    type: 'image' | 'video' | 'certificate';
    url: string;
    caption?: string;
    uploadedByUser?: boolean;
    isRequired?: boolean;
  };
  donation: {
    id: string;
    trackingId: string;
    currentStatus: string;
    mediaUploadProgress: {
      images: number;
      videos: number;
      certificates: number;
      userUploads: number;
    };
    uploadedMediaCount: number;
  };
}

export interface DeleteMediaResponse {
  success: boolean;
  message: string;
  mediaType: string;
}

export interface BulkUpdateResponse {
  success: boolean;
  message: string;
  updatedCount: number;
}

export interface EmailResponse {
  success: boolean;
  message: string;
}

export interface ExportResponse {
  success: boolean;
  message: string;
}

// Form value interfaces for components
export interface UpdateStatusFormValues {
  status: string;
  description: string;
  notes?: string;
}

export interface AssignBeneficiaryFormValues {
  name: string;
  location: string;
  contact?: string;
  details?: string;
}

export interface UploadMediaFormValues {
  mediaType: 'image' | 'video' | 'certificate';
  file: File;
  caption?: string;
}

export interface SendEmailFormValues {
  type: 'status_update' | 'media_upload' | 'beneficiary_assigned' | 'custom';
  subject: string;
  message: string;
}

export interface BulkUpdateFormValues {
  status: string;
}

// Status types for type safety
export type DonationStatus = 
  | 'Donation Placed'
  | 'Payment Completed'
  | 'Campaign Processing'
  | 'Media Uploaded'
  | 'Transferred to Beneficiary'
  | 'Donation Completed';

export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';
export type MediaType = 'image' | 'video' | 'certificate';
export type PriorityLevel = 'low' | 'medium' | 'high';
export type EmailType = 'status_update' | 'media_upload' | 'beneficiary_assigned' | 'custom';

// Table data interface
export interface CampaignDonationTableData extends CampaignDonation {
  key: string; // For Ant Design table
}

// Filter options interface
export interface FilterOptions {
  statusOptions: Array<{ label: string; value: string }>;
  paymentStatusOptions: Array<{ label: string; value: PaymentStatus }>;
  mediaRequiredOptions: Array<{ label: string; value: string }>;
  priorityOptions: Array<{ label: string; value: PriorityLevel }>;
}

// Stats summary interface
export interface StatsSummary {
  totalDonations: number;
  successfulDonations: number;
  totalDonated: number;
  pendingDonations: number;
  campaignsSupported: number;
}