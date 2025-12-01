import React, { useState, useEffect } from 'react';
import { FiFileText, FiPlus, FiEdit, FiTrash2, FiFilter, FiSearch, FiCalendar } from 'react-icons/fi';
import { Loader2, CheckCircle2, XCircle, Clock, FileText } from 'lucide-react';
import { contentPlanAPI, ideaAPI } from '../services/api';
import { useDarkMode } from '../context/DarkModeContext';
import ErrorMessage from '../components/ErrorMessage';
import SuccessMessage from '../components/SuccessMessage';

const ContentPlans = () => {
  const { isDark } = useDarkMode();
  const [contentPlans, setContentPlans] = useState([]);
  const [ideas, setIdeas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingPlan, setEditingPlan] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIdeaId, setSelectedIdeaId] = useState('');
  const [stats, setStats] = useState(null);

  // Form state
  const [formData, setFormData] = useState({
    idea: '',
    content: '',
    targetAudience: '',
    keyPoints: [],
    status: 'draft',
  });
  const [keyPointInput, setKeyPointInput] = useState('');

  useEffect(() => {
    fetchContentPlans();
    fetchIdeas();
    fetchStats();
  }, [filterStatus, searchQuery]);

  const fetchContentPlans = async () => {
    try {
      setLoading(true);
      setError('');
      const params = {};
      if (filterStatus !== 'all') params.status = filterStatus;
      if (searchQuery) params.search = searchQuery;
      
      const response = await contentPlanAPI.getAll(params);
      if (response.success) {
        setContentPlans(response.data || []);
      }
    } catch (err) {
      setError(err.message || 'Không thể tải danh sách kế hoạch');
    } finally {
      setLoading(false);
    }
  };

  const fetchIdeas = async () => {
    try {
      const response = await ideaAPI.getAll();
      if (response.success) {
        setIdeas(response.data || []);
      }
    } catch (err) {
      console.error('Error fetching ideas:', err);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await contentPlanAPI.getStats();
      if (response.success) {
        setStats(response.data);
      }
    } catch (err) {
      console.error('Error fetching stats:', err);
    }
  };

  const handleOpenForm = (plan = null) => {
    if (plan) {
      setEditingPlan(plan);
      setFormData({
        idea: plan.idea?._id || plan.idea || '',
        content: plan.content || '',
        targetAudience: plan.targetAudience || '',
        keyPoints: plan.keyPoints || [],
        status: plan.status || 'draft',
      });
    } else {
      setEditingPlan(null);
      setFormData({
        idea: selectedIdeaId || '',
        content: '',
        targetAudience: '',
        keyPoints: [],
        status: 'draft',
      });
    }
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingPlan(null);
    setFormData({
      idea: '',
      content: '',
      targetAudience: '',
      keyPoints: [],
      status: 'draft',
    });
    setKeyPointInput('');
  };

  const handleAddKeyPoint = () => {
    if (keyPointInput.trim()) {
      setFormData({
        ...formData,
        keyPoints: [...formData.keyPoints, keyPointInput.trim()],
      });
      setKeyPointInput('');
    }
  };

  const handleRemoveKeyPoint = (index) => {
    setFormData({
      ...formData,
      keyPoints: formData.keyPoints.filter((_, i) => i !== index),
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setError('');
      setSuccess('');

      if (!formData.idea) {
        setError('Vui lòng chọn ý tưởng');
        return;
      }

      if (!formData.content || !formData.targetAudience) {
        setError('Vui lòng điền đầy đủ thông tin');
        return;
      }

      let response;
      if (editingPlan) {
        response = await contentPlanAPI.update(editingPlan._id, formData);
      } else {
        response = await contentPlanAPI.create(formData);
      }

      if (response.success) {
        setSuccess(editingPlan ? 'Cập nhật kế hoạch thành công! 🎉' : 'Tạo kế hoạch thành công! 🚀');
        handleCloseForm();
        fetchContentPlans();
        fetchStats();
        setTimeout(() => setSuccess(''), 3000);
      }
    } catch (err) {
      setError(err.message || 'Có lỗi xảy ra');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn có chắc muốn xóa kế hoạch này?')) return;

    try {
      setError('');
      const response = await contentPlanAPI.delete(id);
      if (response.success) {
        setSuccess('Xóa kế hoạch thành công!');
        fetchContentPlans();
        fetchStats();
        setTimeout(() => setSuccess(''), 3000);
      }
    } catch (err) {
      setError(err.message || 'Không thể xóa kế hoạch');
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      draft: { icon: FileText, color: 'bg-gray-500/20 text-gray-300', label: 'Nháp' },
      review: { icon: Clock, color: 'bg-blue-500/20 text-blue-300', label: 'Đang xem xét' },
      approved: { icon: CheckCircle2, color: 'bg-green-500/20 text-green-300', label: 'Đã duyệt' },
      rejected: { icon: XCircle, color: 'bg-red-500/20 text-red-300', label: 'Từ chối' },
    };
    const badge = badges[status] || badges.draft;
    const Icon = badge.icon;
    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${badge.color}`}>
        <Icon size={12} />
        {badge.label}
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
                  ? 'bg-gradient-to-br from-purple-600 to-pink-600' 
                  : 'bg-gradient-to-br from-purple-500 to-pink-500'
              }`}>
                <FiFileText className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className={`text-3xl font-bold bg-gradient-to-r ${
                  isDark 
                    ? 'from-purple-400 to-pink-400 text-transparent bg-clip-text' 
                    : 'from-purple-600 to-pink-600 text-transparent bg-clip-text'
                }`}>
                  Kế Hoạch Nội Dung
                </h1>
                <p className={`text-sm mt-0.5 ${
                  isDark ? 'text-gray-400' : 'text-gray-600'
                }`}>
                  Quản lý kế hoạch nội dung cho từng ý tưởng
                </p>
              </div>
            </div>
            <button
              onClick={() => handleOpenForm()}
              className={`flex items-center gap-2 h-11 px-6 rounded-xl font-bold transition-all ${
                isDark 
                  ? 'bg-purple-600 hover:bg-purple-700 text-white' 
                  : 'bg-purple-600 hover:bg-purple-700 text-white'
              } shadow-lg hover:shadow-xl`}
            >
              <FiPlus className="w-5 h-5" />
              Tạo Kế Hoạch
            </button>
          </div>

          {/* Stats Cards */}
          {stats && (
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
              <div className={`${isDark ? 'bg-gray-800' : 'bg-white'} rounded-xl p-4 border ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
                <div className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{stats.total || 0}</div>
                <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Tổng cộng</div>
              </div>
              <div className={`${isDark ? 'bg-gray-800' : 'bg-white'} rounded-xl p-4 border ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
                <div className={`text-2xl font-bold ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>{stats.draft || 0}</div>
                <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Nháp</div>
              </div>
              <div className={`${isDark ? 'bg-gray-800' : 'bg-white'} rounded-xl p-4 border ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
                <div className={`text-2xl font-bold text-blue-500`}>{stats.review || 0}</div>
                <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Đang xem xét</div>
              </div>
              <div className={`${isDark ? 'bg-gray-800' : 'bg-white'} rounded-xl p-4 border ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
                <div className={`text-2xl font-bold text-green-500`}>{stats.approved || 0}</div>
                <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Đã duyệt</div>
              </div>
              <div className={`${isDark ? 'bg-gray-800' : 'bg-white'} rounded-xl p-4 border ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
                <div className={`text-2xl font-bold text-red-500`}>{stats.rejected || 0}</div>
                <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Từ chối</div>
              </div>
            </div>
          )}

          {/* Filters */}
          <div className="flex gap-4 mb-6">
            <div className="flex-1 relative">
              <FiSearch className={`absolute left-3 top-1/2 -translate-y-1/2 ${isDark ? 'text-gray-500' : 'text-gray-400'}`} size={20} />
              <input
                type="text"
                placeholder="Tìm kiếm kế hoạch..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`w-full h-12 rounded-xl pl-10 pr-4 border ${
                  isDark 
                    ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-500' 
                    : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400'
                } focus:outline-none focus:ring-2 focus:ring-purple-500`}
              />
            </div>
            <div className="flex gap-2">
              {['all', 'draft', 'review', 'approved', 'rejected'].map((status) => (
                <button
                  key={status}
                  onClick={() => setFilterStatus(status)}
                  className={`h-12 px-4 rounded-xl font-medium transition-all ${
                    filterStatus === status
                      ? isDark
                        ? 'bg-purple-600 text-white'
                        : 'bg-purple-600 text-white'
                      : isDark
                        ? 'bg-gray-800 hover:bg-gray-700 text-gray-300'
                        : 'bg-white hover:bg-gray-50 text-gray-700 border border-gray-300'
                  }`}
                >
                  {status === 'all' ? 'Tất cả' : 
                   status === 'draft' ? 'Nháp' :
                   status === 'review' ? 'Xem xét' :
                   status === 'approved' ? 'Đã duyệt' : 'Từ chối'}
                </button>
              ))}
            </div>
          </div>

          {/* Messages */}
          {error && <ErrorMessage message={error} onClose={() => setError('')} />}
          {success && <SuccessMessage message={success} onClose={() => setSuccess('')} />}

          {/* Content Plans List */}
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-purple-500" />
            </div>
          ) : contentPlans.length === 0 ? (
            <div className={`text-center py-20 rounded-xl ${isDark ? 'bg-gray-800' : 'bg-white'} border ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
              <FiFileText className={`w-16 h-16 mx-auto mb-4 ${isDark ? 'text-gray-600' : 'text-gray-400'}`} />
              <p className={`text-lg font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                Chưa có kế hoạch nào
              </p>
              <p className={`text-sm mt-2 ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
                Tạo kế hoạch đầu tiên để bắt đầu
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {contentPlans.map((plan) => (
                <div
                  key={plan._id}
                  className={`rounded-xl p-6 border transition-all ${
                    isDark 
                      ? 'bg-gray-800 border-gray-700 hover:border-purple-500' 
                      : 'bg-white border-gray-200 hover:border-purple-300'
                  } hover:shadow-lg`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        {getStatusBadge(plan.status)}
                      </div>
                      {plan.idea && (
                        <h3 className={`font-bold text-lg mb-1 ${
                          isDark ? 'text-white' : 'text-gray-900'
                        }`}>
                          {plan.idea.title || 'Ý tưởng liên kết'}
                        </h3>
                      )}
                      <p className={`text-sm flex items-center gap-2 ${
                        isDark ? 'text-gray-400' : 'text-gray-600'
                      }`}>
                        <FiCalendar size={14} />
                        {formatDate(plan.createdAt)}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleOpenForm(plan)}
                        className={`p-2 rounded-lg transition-colors ${
                          isDark 
                            ? 'hover:bg-gray-700 text-gray-400 hover:text-purple-400' 
                            : 'hover:bg-gray-100 text-gray-600 hover:text-purple-600'
                        }`}
                      >
                        <FiEdit size={18} />
                      </button>
                      <button
                        onClick={() => handleDelete(plan._id)}
                        className={`p-2 rounded-lg transition-colors ${
                          isDark 
                            ? 'hover:bg-gray-700 text-gray-400 hover:text-red-400' 
                            : 'hover:bg-gray-100 text-gray-600 hover:text-red-600'
                        }`}
                      >
                        <FiTrash2 size={18} />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <p className={`text-sm font-medium mb-1 ${
                        isDark ? 'text-gray-400' : 'text-gray-600'
                      }`}>
                        Đối tượng:
                      </p>
                      <p className={`text-sm ${
                        isDark ? 'text-gray-300' : 'text-gray-700'
                      }`}>
                        {plan.targetAudience}
                      </p>
                    </div>

                    <div>
                      <p className={`text-sm font-medium mb-1 ${
                        isDark ? 'text-gray-400' : 'text-gray-600'
                      }`}>
                        Nội dung:
                      </p>
                      <p className={`text-sm line-clamp-3 ${
                        isDark ? 'text-gray-300' : 'text-gray-700'
                      }`}>
                        {plan.content}
                      </p>
                    </div>

                    {plan.keyPoints && plan.keyPoints.length > 0 && (
                      <div>
                        <p className={`text-sm font-medium mb-2 ${
                          isDark ? 'text-gray-400' : 'text-gray-600'
                        }`}>
                          Điểm chính:
                        </p>
                        <ul className="space-y-1">
                          {plan.keyPoints.slice(0, 3).map((point, idx) => (
                            <li key={idx} className={`text-sm flex items-start gap-2 ${
                              isDark ? 'text-gray-300' : 'text-gray-700'
                            }`}>
                              <span className="text-purple-500 mt-1">•</span>
                              <span>{point}</span>
                            </li>
                          ))}
                          {plan.keyPoints.length > 3 && (
                            <li className={`text-sm ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
                              +{plan.keyPoints.length - 3} điểm khác...
                            </li>
                          )}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className={`fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4`}>
          <div className={`w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl ${
            isDark ? 'bg-gray-800' : 'bg-white'
          } border ${isDark ? 'border-gray-700' : 'border-gray-200'} shadow-2xl`}>
            <div className="sticky top-0 z-10 flex items-center justify-between p-6 border-b ${isDark ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-white'}">
              <h2 className={`text-2xl font-bold ${
                isDark ? 'text-white' : 'text-gray-900'
              }`}>
                {editingPlan ? 'Chỉnh sửa Kế hoạch' : 'Tạo Kế hoạch Mới'}
              </h2>
              <button
                onClick={handleCloseForm}
                className={`p-2 rounded-lg transition-colors ${
                  isDark 
                    ? 'hover:bg-gray-700 text-gray-400' 
                    : 'hover:bg-gray-100 text-gray-600'
                }`}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              <div>
                <label className={`block text-sm font-medium mb-2 ${
                  isDark ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Ý tưởng liên kết <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.idea}
                  onChange={(e) => setFormData({ ...formData, idea: e.target.value })}
                  required
                  className={`w-full h-12 px-4 rounded-xl border ${
                    isDark 
                      ? 'bg-gray-900 border-gray-700 text-white' 
                      : 'bg-gray-50 border-gray-300 text-gray-900'
                  } focus:outline-none focus:ring-2 focus:ring-purple-500`}
                >
                  <option value="">-- Chọn ý tưởng --</option>
                  {ideas.map((idea) => (
                    <option key={idea._id} value={idea._id}>
                      {idea.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={`block text-sm font-medium mb-2 ${
                  isDark ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Đối tượng người đọc <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.targetAudience}
                  onChange={(e) => setFormData({ ...formData, targetAudience: e.target.value })}
                  placeholder="VD: Người dùng từ 18-35 tuổi, quan tâm công nghệ"
                  required
                  className={`w-full h-12 px-4 rounded-xl border ${
                    isDark 
                      ? 'bg-gray-900 border-gray-700 text-white placeholder-gray-500' 
                      : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'
                  } focus:outline-none focus:ring-2 focus:ring-purple-500`}
                />
              </div>

              <div>
                <label className={`block text-sm font-medium mb-2 ${
                  isDark ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Nội dung kế hoạch <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  placeholder="Nhập nội dung kế hoạch chi tiết..."
                  required
                  rows={6}
                  className={`w-full px-4 py-3 rounded-xl border resize-y ${
                    isDark 
                      ? 'bg-gray-900 border-gray-700 text-white placeholder-gray-500' 
                      : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'
                  } focus:outline-none focus:ring-2 focus:ring-purple-500`}
                />
              </div>

              <div>
                <label className={`block text-sm font-medium mb-2 ${
                  isDark ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Các điểm chính
                </label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={keyPointInput}
                    onChange={(e) => setKeyPointInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddKeyPoint())}
                    placeholder="Nhập điểm chính và nhấn Enter"
                    className={`flex-1 h-10 px-4 rounded-lg border ${
                      isDark 
                        ? 'bg-gray-900 border-gray-700 text-white placeholder-gray-500' 
                        : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'
                    } focus:outline-none focus:ring-2 focus:ring-purple-500`}
                  />
                  <button
                    type="button"
                    onClick={handleAddKeyPoint}
                    className={`h-10 px-4 rounded-lg font-medium ${
                      isDark 
                        ? 'bg-purple-600 hover:bg-purple-700 text-white' 
                        : 'bg-purple-600 hover:bg-purple-700 text-white'
                    }`}
                  >
                    Thêm
                  </button>
                </div>
                {formData.keyPoints.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {formData.keyPoints.map((point, idx) => (
                      <span
                        key={idx}
                        className={`inline-flex items-center gap-2 px-3 py-1 rounded-lg text-sm ${
                          isDark 
                            ? 'bg-purple-600/20 text-purple-300' 
                            : 'bg-purple-100 text-purple-700'
                        }`}
                      >
                        {point}
                        <button
                          type="button"
                          onClick={() => handleRemoveKeyPoint(idx)}
                          className="hover:text-red-400"
                        >
                          ✕
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className={`block text-sm font-medium mb-2 ${
                  isDark ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Trạng thái
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className={`w-full h-12 px-4 rounded-xl border ${
                    isDark 
                      ? 'bg-gray-900 border-gray-700 text-white' 
                      : 'bg-gray-50 border-gray-300 text-gray-900'
                  } focus:outline-none focus:ring-2 focus:ring-purple-500`}
                >
                  <option value="draft">Nháp</option>
                  <option value="review">Đang xem xét</option>
                  <option value="approved">Đã duyệt</option>
                  <option value="rejected">Từ chối</option>
                </select>
              </div>

              <div className="flex gap-4 pt-4 border-t ${isDark ? 'border-gray-700' : 'border-gray-200'}">
                <button
                  type="button"
                  onClick={handleCloseForm}
                  className={`flex-1 h-12 px-6 rounded-xl font-bold transition-colors ${
                    isDark 
                      ? 'bg-gray-700 hover:bg-gray-600 text-white' 
                      : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                  }`}
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className={`flex-1 h-12 px-6 rounded-xl font-bold transition-colors ${
                    isDark 
                      ? 'bg-purple-600 hover:bg-purple-700 text-white' 
                      : 'bg-purple-600 hover:bg-purple-700 text-white'
                  }`}
                >
                  {editingPlan ? 'Cập nhật' : 'Tạo mới'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ContentPlans;


