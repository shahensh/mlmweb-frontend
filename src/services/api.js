import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Request interceptor for auth tokens
api.interceptors.request.use((config) => {
  // Check if it's an admin endpoint
  const isAdminEndpoint = config.url.includes('/admin/');
  
  const token = isAdminEndpoint 
    ? localStorage.getItem('adminToken')
    : localStorage.getItem('token');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  } else if (isAdminEndpoint) {
    console.error('Admin token missing for admin endpoint');
    // You might want to redirect to login here
  }

  return config;
}, (error) => {
  return Promise.reject(error);
});

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    // Handle token expiration
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.removeItem('adminToken');
      localStorage.removeItem('admin');
      window.location.href = '/login';
    }
    
    // Handle network errors
    if (!error.response) {
      console.error('Network error:', error);
      return Promise.reject({ message: 'Network error. Please check your connection.' });
    }
    
    return Promise.reject(error);
  }
);

// Authentication API
export const auth = {
  login: async (email, password, role) => {
    try {
      const response = await api.post('/api/auth/login', { email, password, role });
      if (response.data.token) {
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
      }
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  register: async (userData) => {
    try {
      const response = await api.post('/api/auth/signup', userData);
      if (response.data.token) {
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
      }
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  getCurrentUser: async () => {
    try {
      const response = await api.get('/api/users/profile');
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  isAuthenticated: () => {
    return !!localStorage.getItem('token');
  },

  forgotPassword: async (email) => {
    try {
      const response = await api.post('/api/auth/forgot-password', { email });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  resetPassword: async (token, password, confirmPassword) => {
    try {
      const response = await api.post(`/api/auth/reset-password/${token}`, { 
        password, 
        confirmPassword 
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },
};

// Tickets API
export const tickets = {
  create: async (formData) => {
    try {
      const response = await api.post('/api/tickets', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  getMyTickets: async (params = {}) => {
    try {
      const response = await api.get('/api/tickets/my-tickets', { params });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  getTicket: async (id) => {
    try {
      const response = await api.get(`/api/tickets/${id}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      });
      return response.data;
    } catch (error) {
      console.error('API Error fetching ticket:', error);
      throw error.response?.data || error;
    }
  },

  respondToTicket: async (id, formData) => {
    try {
      const response = await api.post(`/api/tickets/${id}/respond`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  updateStatus: async (id, status) => {
    try {
      const response = await api.patch(`/api/tickets/${id}/status`, { status });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  assign: async (id, adminId) => {
    try {
      const response = await api.patch(`/api/tickets/${id}/assign`, { adminId });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  updatePriority: async (id, priority) => {
    try {
      const response = await api.patch(`/api/tickets/${id}/priority`, { priority });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  rateTicket: async (id, rating) => {
    try {
      const response = await api.patch(`/api/tickets/${id}/rate`, { rating });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },
};

// Admin API
export const admin = {
  auth: {
    login: async (email, password) => {
      try {
        const response = await api.post('/api/admin/auth/login', { email, password });
        if (response.data.token) {
          localStorage.setItem('adminToken', response.data.token);
          localStorage.setItem('admin', JSON.stringify(response.data.admin));
        }
        return response.data;
      } catch (error) {
        throw error.response?.data || error;
      }
    },

    logout: () => {
      localStorage.removeItem('adminToken');
      localStorage.removeItem('admin');
    },

    getCurrentAdmin: async () => {
      try {
        const response = await api.get('/api/admin/profile');
        return response.data;
      } catch (error) {
        throw error.response?.data || error;
      }
    },
  },

  users: {
    getAll: async () => {
      try {
        const response = await api.get('/api/admin/users');
        return response.data;
      } catch (error) {
        throw error.response?.data || error;
      }
    },

    getById: async (id) => {
      try {
        const response = await api.get(`/api/admin/users/${id}`);
        return response.data;
      } catch (error) {
        throw error.response?.data || error;
      }
    },
  },

  tickets: {
    getAll: async (params = {}) => {
      try {
        const response = await api.get('/api/tickets/admin', { params });
        return response.data;
      } catch (error) {
        throw error.response?.data || error;
      }
    },
  
    getById: async (id) => {
      try {
        const response = await api.get(`/api/tickets/admin/${id}`);
        return response.data;
      } catch (error) {
        throw error.response?.data || error;
      }
    },

    updateStatus: async (id, status) => {
      try {
        const response = await api.patch(`/api/tickets/${id}/status`, { status });
        return response.data;
      } catch (error) {
        throw error.response?.data || error;
      }
    },

    assign: async (id, adminId) => {
      try {
        const response = await api.patch(`/api/tickets/${id}/assign`, { adminId });
        return response.data;
      } catch (error) {
        throw error.response?.data || error;
      }
    },

    updatePriority: async (id, priority) => {
      try {
        const response = await api.patch(`/api/tickets/${id}/priority`, { priority });
        return response.data;
      } catch (error) {
        throw error.response?.data || error;
      }
    },

    respond: async (id, formData) => {
      try {
        const response = await api.post(`/api/tickets/${id}/respond`, formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });
        return response.data;
      } catch (error) {
        throw error.response?.data || error;
      }
    },

    getStats: async () => {
      try {
        const response = await api.get('/api/tickets/stats/overview');
        return response.data;
      } catch (error) {
        throw error.response?.data || error;
      }
    }
  },

  profile: {
    getProfile: async () => {
      try {
        const response = await api.get('/api/admin/profile');
        return response.data;
      } catch (error) {
        throw error.response?.data || error;
      }
    },

    updateProfile: async (profileData) => {
      try {
        const response = await api.put('/api/admin/profile', profileData);
        return response.data;
      } catch (error) {
        throw error.response?.data || error;
      }
    },

    uploadProfilePhoto: async (file) => {
      try {
        const formData = new FormData();
        formData.append('photo', file);
        const response = await api.post('/api/admin/profile/photo', formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });
        return response.data;
      } catch (error) {
        throw error.response?.data || error;
      }
    },

    changePassword: async ({ currentPassword, newPassword }) => {
      try {
        const response = await api.put('/api/admin/password', { 
          currentPassword, 
          newPassword 
        });
        return response.data;
      } catch (error) {
        throw error.response?.data || error;
      }
    },
  },
};

// Products API
export const products = {
  getAll: async (params = {}) => {
    try {
      const response = await api.get('/api/products', { params });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  getAllAdmin: async () => {
    try {
      const response = await api.get('/api/products/admin/all');
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  getById: async (id) => {
    try {
      const response = await api.get(`/api/products/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },
};

// Orders API
export const orders = {
  create: async (orderData) => {
    try {
      const response = await api.post('/api/orders', orderData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  getUserOrders: async () => {
    try {
      const response = await api.get('/api/orders/my-orders');
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  getById: async (id) => {
    try {
      const response = await api.get(`/api/orders/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  getAll: async (params = {}) => {
    try {
      const response = await api.get('/api/orders', { params });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  getAllAdmin: async () => {
    try {
      const response = await api.get('/api/orders/admin/all');
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },
};

// Content API
export const content = {
  getAll: async (params = {}) => {
    try {
      const response = await api.get('/api/content', { params });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  getById: async (id) => {
    try {
      const response = await api.get(`/api/content/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  create: async (contentData) => {
    try {
      const response = await api.post('/api/content', contentData, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('adminToken')}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  update: async (id, contentData) => {
    try {
      const response = await api.put(`/api/content/${id}`, contentData, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('adminToken')}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  delete: async (id) => {
    try {
      const response = await api.delete(`/api/content/${id}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('adminToken')}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },
};

// FAQ API
export const faq = {
  getAll: async () => {
    try {
      const response = await api.get('/api/faq');
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },
  create: async (faqData) => {
    try {
      const response = await api.post('/api/faq', faqData, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('adminToken')}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },
};

// Q&A API
export const qna = {
  getAll: async () => {
    try {
      const response = await api.get('/api/qna');
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  askQuestion: async (question) => {
    try {
      const response = await api.post('/api/qna', { question });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  answerQuestion: async (id, answer) => {
    try {
      const response = await api.put(`/api/qna/${id}/answer`, { answer }, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('adminToken')}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },
};

// News API
export const news = {
  getAll: async (params = {}) => {
    try {
      const response = await api.get('/api/news', { params });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },
  getAllAdmin: async (params = {}) => {
    try {
      const response = await api.get('/api/news/admin/all', {
        params,
        headers: {
          Authorization: `Bearer ${localStorage.getItem('adminToken')}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },
  create: async (newsData) => {
    try {
      const response = await api.post('/api/news', newsData, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('adminToken')}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },
  update: async (id, newsData) => {
    try {
      const response = await api.put(`/api/news/${id}`, newsData, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('adminToken')}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },
  delete: async (id) => {
    try {
      const response = await api.delete(`/api/news/${id}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('adminToken')}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },
};

// Courses API
export const courses = {
  getAll: async (params = {}) => {
    try {
      const response = await api.get('/api/courses', { params });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  getById: async (id) => {
    try {
      const response = await api.get(`/api/courses/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  create: async (courseData) => {
    try {
      const response = await api.post('/api/courses/admin/courses', courseData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${localStorage.getItem('adminToken')}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  update: async (id, courseData) => {
    try {
      const response = await api.put(`/api/courses/admin/courses/${id}`, courseData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${localStorage.getItem('adminToken')}`,
        },
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  delete: async (id) => {
    try {
      const response = await api.delete(`/api/courses/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  getMyCourses: async () => {
    try {
      const response = await api.get('/api/courses/my-courses');
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  getOne: async (id) => {
    try {
      const response = await api.get(`/api/courses/${id}`);
      return response;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  createOrder: async (courseId) => {
    try {
      const response = await api.post(`/api/courses/${courseId}/create-order`);
      return response;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  verifyPayment: async (paymentData) => {
    try {
      const response = await api.post('/api/courses/verify-payment', paymentData);
      return response;
    } catch (error) {
      throw error.response?.data || error;
    }
  },
};

// Payouts API
export const payouts = {
  getAll: async (params = {}) => {
    try {
      const response = await api.get('/api/payouts', { params });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  request: async (amount) => {
    try {
      const response = await api.post('/api/payouts/request', { amount });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  getHistory: async () => {
    try {
      const response = await api.get('/api/payouts/history');
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },
};

// Admin Authentication API (alias for admin.auth)
export const adminAuth = {
  ...admin.auth
};

// Admin Profile API (alias for admin.profile if exists, or admin.getProfile)
export const adminProfile = {
  getProfile: admin.getProfile || (admin.profile && admin.profile.getProfile),
  updateProfile: admin.updateProfile || (admin.profile && admin.profile.updateProfile),
  uploadProfilePhoto: admin.uploadProfilePhoto || (admin.profile && admin.profile.uploadProfilePhoto),
  changePassword: admin.changePassword || (admin.profile && admin.profile.changePassword)
};

// Users API
export const users = {
  getProfile: async () => {
    try {
      const response = await api.get('/api/users/profile');
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },
  updateProfile: async (profileData) => {
    try {
      const response = await api.put('/api/users/profile', profileData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },
  // Add other user-related methods as needed
};

export default api;