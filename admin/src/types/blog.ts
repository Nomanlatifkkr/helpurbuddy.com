// types/blog.ts
export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  featuredImage: string;
  author: string;
  authorAvatar: string;
  category: string;
  tags: string[];
  status: 'published' | 'draft' | 'scheduled';
  publishDate: string;
  views: number;
  likes: number;
  comments: number;
  readTime: string;
  seoTitle?: string;
  seoDescription?: string;
  seoKeywords?: string[];
  metaTags?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BlogCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  count: number;
  color: string;
}

export interface BlogTag {
  id: string;
  name: string;
  slug: string;
  count: number;
}