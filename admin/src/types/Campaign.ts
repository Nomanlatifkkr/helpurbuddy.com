// src/types/Campaign.ts
export interface DonationOption {
  label: string;
  type: 'fixed' | 'multiple' | 'custom';
  count: number;
  price: number;
  totalAmount: number;
  isDefault: boolean;
  description?: string;
  icon?: string;
  order: number;
}

export interface Package {
  name: string;
  type: string;
  description?: string;
  price: number;
  icon?: string;
  features: string[];
  isActive: boolean;
  requiresUpload: boolean;
  uploadType?: 'image' | 'video' | 'text';
  maxSize?: number;
  allowedFormats?: string[];
  order: number;
}

export interface AddOn {
  name: string;
  description?: string;
  price: number;
  icon?: string;
  image?: string;
  isActive: boolean;
  order: number;
}

export interface Donor {
  name: string;
  amount: number;
  donatedAt: Date;
  anonymous: boolean;
}

export interface CampaignImage {
  url: string;
  publicId: string;
  altText?: string;
  caption?: string;
  order: number;
  isFeatured: boolean;
}

export interface CampaignCategory {
  id: string;
  name: string;
  slug: string;
  icon?: string;
  color?: string;
  description?: string;
  order: number;
  isActive: boolean;
}

export interface CampaignSubCategory {
  name: string;
  slug: string;
  description?: string;
  basePrice: number;
}

export interface CampaignSettings {
  allowCustomAmount: boolean;
  allowMultiplePackages: boolean;
  requireServiceDate: boolean;
  requireParcelName: boolean;
  showQRCode: boolean;
  defaultCountry: string;
  defaultCountryCode: string;
}

export interface Campaign {
  _id: string;
  title: string;
  slug: string;
  category: CampaignCategory;
  subCategory: CampaignSubCategory;
  shortDescription: string;
  longDescription?: string;
  highlights?: string[];
  featuredImage?: {
    url: string;
    publicId: string;
    altText?: string;
  };
  images: CampaignImage[];
  basePrice: number;
  unit: string;
  currency: string;
  packages: Package[];
  addOns: AddOn[];
  targetAmount?: number;
  raisedAmount: number;
  donorCount: number;
  recentDonors: Donor[];
  featured: boolean;
  trending: boolean;
  order: number;
  status: 'draft' | 'active' | 'paused' | 'completed';
  views: number;
  shares: number;
  metaTitle?: string;
  metaDescription?: string;
  keywords: string[];
  createdBy: string;
  updatedBy?: string;
  createdAt: Date;
  updatedAt: Date;
  settings: CampaignSettings;
}

export interface CampaignFormData {
  title: string;
  category: {
    name: string;
    slug?: string;
    icon?: string;
    color?: string;
    description?: string;
    order?: number;
  };
  subCategory: {
    name: string;
    slug?: string;
    description?: string;
    basePrice: number;
  };
  shortDescription: string;
  longDescription?: string;
  highlights?: string[];
  basePrice: number;
  unit?: string;
  targetAmount?: number;
  featured?: boolean;
  trending?: boolean;
  order?: number;
  status: 'draft' | 'active' | 'paused' | 'completed';
  metaTitle?: string;
  metaDescription?: string;
  keywords?: string[];
  packages?: Package[];
  addOns?: AddOn[];
  settings?: CampaignSettings;
  featuredImage?: File;
  images?: File[];
}

export interface CampaignFilters {
  search: string;
  category: string;
  subCategory: string;
  status: string;
  featured: boolean | null;
  trending: boolean | null;
  minPrice?: number;
  maxPrice?: number;
}

export interface CampaignStats {
  totalCampaigns: number;
  activeCampaigns: number;
  totalRaised: number;
  totalDonors: number;
  featuredCampaigns: number;
  trendingCampaigns: number;
}