import React, { useState, useEffect } from 'react';
import { FileText, Filter, Search, Edit, Trash2, Plus, Eye, Zap, Package, FileCheck } from 'lucide-react';
import { useDarkMode } from '../context/DarkModeContext';
import ErrorMessage from '../components/ErrorMessage';
import SuccessMessage from '../components/SuccessMessage';
import { contentAPI } from '../services/api';

const ContentManagement = ({ onNavigate }) => {
  const { isDark } = useDarkMode();
  const [contents, setContents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [filters, setFilters] = useState({
    status: '',
    industry: '',
    persona: '',
    search: '',
  });

  useEffect(() => {
    fetchContents();
  }, [filters]);

  const fetchContents = async () => {
    try {
      setLoading(true);
      setError('');
      
      const response = await contentAPI.getAll(filters);
      console.log('Content API response:', response);
      
      if (response && response.success) {
        setContents(response.data || []);
      } else if (response && Array.isArray(response)) {
        // Handle case where API returns array directly
        setContents(response);
      } else if (response && response.data) {
        setContents(Array.isArray(response.data) ? response.data : []);
      } else {
        setContents([]);
      }
    } catch (err) {
      console.error('Error fetching contents:', err);
      setError(err.message || 'Không thể tải danh sách nội dung');
      setContents([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateDerivatives = (contentId) => {
    // Store selected content ID and navigate to derivatives page
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem('selectedContentId', contentId);
    }
    if (onNavigate) {
      onNavigate('derivatives');
    }
  };

  const handleViewContent = (contentId) => {
    // Navigate to content detail/editor
    console.log('View content:', contentId);
  };

  const handleDelete = async (contentId) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa nội dung này?')) return;
    
    try {
      await contentAPI.delete(contentId);
      setSuccess('Xóa nội dung thành công!');
      fetchContents();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.message || 'Không thể xóa nội dung');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'published':
        return isDark ? 'bg-green-500/20 text-green-400' : 'bg-green-100 text-green-700';
      case 'review':
        return isDark ? 'bg-yellow-500/20 text-yellow-400' : 'bg-yellow-100 text-yellow-700';
      default:
        return isDark ? 'bg-gray-500/20 text-gray-400' : 'bg-gray-100 text-gray-700';
    }
  };

  const getStatusLabel = (status) => {
    const labels = {
      draft: 'Bản nháp',
      review: 'Đang xem xét',
      published: 'Đã xuất bản',
    };
    return labels[status] || status;
  };

  return (
    <div className={`min-h-screen ${isDark ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'}`}>
      {/* Header */}
      <div className={`p-6 border-b ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <FileText className="w-8 h-8" />
            Content Management
          </h1>
          <div className="flex gap-2">
            <span className={`px-3 py-1 rounded-lg text-sm ${isDark ? 'bg-gray-800' : 'bg-white'}`}>
              {contents.length} nội dung
            </span>
          </div>
        </div>
        <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
          Quản lý nội dung đã xuất bản từ Content Plans
        </p>
      </div>

      {/* Filters */}
      <div className="p-6">
        <div className={`p-4 rounded-xl mb-6 ${isDark ? 'bg-gray-800' : 'bg-white'} shadow-lg`}>
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <Search className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${
                isDark ? 'text-gray-500' : 'text-gray-400'
              }`} />
              <input
                type="text"
                placeholder="Tìm kiếm nội dung..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                className={`pl-10 w-full px-4 py-2 rounded-lg border transition-all ${
                  isDark
                    ? 'bg-gray-700 border-gray-600 text-gray-100'
                    : 'bg-white border-gray-300 text-gray-900'
                }`}
              />
            </div>

            {/* Status Filter */}
            <div className="flex items-center gap-2">
              <Filter className={`w-4 h-4 ${isDark ? 'text-gray-500' : 'text-gray-400'}`} />
              <select
                value={filters.status}
                onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                className={`px-4 py-2 rounded-lg border ${
                  isDark
                    ? 'bg-gray-700 border-gray-600 text-gray-100'
                    : 'bg-white border-gray-300 text-gray-900'
                }`}
              >
                <option value="">Tất cả trạng thái</option>
                <option value="draft">Bản nháp</option>
                <option value="review">Đang xem xét</option>
                <option value="published">Đã xuất bản</option>
              </select>
            </div>

            {/* Industry Filter */}
            <select
              value={filters.industry}
              onChange={(e) => setFilters({ ...filters, industry: e.target.value })}
              className={`px-4 py-2 rounded-lg border ${
                isDark
                  ? 'bg-gray-700 border-gray-600 text-gray-100'
                  : 'bg-white border-gray-300 text-gray-900'
              }`}
            >
              <option value="">Tất cả ngành nghề</option>
              <option value="Công nghệ">Công nghệ</option>
              <option value="AI">AI</option>
              <option value="Marketing">Marketing</option>
              <option value="E-commerce">E-commerce</option>
            </select>

            {/* Persona Filter */}
            <select
              value={filters.persona}
              onChange={(e) => setFilters({ ...filters, persona: e.target.value })}
              className={`px-4 py-2 rounded-lg border ${
                isDark
                  ? 'bg-gray-700 border-gray-600 text-gray-100'
                  : 'bg-white border-gray-300 text-gray-900'
              }`}
            >
              <option value="">Tất cả persona</option>
              <option value="Marketer">Marketer</option>
              <option value="Developer">Developer</option>
              <option value="CEO">CEO</option>
            </select>
          </div>
        </div>

        {/* Error/Success Messages */}
        {error && <ErrorMessage message={error} onClose={() => setError('')} />}
        {success && <SuccessMessage message={success} />}

        {/* Loading State */}
        {loading && (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
            <p className={`mt-4 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Đang tải...</p>
          </div>
        )}

        {/* Content Grid */}
        {!loading && contents.length === 0 && (
          <div className={`text-center py-12 rounded-xl ${isDark ? 'bg-gray-800' : 'bg-white'}`}>
            <FileCheck className={`w-16 h-16 mx-auto mb-4 ${isDark ? 'text-gray-600' : 'text-gray-400'}`} />
            <p className={`text-lg font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
              Chưa có nội dung nào
            </p>
            <p className={`text-sm ${isDark ? 'text-gray-500' : 'text-gray-600'}`}>
              Xuất bản Content Plan để tạo nội dung
            </p>
          </div>
        )}

        {!loading && contents.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {contents.map((content) => (
              <div
                key={content._id}
                className={`p-6 rounded-xl border transition-all hover:shadow-lg ${
                  isDark 
                    ? 'bg-gray-800 border-gray-700 hover:border-gray-600' 
                    : 'bg-white border-gray-200 hover:border-gray-300'
                }`}
              >
                {/* Title */}
                <h3 className="text-xl font-semibold mb-2 line-clamp-2">
                  {content.title}
                </h3>

                {/* Excerpt */}
                <p className={`text-sm mb-4 line-clamp-3 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                  {content.excerpt || (content.body ? content.body.substring(0, 150) + '...' : 'Không có nội dung')}
                </p>

                {/* Metadata */}
                <div className={`flex items-center justify-between text-sm mb-4 pb-4 border-b ${
                  isDark ? 'text-gray-400 border-gray-700' : 'text-gray-600 border-gray-200'
                }`}>
                  <span>{content.word_count || 0} từ</span>
                  <span>•</span>
                  <span>{content.reading_time_minutes || 0} phút đọc</span>
                  <span className={`px-2 py-1 rounded text-xs ${getStatusColor(content.status)}`}>
                    {getStatusLabel(content.status)}
                  </span>
                </div>

                {/* Tags */}
                <div className="flex flex-wrap gap-2 mb-4">
                  {content.industry && (
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      isDark ? 'bg-blue-500/20 text-blue-400' : 'bg-blue-100 text-blue-700'
                    }`}>
                      🏢 {content.industry}
                    </span>
                  )}
                  {content.persona && (
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      isDark ? 'bg-purple-500/20 text-purple-400' : 'bg-purple-100 text-purple-700'
                    }`}>
                      👤 {content.persona}
                    </span>
                  )}
                </div>

                {/* Pack Link */}
                {content.pack_id && (
                  <div className={`text-xs mb-4 ${isDark ? 'text-gray-500' : 'text-gray-600'}`}>
                    <Package className="w-3 h-3 inline mr-1" />
                    Pack: {content.pack_id?.pack_id || content.pack_id?._id || 'N/A'}
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-2">
                  <button
                    onClick={() => handleViewContent(content._id)}
                    className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                      isDark
                        ? 'bg-blue-500/20 text-blue-400 hover:bg-blue-500/30'
                        : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                    }`}
                  >
                    <Eye className="w-4 h-4" />
                    Xem
                  </button>
                  <button
                    onClick={() => handleCreateDerivatives(content._id)}
                    className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                      isDark
                        ? 'bg-purple-500/20 text-purple-400 hover:bg-purple-500/30'
                        : 'bg-purple-100 text-purple-700 hover:bg-purple-200'
                    }`}
                    title="Tạo derivatives cho các nền tảng"
                  >
                    <Zap className="w-4 h-4" />
                    Derivatives
                  </button>
                  <button
                    onClick={() => handleDelete(content._id)}
                    className={`p-2 rounded-lg transition-colors ${
                      isDark
                        ? 'text-red-400 hover:bg-red-500/20'
                        : 'text-red-600 hover:bg-red-50'
                    }`}
                    title="Xóa"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ContentManagement;
