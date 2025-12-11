import axios from 'axios';

// API Base URL - Backend is running on port 5001 (port 5000 is used by macOS AirPlay)
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000, // 30 seconds timeout
});

// Interceptor để xử lý errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Giữ lại toàn bộ error response để frontend có thể xử lý chi tiết
    const errorData = error.response?.data || {};
    
    // Network error - không có response từ server
    if (!error.response) {
      const networkError = new Error('Không thể kết nối đến server. Vui lòng kiểm tra backend có đang chạy không.');
      networkError.isNetworkError = true;
      networkError.response = null;
      return Promise.reject(networkError);
    }
    
    // Nếu có validation errors array, format chúng
    if (errorData.errors && Array.isArray(errorData.errors)) {
      const validationErrors = errorData.errors.map(e => e.msg || e.message || String(e)).join(', ');
      const enhancedError = new Error(validationErrors);
      enhancedError.response = error.response;
      enhancedError.validationErrors = errorData.errors;
      return Promise.reject(enhancedError);
    }
    
    // Nếu có message hoặc error string từ backend
    if (errorData.message || errorData.error) {
      const message = errorData.message || errorData.error;
      const enhancedError = new Error(message);
      enhancedError.response = error.response;
      return Promise.reject(enhancedError);
    }
    
    // HTTP status code based errors
    let message = 'Có lỗi xảy ra';
    if (error.response.status === 401) {
      message = 'Vui lòng đăng nhập để truy cập';
    } else if (error.response.status === 403) {
      message = 'Bạn không có quyền truy cập';
    } else if (error.response.status === 404) {
      message = 'Không tìm thấy dữ liệu';
    } else if (error.response.status === 500) {
      message = 'Lỗi server. Vui lòng thử lại sau.';
    } else if (error.response.status >= 500) {
      message = 'Lỗi server. Vui lòng thử lại sau.';
    } else if (error.response.status >= 400) {
      message = 'Yêu cầu không hợp lệ';
    }
    
    const enhancedError = new Error(message);
    enhancedError.response = error.response;
    return Promise.reject(enhancedError);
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

  // Convert idea to brief
  convertToBrief: async (ideaId) => {
    const response = await api.post(`/ideas/${ideaId}/convert-to-brief`);
    return response.data;
  },

  // Lấy thống kê
  getStats: async () => {
    const response = await api.get('/ideas/stats');
    return response.data;
  },

  // Generate content/tweet từ idea
  generateTweet: async (ideaId, options = {}) => {
    const {
      tone = 'casual',
      platform = 'twitter',
      provider = 'gemini',
    } = options;
    const response = await api.post(`/ideas/${ideaId}/generate-tweet`, {
      tone,
      platform,
      provider,
    });
    return response.data;
  },

  // Lưu generated tweet/content
  saveTweet: async (ideaId, payload) => {
    const {
      content,
      tweet,
      tone = 'casual',
      platform = 'twitter',
    } = payload;

    const response = await api.post(`/ideas/${ideaId}/save-tweet`, {
      content,
      tweet,
      tone,
      platform,
    });
    return response.data;
  },

  // Bulk generator: generate and save multiple ideas
  generateAndSaveBulk: async (data) => {
    const response = await api.post('/ideas/generator/generate-and-save', data);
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

// Brief API
export const briefAPI = {
  // Lấy tất cả briefs
  getAll: async (params = {}) => {
    const response = await api.get('/briefs', { params });
    return response.data;
  },

  // Lấy một brief theo ID
  getById: async (id) => {
    const response = await api.get(`/briefs/${id}`);
    return response.data;
  },

  // Tạo brief mới
  create: async (data) => {
    const response = await api.post('/briefs', data);
    return response.data;
  },

  // Cập nhật brief
  update: async (id, data) => {
    const response = await api.put(`/briefs/${id}`, data);
    return response.data;
  },

  // Xóa brief
  delete: async (id) => {
    const response = await api.delete(`/briefs/${id}`);
    return response.data;
  },

  // Get briefs without pack
  getWithoutPack: async () => {
    const response = await api.get('/briefs/without-pack');
    return response.data;
  },

  // AI generate brief from idea
  aiGenerate: async (ideaId) => {
    const response = await api.post('/briefs/ai-generate', { ideaId });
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

  // AI tự động tạo kế hoạch từ ý tưởng
  generateFromIdea: async (ideaId, options = {}) => {
    const { provider = 'gemini', targetAudience = null, ideaData = null } = options;
    const response = await api.post('/content-plans/generate', {
      ideaId,
      provider,
      targetAudience,
      ideaData,
    });
    return response.data;
  },
};

// Document API
export const documentAPI = {
  // Lấy tất cả documents với filters
  getAll: async (params = {}) => {
    const response = await api.get('/documents', { params });
    return response.data;
  },

  // Lấy một document theo ID
  getById: async (id) => {
    const response = await api.get(`/documents/${id}`);
    return response.data;
  },

  // Tạo document mới
  create: async (data) => {
    const response = await api.post('/documents', data);
    return response.data;
  },

  // Cập nhật document
  update: async (id, data) => {
    const response = await api.put(`/documents/${id}`, data);
    return response.data;
  },

  // Xóa document
  delete: async (id) => {
    const response = await api.delete(`/documents/${id}`);
    return response.data;
  },

  // Similarity search
  search: async (query, filters = {}) => {
    const response = await api.post('/documents/search', {
      query,
      ...filters,
    });
    return response.data;
  },

  // Parse PDF
  parsePdf: async (data) => {
    const response = await api.post('/documents/parse-pdf', data);
    return response.data;
  },
};

// Version API
export const versionAPI = {
  // Save a new version
  save: async (data) => {
    const response = await api.post('/versions', data);
    return response.data;
  },

  // Get all versions
  getAll: async (params = {}) => {
    const response = await api.get('/versions', { params });
    return response.data;
  },

  // Get a specific version
  getById: async (id) => {
    const response = await api.get(`/versions/${id}`);
    return response.data;
  },

  // Delete a version
  delete: async (id) => {
    const response = await api.delete(`/versions/${id}`);
    return response.data;
  },
};

// Publish Event API
export const publishEventAPI = {
  // Log a publish event
  log: async (data) => {
    const response = await api.post('/publish-events', data);
    return response.data;
  },

  // Get all publish events
  getAll: async (params = {}) => {
    const response = await api.get('/publish-events', { params });
    return response.data;
  },

  // Get publish event statistics
  getStats: async () => {
    const response = await api.get('/publish-events/stats');
    return response.data;
  },
};

// Content Pack API
export const packAPI = {
  // Get all packs
  getAll: async (params = {}) => {
    const response = await api.get('/packs', { params });
    return response.data;
  },

  // Get a pack by ID
  getById: async (packId) => {
    const response = await api.get(`/packs/${packId}`);
    return response.data;
  },

  // Generate derivatives from a pack
  generateDerivatives: async (packId, options = {}) => {
    const { template_ids, platforms } = options;
    const response = await api.post('/packs/derivatives', {
      pack_id: packId,
      template_ids,
      platforms,
    });
    return response.data;
  },

  // Export derivatives
  exportDerivatives: async (packId, format = 'json') => {
    const response = await api.get(`/packs/${packId}/derivatives/export`, {
      params: { format },
      responseType: format === 'json' ? 'json' : 'text',
    });
    return response.data;
  },

  // Update pack status
  updateStatus: async (packId, status) => {
    const response = await api.post('/packs/update-status', {
      pack_id: packId,
      status,
    });
    return response.data;
  },

  // Publish pack to Content
  publishToContent: async (packId) => {
    const response = await api.post(`/packs/${packId}/publish-to-content`);
    return response.data;
  },
};

// AI API
export const aiAPI = {
  // Generate content với AI
  generate: async (data) => {
    const { prompt, provider = 'gemini', model = null, temperature = 0.7 } = data;
    const response = await api.post('/ai/generate', {
      prompt,
      provider,
      model,
      temperature,
    });
    return response.data;
  },

  // Generate content for specific platform
  generateForPlatform: async (content, platform, tone = 'professional', provider = 'gemini') => {
    const response = await api.post('/ai/generate-tweet', {
      content,
      tone,
      provider,
      platform, // twitter, linkedin, facebook, instagram, tiktok
    });
    return response.data;
  },

  // Get available providers
  getProviders: async () => {
    const response = await api.get('/ai/providers');
    return response.data;
  },
};

// Content API
export const contentAPI = {
  // Get all contents with filters
  getAll: async (params = {}) => {
    const response = await api.get('/contents', { params });
    return response.data;
  },

  // Get single content by ID
  getById: async (id) => {
    const response = await api.get(`/contents/${id}`);
    return response.data;
  },

  // Create content from pack
  create: async (data) => {
    const response = await api.post('/contents', data);
    return response.data;
  },

  // Update content
  update: async (id, data) => {
    const response = await api.put(`/contents/${id}`, data);
    return response.data;
  },

  // Delete content
  delete: async (id) => {
    const response = await api.delete(`/contents/${id}`);
    return response.data;
  },
};

export default api;
