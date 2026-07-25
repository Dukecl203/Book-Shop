import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  if (config.data instanceof FormData) {
    delete config.headers['Content-Type'];
  }
  return config;
});

api.interceptors.response.use(
  (r) => r,
  (err) => {
    const isLoginRequest = err.config?.url?.includes('/auth/login');
    if (err.response?.status === 401 && !isLoginRequest) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export const auth = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (data) => api.post('/auth/register', data),
  me: () => api.get('/auth/me'),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token, password) => api.post('/auth/reset-password', { token, password }),
};

export const books = {
  list: (params) => api.get('/books', { params }),
  get: (id) => api.get(`/books/${id}`),
  featured: () => api.get('/books/featured'),
  bestsellers: () => api.get('/books/bestsellers'),
  similar: (id) => api.get(`/books/similar/${id}`),
};

export const categories = {
  list: () => api.get('/categories'),
  tree: () => api.get('/categories/tree'),
};

export const orders = {
  list: () => api.get('/orders'),
  get: (id) => api.get(`/orders/${id}`),
  create: (data) => api.post('/orders', data),
  createSalerOrder: (data) => api.post('/orders/saler-order', data),
};

export const saler = {
  myBooks: () => api.get('/saler/books'),
  createBook: (data) => api.post('/saler/books', data),
};

export const reviews = {
  byBook: (bookId) => api.get(`/reviews/book/${bookId}`),
  create: (data) => api.post('/reviews', data),
  mine: () => api.get('/reviews/me'),
  update: (id, data) => api.put(`/reviews/${id}`, data),
};

export const users = {
  updateProfile: (data) => api.put('/users/profile', data),
  changePassword: (currentPassword, newPassword) => api.put('/users/change-password', { currentPassword, newPassword }),
};

export const favorites = {
  list: () => api.get('/favorites'),
  add: (bookId) => api.post(`/favorites/${bookId}`),
  remove: (bookId) => api.delete(`/favorites/${bookId}`),
  ids: () => api.get('/favorites/ids'),
};

export const admin = {
  dashboard: () => api.get('/admin/dashboard'),
  books: {
    list: (params) => api.get('/admin/books', { params }),
    create: (data) => api.post('/admin/books', data),
    update: (id, data) => api.put(`/admin/books/${id}`, data),
    delete: (id) => api.delete(`/admin/books/${id}`),
    uploadCover: (file, bookId = null) => {
      const fd = new FormData();
      fd.append('cover', file);
      if (bookId) fd.append('ref_id', bookId);
      return api.post('/admin/books/upload-cover', fd);
    },
  },
  categories: {
    list: () => api.get('/admin/categories'),
    create: (data) => api.post('/admin/categories', data),
    update: (id, data) => api.put(`/admin/categories/${id}`, data),
    delete: (id) => api.delete(`/admin/categories/${id}`),
  },
  publishers: {
    list: () => api.get('/admin/publishers'),
    create: (data) => api.post('/admin/publishers', data),
    update: (id, data) => api.put(`/admin/publishers/${id}`, data),
    delete: (id) => api.delete(`/admin/publishers/${id}`),
  },
  authors: {
    list: () => api.get('/admin/authors'),
    create: (data) => api.post('/admin/authors', data),
    update: (id, data) => api.put(`/admin/authors/${id}`, data),
    delete: (id) => api.delete(`/admin/authors/${id}`),
  },
  orders: {
    list: (params) => api.get('/admin/orders', { params }),
    updateStatus: (id, status) => api.patch(`/admin/orders/${id}/status`, { status }),
  },
  users: { 
    list: () => api.get('/admin/users'),
    create: (data) => api.post('/admin/users', data),
    updateRole: (id, role) => api.patch(`/admin/users/${id}/role`, { role }),
  },
  salers: { list: () => api.get('/admin/salers') },
  analytics: {
    salesBySaler: (params) => api.get('/admin/sales-analytics', { params }),
  },
  suppliers: {
    list: () => api.get('/admin/suppliers'),
    create: (data) => api.post('/admin/suppliers', data),
    update: (id, data) => api.put(`/admin/suppliers/${id}`, data),
    delete: (id) => api.delete(`/admin/suppliers/${id}`),
  },
  bookSupplies: {
    list: () => api.get('/admin/book-supplies'),
    create: (data) => api.post('/admin/book-supplies', data),
  },
  images: {
    upload: (file, refType = 'other', refId = null) => {
      const fd = new FormData();
      fd.append('image', file);
      if (refType) fd.append('ref_type', refType);
      if (refId) fd.append('ref_id', refId);
      return api.post('/admin/images/upload', fd);
    },
  },
};

export default api;
