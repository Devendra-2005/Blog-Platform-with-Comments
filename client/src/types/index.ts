export interface User {
  _id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  profileImage: string;
  bio: string;
  bookmarks?: string[];
  createdAt: string;
  updatedAt?: string;
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  description: string;
  color: string;
  icon: string;
  createdAt: string;
}

export interface Blog {
  _id: string;
  title: string;
  subtitle: string;
  slug: string;
  coverImage: string;
  content: string;
  category: Category | string;
  tags: string[];
  author: User | string;
  status: 'draft' | 'published';
  viewsCount: number;
  readingTime: number;
  createdAt: string;
  updatedAt: string;
}

export interface Comment {
  _id: string;
  blog: string;
  author: User;
  content: string;
  parentComment?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Pagination {
  total: number;
  page: number;
  pages: number;
  limit: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  [key: string]: any;
}
