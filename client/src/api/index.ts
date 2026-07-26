import { api } from './axios';

export const authApi = {
  login: (credentials: any) => api.post('/auth/login', credentials),
  register: (userData: any) => api.post('/auth/register', userData),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data: any) => api.put('/auth/profile', data),
  changePassword: (data: any) => api.put('/auth/change-password', data),
  forgotPassword: (email: string) => api.post('/auth/forgot-password', { email }),
  resetPassword: (data: any) => api.post('/auth/reset-password', data),
};

export const blogApi = {
  getBlogs: (params?: any) => api.get('/blogs', { params }),
  getBlogByIdOrSlug: (idOrSlug: string) => api.get(`/blogs/${idOrSlug}`),
  getMyBlogs: () => api.get('/blogs/my-blogs'),
  createBlog: (data: any) => api.post('/blogs', data),
  updateBlog: (id: string, data: any) => api.put(`/blogs/${id}`, data),
  deleteBlog: (id: string) => api.delete(`/blogs/${id}`),
  toggleBookmark: (blogId: string) => api.post('/blogs/bookmark', { blogId }),
};

export const commentApi = {
  getComments: (blogId: string) => api.get(`/comments/blog/${blogId}`),
  addComment: (data: { blogId: string; content: string; parentCommentId?: string }) =>
    api.post('/comments', data),
  updateComment: (id: string, content: string) => api.put(`/comments/${id}`, { content }),
  deleteComment: (id: string) => api.delete(`/comments/${id}`),
};

export const categoryApi = {
  getCategories: () => api.get('/categories'),
  createCategory: (data: any) => api.post('/categories', data),
  updateCategory: (id: string, data: any) => api.put(`/categories/${id}`, data),
  deleteCategory: (id: string) => api.delete(`/categories/${id}`),
};

export const adminApi = {
  getStats: () => api.get('/admin/stats'),
  getUsers: () => api.get('/admin/users'),
  updateUserRole: (userId: string, role: string) => api.put(`/admin/users/${userId}/role`, { role }),
};
