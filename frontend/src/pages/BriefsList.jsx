import React, { useState, useEffect } from 'react';
import { FiFileText, FiPlus, FiEdit, FiTrash2, FiFilter, FiSearch, FiCalendar, FiEye } from 'react-icons/fi';
import { Loader2, CheckCircle2, XCircle, Clock, FileText } from 'lucide-react';
import { briefAPI } from '../services/api';
import { useDarkMode } from '../context/DarkModeContext';
import ErrorMessage from '../components/ErrorMessage';
import SuccessMessage from '../components/SuccessMessage';
import { motion } from 'framer-motion';

const BriefsList = ({ onCreateNew }) => {
  const { isDark } = useDarkMode();
  const [briefs, setBriefs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBrief, setSelectedBrief] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [loadingDetail, setLoadingDetail] = useState(false);

  useEffect(() => {
    fetchBriefs();
  }, [filterStatus, searchQuery]);

  const fetchBriefs = async () => {
    try {
      setLoading(true);
      setError('');
      const params = {};
      if (filterStatus !== 'all') params.status = filterStatus;
      if (searchQuery) params.search = searchQuery;
      
      const response = await briefAPI.getAll(params);
      
      // Handle different response formats
      if (response && response.success) {
        const briefsData = response.data || [];
        setBriefs(Array.isArray(briefsData) ? briefsData : []);
        setError(''); // Clear any previous errors
      } else if (response && Array.isArray(response)) {
        // Handle case where API returns array directly
        setBriefs(response);
        setError('');
      } else if (response && response.data && Array.isArray(response.data)) {
        // Handle case where data is nested
        setBriefs(response.data);
        setError('');
      } else if (response && !response.success && response.error) {
        // API returned an error response
        setError(response.error || 'Không thể tải danh sách Content Generation');
        setBriefs([]);
      } else {
        // Empty response is not an error
        setBriefs([]);
        setError('');
      }
    } catch (err) {
      console.error('Error fetching briefs:', err);
      
      // Check if it's a network error or connection issue
      if (err.message && (err.message.includes('Network Error') || err.message.includes('Failed to fetch'))) {
        setError('Không thể kết nối đến server. Vui lòng kiểm tra kết nối mạng.');
      } else if (err.response && err.response.status === 500) {
        // Server error
        const errorMessage = err.response.data?.error || err.message || 'Lỗi server. Vui lòng thử lại sau.';
        setError(errorMessage);
      } else if (err.response && err.response.status === 404) {
        // Not found - not really an error, just empty
        setBriefs([]);
        setError('');
      } else if (err.message && err.message !== 'Có lỗi xảy ra') {
        // Specific error message
        setError(err.message);
      } else {
        // Generic error - try to show empty state instead
        setBriefs([]);
        setError('');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn có chắc muốn xóa Content Generation này?')) return;

    try {
      setError('');
      const response = await briefAPI.delete(id);
      if (response.success) {
        setSuccess('Xóa Content Generation thành công!');
        fetchBriefs();
        setTimeout(() => setSuccess(''), 3000);
      }
    } catch (err) {
      setError(err.message || 'Không thể xóa Content Generation');
    }
  };

  const handleViewDetail = async (brief) => {
    setShowDetailModal(true);
    setLoadingDetail(true);
    
    try {
      // Fetch full detail from API to ensure we have all data
      const response = await briefAPI.getById(brief._id || brief.brief_id);
      if (response.success) {
        setSelectedBrief(response.data);
      } else {
        // Fallback to brief from list if API fails
        setSelectedBrief(brief);
      }
    } catch (err) {
      console.error('Error fetching brief detail:', err);
      // Fallback to brief from list
      setSelectedBrief(brief);
    } finally {
      setLoadingDetail(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      draft: {
        label: 'Nháp',
        className: isDark
          ? 'bg-gray-700 text-gray-300 border-gray-600'
          : 'bg-gray-100 text-gray-700 border-gray-300'
      },
      completed: {
        label: 'Hoàn thành',
        className: isDark
          ? 'bg-green-900 text-green-300 border-green-700'
          : 'bg-green-100 text-green-700 border-green-300'
      },
      archived: {
        label: 'Đã lưu trữ',
        className: isDark
          ? 'bg-gray-800 text-gray-400 border-gray-700'
          : 'bg-gray-200 text-gray-600 border-gray-400'
      }
    };

    const config = statusConfig[status] || statusConfig.draft;
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-medium border ${config.className}`}>
        {config.label}
      </span>
    );
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className={`flex flex-col h-full overflow-hidden transition-colors ${
      isDark ? 'bg-gray-900' : 'bg-gray-50'
    }`}>
      <div className="flex-1 overflow-y-auto py-8 px-4">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className={`p-3 rounded-2xl shadow-lg transition-all ${
                isDark 
                  ? 'bg-gradient-to-br from-blue-600 to-purple-600' 
                  : 'bg-gradient-to-br from-blue-500 to-indigo-600'
              }`}>
                <FiFileText className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className={`text-3xl font-bold bg-gradient-to-r ${
                  isDark 
                    ? 'from-blue-400 to-purple-400 text-transparent bg-clip-text' 
                    : 'from-blue-600 to-indigo-600 text-transparent bg-clip-text'
                }`}>
                  Content Generation
                </h1>
                <p className={`text-sm mt-0.5 ${
                  isDark ? 'text-gray-400' : 'text-gray-600'
                }`}>
                  Quản lý các Content Generation đã tạo
                </p>
              </div>
            </div>
            {onCreateNew && (
              <motion.button
                onClick={onCreateNew}
                type="button"
                className={`flex items-center gap-2 h-11 px-6 rounded-xl font-bold transition-all cursor-pointer ${
                  isDark 
                    ? 'bg-blue-600 hover:bg-blue-700 text-white' 
                    : 'bg-blue-600 hover:bg-blue-700 text-white'
                } shadow-lg hover:shadow-xl`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <FiPlus className="w-5 h-5" />
                Tạo Brief Mới
              </motion.button>
            )}
          </div>

          {/* Error/Success Messages */}
          {error && (
            <ErrorMessage
              message={error}
              onDismiss={() => setError('')}
            />
          )}
          
          {success && (
            <SuccessMessage
              message={success}
              onDismiss={() => setSuccess('')}
            />
          )}

          {/* Filters */}
          <div className="flex gap-4 mb-6">
            <div className="flex-1 relative">
              <FiSearch className={`absolute left-3 top-1/2 -translate-y-1/2 ${isDark ? 'text-gray-500' : 'text-gray-400'}`} size={20} />
              <input
                type="text"
                placeholder="Tìm kiếm Content Generation..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`w-full h-12 rounded-xl pl-10 pr-4 border ${
                  isDark 
                    ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-500' 
                    : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400'
                } focus:outline-none focus:ring-2 focus:ring-blue-500`}
              />
            </div>
            <div className="flex gap-2">
              {['all', 'draft', 'completed', 'archived'].map((status) => (
                <button
                  key={status}
                  onClick={() => setFilterStatus(status)}
                  className={`h-12 px-4 rounded-xl font-medium transition-all ${
                    filterStatus === status
                      ? isDark
                        ? 'bg-blue-600 text-white'
                        : 'bg-blue-600 text-white'
                      : isDark
                        ? 'bg-gray-800 hover:bg-gray-700 text-gray-300'
                        : 'bg-white hover:bg-gray-50 text-gray-700 border border-gray-300'
                  }`}
                >
                  {status === 'all' ? 'Tất cả' : 
                   status === 'draft' ? 'Nháp' :
                   status === 'completed' ? 'Hoàn thành' : 'Đã lưu trữ'}
                </button>
              ))}
            </div>
          </div>

          {/* Content Generation List */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className={`border rounded-xl p-6 animate-pulse ${
                  isDark ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-white'
                }`}>
                  <div className={`h-6 rounded w-3/4 mb-4 ${
                    isDark ? 'bg-gray-700' : 'bg-gray-200'
                  }`}></div>
                  <div className={`h-4 rounded w-full mb-2 ${
                    isDark ? 'bg-gray-700' : 'bg-gray-200'
                  }`}></div>
                  <div className={`h-4 rounded w-5/6 mb-4 ${
                    isDark ? 'bg-gray-700' : 'bg-gray-200'
                  }`}></div>
                  <div className={`h-8 rounded w-1/2 ${
                    isDark ? 'bg-gray-700' : 'bg-gray-200'
                  }`}></div>
                </div>
              ))}
            </div>
          ) : briefs.length === 0 ? (
            <div className={`text-center py-16 rounded-xl border ${
              isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
            }`}>
              <FileText className={`w-16 h-16 mx-auto mb-4 ${isDark ? 'text-gray-600' : 'text-gray-400'}`} />
              <h3 className={`text-xl font-semibold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                Chưa có Content Generation nào
              </h3>
              <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                Tạo Content Generation đầu tiên của bạn để bắt đầu
              </p>
              {onCreateNew && (
                <button
                  onClick={onCreateNew}
                  className={`mt-4 px-6 py-2 rounded-lg font-medium transition-colors ${
                    isDark
                      ? 'bg-blue-600 hover:bg-blue-700 text-white'
                      : 'bg-blue-600 hover:bg-blue-700 text-white'
                  }`}
                >
                  Tạo Content Generation Mới
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {briefs.map((brief) => (
                <motion.div
                  key={brief._id || brief.brief_id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`border rounded-xl p-6 hover:shadow-lg transition-all ${
                    isDark ? 'bg-gray-800 border-gray-700 hover:border-gray-600' : 'bg-white border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <h3 className={`text-lg font-bold line-clamp-2 flex-1 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                      {brief.title || 'Untitled Content Generation'}
                    </h3>
                    {getStatusBadge(brief.status)}
                  </div>

                  <p className={`text-sm mb-4 line-clamp-3 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                    {brief.objective || 'Không có mô tả'}
                  </p>

                  {brief.targetAudience && brief.targetAudience.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-4">
                      {brief.targetAudience.slice(0, 3).map((audience, idx) => (
                        <span
                          key={idx}
                          className={`text-xs px-2 py-1 rounded ${
                            isDark
                              ? 'bg-gray-700 text-gray-300'
                              : 'bg-gray-100 text-gray-700'
                          }`}
                        >
                          {audience}
                        </span>
                      ))}
                      {brief.targetAudience.length > 3 && (
                        <span className={`text-xs px-2 py-1 ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
                          +{brief.targetAudience.length - 3}
                        </span>
                      )}
                    </div>
                  )}

                  <div className={`text-xs mb-4 ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
                    <FiCalendar className="inline mr-1" />
                    {formatDate(brief.createdAt || brief.created_at)}
                  </div>

                  <div className="flex items-center gap-2 pt-4 border-t border-gray-200">
                    <button
                      onClick={() => handleViewDetail(brief)}
                      className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                        isDark
                          ? 'bg-gray-700 hover:bg-gray-600 text-white'
                          : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                      }`}
                    >
                      <FiEye className="inline mr-1" />
                      Xem
                    </button>
                    <button
                      onClick={() => handleDelete(brief._id || brief.brief_id)}
                      className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                        isDark
                          ? 'bg-red-900/30 hover:bg-red-900/50 text-red-400'
                          : 'bg-red-50 hover:bg-red-100 text-red-600'
                      }`}
                    >
                      <FiTrash2 className="inline" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Detail Modal */}
      {showDetailModal && selectedBrief && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-xl border ${
              isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
            }`}
          >
            <div className="p-6">
              <div className="flex items-start justify-between mb-6">
                <div className="flex-1">
                  <h2 className={`text-2xl font-bold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    {selectedBrief.title || 'Untitled Content Generation'}
                  </h2>
                  {getStatusBadge(selectedBrief.status)}
                </div>
                <button
                  onClick={() => setShowDetailModal(false)}
                  className={`p-2 rounded-lg ${isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}
                >
                  <XCircle className={`w-6 h-6 ${isDark ? 'text-gray-400' : 'text-gray-600'}`} />
                </button>
              </div>

              {loadingDetail ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
                </div>
              ) : (
                <div className="space-y-6">
                  <div>
                    <h3 className={`text-sm font-semibold mb-2 uppercase tracking-wide ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                      Mục tiêu chính
                    </h3>
                    <div className={`rounded-lg border p-4 ${
                      isDark 
                        ? 'bg-gray-900 border-gray-700' 
                        : 'bg-gray-50 border-gray-200'
                    }`}>
                      <p className={`whitespace-pre-wrap break-words ${
                        selectedBrief.objective 
                          ? (isDark ? 'text-white' : 'text-gray-900')
                          : (isDark ? 'text-gray-500 italic' : 'text-gray-400 italic')
                      }`}>
                        {selectedBrief.objective || 'Chưa có mục tiêu được nhập'}
                      </p>
                    </div>
                  </div>

                {selectedBrief.targetAudience && selectedBrief.targetAudience.length > 0 && (
                  <div>
                    <h3 className={`text-sm font-semibold mb-2 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                      TARGET AUDIENCE
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedBrief.targetAudience.map((audience, idx) => (
                        <span
                          key={idx}
                          className={`px-3 py-1 rounded-lg text-sm ${
                            isDark
                              ? 'bg-gray-700 text-gray-300'
                              : 'bg-gray-100 text-gray-700'
                          }`}
                        >
                          {audience}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {selectedBrief.contentStructure && selectedBrief.contentStructure.length > 0 && (
                  <div>
                    <h3 className={`text-sm font-semibold mb-2 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                      CONTENT STRUCTURE
                    </h3>
                    <ul className="list-disc list-inside space-y-1">
                      {selectedBrief.contentStructure.map((item, idx) => (
                        <li key={idx} className={`${isDark ? 'text-white' : 'text-gray-900'}`}>
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {selectedBrief.keywords && selectedBrief.keywords.length > 0 && (
                  <div>
                    <h3 className={`text-sm font-semibold mb-2 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                      KEYWORDS
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedBrief.keywords.map((keyword, idx) => (
                        <span
                          key={idx}
                          className={`px-3 py-1 rounded-lg text-sm ${
                            isDark
                              ? 'bg-blue-900/30 text-blue-300'
                              : 'bg-blue-100 text-blue-700'
                          }`}
                        >
                          {keyword}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                  {selectedBrief.toneOfVoice && (
                    <div>
                      <h3 className={`text-sm font-semibold mb-2 uppercase tracking-wide ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                        TONE OF VOICE
                      </h3>
                      <span className={`px-3 py-1 rounded-lg text-sm ${
                        isDark
                          ? 'bg-purple-900/30 text-purple-300'
                          : 'bg-purple-100 text-purple-700'
                      }`}>
                        {selectedBrief.toneOfVoice}
                      </span>
                    </div>
                  )}

                  {selectedBrief.seoMetaTitle && (
                    <div>
                      <h3 className={`text-sm font-semibold mb-2 uppercase tracking-wide ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                        SEO META TITLE
                      </h3>
                      <p className={`${isDark ? 'text-white' : 'text-gray-900'}`}>
                        {selectedBrief.seoMetaTitle}
                      </p>
                    </div>
                  )}

                  {selectedBrief.seoMetaDescription && (
                    <div>
                      <h3 className={`text-sm font-semibold mb-2 uppercase tracking-wide ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                        SEO META DESCRIPTION
                      </h3>
                      <p className={`${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                        {selectedBrief.seoMetaDescription}
                      </p>
                    </div>
                  )}

                  <div className={`text-sm pt-4 border-t ${isDark ? 'border-gray-700 text-gray-400' : 'border-gray-200 text-gray-600'}`}>
                    <p>Created: {formatDate(selectedBrief.createdAt || selectedBrief.created_at)}</p>
                    {selectedBrief.updatedAt && (
                      <p>Updated: {formatDate(selectedBrief.updatedAt || selectedBrief.updated_at)}</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default BriefsList;



