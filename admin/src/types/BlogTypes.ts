export interface BlogImage {
  public_id: string;
  url: string;
  originalName: string;
  alt: string;
  cols: number;
  rows: number;
  accent: string;
  displayOrder: number;
}

export interface BlogStats {
  medicalAid: string;
  familiesHelped: string;
  healthcareCenters: string;
  mealsServed: string;
}

export interface BlogButtonLinks {
  learnMore: string;
  donateNow: string;
  contactUs: string;
}

export interface Blog {
  _id: string;
  title: string;
  slug: string;
  description: string;
  content: string;
  featuredImage?: {
    public_id: string;
    url: string;
    originalName: string;
  };
  mosaicImages: BlogImage[];
  category: string;
  tags: string[];
  author: {
    _id: string;
    name: string;
    email: string;
  };
  isFeatured: boolean;
  isPublished: boolean;
  publishedAt?: string;
  views: number;
  stats: BlogStats;
  buttonLinks: BlogButtonLinks;
  readingTime?: number;
  formattedDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BlogFormData {
  title: string;
  description: string;
  content: string;
  category: string;
  tags: string;
  isFeatured: boolean;
  isPublished: boolean;
  stats: BlogStats;
  buttonLinks: BlogButtonLinks;
  featuredImage?: File;
  mosaicImages: Array<{
    file: File;
    alt: string;
    cols: number;
    rows: number;
    accent: string;
  }>;
}

// For mosaic layout
export const ACCENT_COLORS = [
  'from-orange-100/40 to-orange-200/20',
  'from-blue-100/30 to-blue-200/20',
  'from-green-100/30 to-green-200/20',
  'from-yellow-100/30 to-yellow-200/20',
  'from-purple-100/30 to-purple-200/20',
  'from-cyan-100/30 to-cyan-200/20',
  'from-pink-100/30 to-pink-200/20',
  'from-red-100/30 to-red-200/20',
];

export const CATEGORIES = [
  'impact',
  'partnership',
  'volunteer',
  'success-story',
  'news',
  'featured',
];

export const DEFAULT_STATS: BlogStats = {
  medicalAid: '₹50L+',
  familiesHelped: '15K+',
  healthcareCenters: '3',
  mealsServed: '6M',
};

export const DEFAULT_BUTTON_LINKS: BlogButtonLinks = {
  learnMore: '/corporate',
  donateNow: '/donate',
  contactUs: '/contact',
};