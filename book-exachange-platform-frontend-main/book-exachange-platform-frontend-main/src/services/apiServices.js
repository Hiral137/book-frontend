import api from './api';


export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
  verifyEmail: (token) => api.get(`/auth/verify-email/${token}`),
  resendVerification: () => api.post('/auth/resend-verification'),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token, password) => api.put(`/auth/reset-password/${token}`, { password }),
  changePassword: (data) => api.put('/auth/change-password', data),
  deleteAccount: (password) => api.delete('/auth/delete-account', { data: { password } }),
  googleLogin: () => `${import.meta.env.VITE_API_URL || 'https://book-exchange-platform-backend.onrender.com'}/auth/google`,
};

export const booksAPI = {
  getAll: (params) => api.get('/books', { params }),
  aiSearch: (q, params) => api.get('/books/ai-search', { params: { q, ...params } }),
  getById: (id) => api.get(`/books/${id}`),
  create: (formData) => api.post('/books', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update: (id, formData) => api.put(`/books/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  delete: (id) => api.delete(`/books/${id}`),
  getMyListings: () => api.get('/books/my-listings'),
  getPriceSuggestion: (data) => api.post('/books/price-suggestion', data),
  scanBook: (formData) => api.post('/books/scan', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
};

export const ordersAPI = {
  create: (data) => api.post('/orders', data),
  verifyPayment: (data) => api.post('/orders/verify-payment', data),
  getAll: (params) => api.get('/orders', { params }),
  getById: (id) => api.get(`/orders/${id}`),
  updateStatus: (id, data) => api.put(`/orders/${id}/status`, data),
  cancel: (id, reason) => api.put(`/orders/${id}/cancel`, { reason }),
  getPaymentHistory: () => api.get('/orders/payments/history'),
};

export const wishlistAPI = {
  get: () => api.get('/wishlist'),
  add: (bookId) => api.post('/wishlist', { bookId }),
  remove: (bookId) => api.delete(`/wishlist/${bookId}`),
  toggleAlert: (bookId) => api.put(`/wishlist/${bookId}/price-alert`),
  check: (bookId) => api.get(`/wishlist/check/${bookId}`),
};

export const exchangeAPI = {
  create: (data) => api.post('/exchanges', data),
  getAll: (params) => api.get('/exchanges', { params }),
  respond: (id, data) => api.put(`/exchanges/${id}/respond`, data),
  complete: (id) => api.put(`/exchanges/${id}/complete`),
  cancel: (id) => api.put(`/exchanges/${id}/cancel`),
};

export const chatAPI = {
  getAll: () => api.get('/chats'),
  getMessages: (id) => api.get(`/chats/${id}/messages`),
  sendMessage: (id, data) => {
    if (data instanceof FormData) {
      return api.post(`/chats/${id}/messages`, data, { headers: { 'Content-Type': 'multipart/form-data' } });
    }
    return api.post(`/chats/${id}/messages`, data);
  },
  startWithSeller: (bookId, message) => api.post(`/chats/book/${bookId}`, { message }),
  create: (data) => api.post('/chats', data),
};

export const notificationsAPI = {
  getAll: (params) => api.get('/notifications', { params }),
  markRead: (id) => api.put(`/notifications/${id}/read`),
  markAllRead: () => api.put('/notifications/read-all'),
  getUnreadCount: () => api.get('/notifications/unread-count'),
  delete: (id) => api.delete(`/notifications/${id}`),
};

export const reviewsAPI = {
  create: (data) => api.post('/reviews', data),
  getSellerReviews: (sellerId, params) => api.get(`/reviews/seller/${sellerId}`, { params }),
  getMyReviews: () => api.get('/reviews/my-reviews'),
};

export const miscAPI = {
  getColleges: (params) => api.get('/colleges', { params }),
  getCategories: () => api.get('/categories'),
  getBundles: (params) => api.get('/bundles', { params }),
  getBundle: (id) => api.get(`/bundles/${id}`),
  createBundle: (data) => api.post('/bundles', data),
  getCollegeMarketplace: (collegeId, branch, semester, params) =>
    api.get(`/marketplace/${collegeId}/${branch}/${semester}`, { params }),
  createReport: (data) => api.post('/reports', data),
};

export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard'),
  getAnalytics: () => api.get('/admin/analytics'),
  getUsers: (params) => api.get('/admin/users', { params }),
  suspendUser: (id, reason) => api.put(`/admin/users/${id}/suspend`, { reason }),
  unsuspendUser: (id) => api.put(`/admin/users/${id}/unsuspend`),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  getPendingBooks: () => api.get('/admin/books/pending'),
  approveBook: (id) => api.put(`/books/${id}/approve`),
  rejectBook: (id, reason) => api.put(`/books/${id}/reject`, { reason }),
  getReports: (params) => api.get('/admin/reports', { params }),
  resolveReport: (id, data) => api.put(`/admin/reports/${id}/resolve`, data),
  getTransactions: () => api.get('/admin/transactions'),
};

export const usersAPI = {
  getProfile: (id) => api.get(`/users/profile/${id}`),
  updateProfile: (data) => api.put('/users/profile', data),
  uploadPhoto: (formData) => api.post('/users/profile/photo', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  getSellerStats: (id) => api.get(`/users/${id}/stats`),
};
