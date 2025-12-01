import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor để xử lý errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.error || error.response?.data?.message || 'Đã có lỗi xảy ra';
    return Promise.reject(new Error(message));
  }
);

// API functions
export const ideaAPI = {
  // Lấy tất cả ý tưởng với filters
  getAll: async (params = {}) => {
    const response = await api.get('/ideas', { params });
    return response.data;
  },

  // Lấy một ý tưởng theo ID
  getById: async (id) => {
    const response = await api.get(`/ideas/${id}`);
    return response.data;
  },

  // Tạo ý tưởng mới
  create: async (data) => {
    const response = await api.post('/ideas', data);
    return response.data;
  },

  // Cập nhật ý tưởng
  update: async (id, data) => {
    const response = await api.put(`/ideas/${id}`, data);
    return response.data;
  },

  // Xóa ý tưởng
  delete: async (id) => {
    const response = await api.delete(`/ideas/${id}`);
    return response.data;
  },

  // Lấy thống kê
  getStats: async () => {
    const response = await api.get('/ideas/stats');
    return response.data;
  },

  // Generate tweet từ idea
  generateTweet: async (ideaId, tone = 'casual') => {
    const response = await api.post(`/ideas/${ideaId}/generate-tweet`, { tone });
    return response.data;
  },

  // Lưu generated tweet
  saveTweet: async (ideaId, tweet, tone) => {
    const response = await api.post(`/ideas/${ideaId}/save-tweet`, { tweet, tone });
    return response.data;
  },
};

// Schedule API
export const scheduleAPI = {
  create: async (data) => {
    const response = await api.post('/schedules', data);
    return response.data;
  },

  getAll: async (params = {}) => {
    const response = await api.get('/schedules', { params });
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/schedules/${id}`);
    return response.data;
  },

  update: async (id, data) => {
    const response = await api.put(`/schedules/${id}`, data);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/schedules/${id}`);
    return response.data;
  },

  updateStatus: async (id, status, approverId, notes) => {
    const response = await api.put(`/schedules/${id}/status`, {
      status,
      approverId,
      notes,
    });
    return response.data;
  },

  getCalendar: async (startDate, endDate) => {
    const response = await api.get('/schedules/calendar', {
      params: { startDate, endDate },
    });
    return response.data;
  },

  getUpcoming: async (limit = 10) => {
    const response = await api.get('/schedules/upcoming', {
      params: { limit },
    });
    return response.data;
  },

  publish: async (id) => {
    const response = await api.post(`/schedules/${id}/publish`);
    return response.data;
  },

  getStats: async () => {
    const response = await api.get('/schedules/stats');
    return response.data;
  },
};

// Analytics API
export const analyticsAPI = {
  getOverview: async () => {
    const response = await api.get('/analytics/overview');
    return response.data;
  },

  getPostAnalytics: async (id) => {
    const response = await api.get(`/analytics/post/${id}`);
    return response.data;
  },

  getByTimeRange: async (startDate, endDate) => {
    const response = await api.get('/analytics/timerange', {
      params: { startDate, endDate },
    });
    return response.data;
  },
};

// Content Plan API
export const contentPlanAPI = {
  // Lấy tất cả kế hoạch với filters
  getAll: async (params = {}) => {
    const response = await api.get('/content-plans', { params });
    return response.data;
  },

  // Lấy một kế hoạch theo ID
  getById: async (id) => {
    const response = await api.get(`/content-plans/${id}`);
    return response.data;
  },

  // Lấy kế hoạch theo idea_id
  getByIdeaId: async (ideaId) => {
    const response = await api.get(`/content-plans/idea/${ideaId}`);
    return response.data;
  },

  // Tạo kế hoạch mới
  create: async (data) => {
    const response = await api.post('/content-plans', data);
    return response.data;
  },

  // Cập nhật kế hoạch
  update: async (id, data) => {
    const response = await api.put(`/content-plans/${id}`, data);
    return response.data;
  },

  // Xóa kế hoạch
  delete: async (id) => {
    const response = await api.delete(`/content-plans/${id}`);
    return response.data;
  },

  // Lấy thống kê
  getStats: async () => {
    const response = await api.get('/content-plans/stats');
    return response.data;
  },
};

export default api;
