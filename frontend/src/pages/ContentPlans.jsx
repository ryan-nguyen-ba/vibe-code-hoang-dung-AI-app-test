import React, { useState, useEffect } from 'react';
import { FiFileText, FiPlus, FiEdit, FiTrash2, FiFilter, FiSearch, FiCalendar, FiZap } from 'react-icons/fi';
import { Loader2, CheckCircle2, XCircle, Clock, FileText, Sparkles, ArrowRight, ExternalLink } from 'lucide-react';
import { contentPlanAPI, ideaAPI } from '../services/api';
import { useDarkMode } from '../context/DarkModeContext';
import ErrorMessage from '../components/ErrorMessage';
import SuccessMessage from '../components/SuccessMessage';
import { motion } from 'framer-motion';

const ContentPlans = ({ onNavigateToBrief }) => {
  const { isDark } = useDarkMode();
  const [contentPlans, setContentPlans] = useState([]);
  const [ideas, setIdeas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingPlan, setEditingPlan] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIdeaId, setSelectedIdeaId] = useState('');
  const [stats, setStats] = useState(null);
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [selectedIdeaForGenerate, setSelectedIdeaForGenerate] = useState('');
  const [targetAudienceInput, setTargetAudienceInput] = useState('');
  const [recentlyApprovedPlan, setRecentlyApprovedPlan] = useState(null);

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
    e.stopPropagation();
    
    if (submitting) return;
    
    try {
      setError('');
      setSuccess('');
      setSubmitting(true);

      // Validation
      if (!formData.idea) {
        setError('Vui lòng chọn ý tưởng');
        setSubmitting(false);
        return;
      }

      if (!formData.content || !formData.content.trim()) {
        setError('Vui lòng nhập nội dung kế hoạch');
        setSubmitting(false);
        return;
      }

      if (!formData.targetAudience || !formData.targetAudience.trim()) {
        setError('Vui lòng nhập đối tượng người đọc');
        setSubmitting(false);
        return;
      }

      console.log('Submitting form data:', formData);

      let response;
      try {
        if (editingPlan) {
          response = await contentPlanAPI.update(editingPlan._id, formData);
        } else {
          response = await contentPlanAPI.create(formData);
        }

        console.log('API Response:', response);

        if (response && response.success) {
          setSuccess(editingPlan ? 'Cập nhật kế hoạch thành công! 🎉' : 'Tạo kế hoạch thành công! 🚀');
          handleCloseForm();
          await fetchContentPlans();
          await fetchStats();
          setTimeout(() => setSuccess(''), 3000);
        } else {
          // Handle validation errors or other errors from response
          let errorMsg = 'Có lỗi xảy ra khi tạo kế hoạch';
          
          if (response?.errors && Array.isArray(response.errors)) {
            errorMsg = response.errors.map(e => e.msg || e.message || String(e)).join(', ');
          } else if (response?.message) {
            errorMsg = response.message;
          } else if (response?.error) {
            errorMsg = response.error;
          }
          
          setError(errorMsg);
        }
      } catch (apiError) {
        // This will be caught by outer catch block
        throw apiError;
      }
    } catch (err) {
      console.error('Submit error:', err);
      console.error('Error details:', {
        message: err.message,
        response: err.response?.data,
        validationErrors: err.validationErrors,
        stack: err.stack,
      });
      
      // Handle different error formats
      let errorMessage = 'Có lỗi xảy ra. Vui lòng thử lại.';
      
      // Check if error has validation errors from interceptor
      if (err.validationErrors && Array.isArray(err.validationErrors)) {
        errorMessage = err.validationErrors.map(e => e.msg || e.message || String(e)).join(', ');
      }
      // Check response data directly
      else if (err.response?.data) {
        const errorData = err.response.data;
        
        // Handle validation errors array
        if (errorData.errors && Array.isArray(errorData.errors)) {
          errorMessage = errorData.errors.map(e => e.msg || e.message || String(e)).join(', ');
        }
        // Handle single error message
        else if (errorData.message) {
          errorMessage = errorData.message;
        }
        // Handle error string
        else if (errorData.error) {
          errorMessage = errorData.error;
        }
      }
      // Handle network errors
      else if (err.message) {
        if (err.message.includes('Network Error') || err.message.includes('Failed to fetch')) {
          errorMessage = 'Không thể kết nối đến server. Vui lòng kiểm tra kết nối mạng.';
        } else {
          errorMessage = err.message;
        }
      }
      
      setError(errorMessage);
    } finally {
      setSubmitting(false);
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

  const handleApprove = async (plan) => {
    if (!window.confirm('Bạn có chắc muốn duyệt kế hoạch này?')) return;

    try {
      setError('');
      setSuccess('');
      
      // Update status to approved
      const response = await contentPlanAPI.update(plan._id, {
        ...plan,
        status: 'approved',
      });

      if (response.success) {
        setSuccess('Duyệt kế hoạch thành công! ✅');
        setRecentlyApprovedPlan(plan._id);
        await fetchContentPlans();
        await fetchStats();
        setTimeout(() => {
          setSuccess('');
          setRecentlyApprovedPlan(null);
        }, 10000); // Show for 10 seconds
      } else {
        setError(response.error || 'Không thể duyệt kế hoạch');
      }
    } catch (err) {
      setError(err.message || 'Không thể duyệt kế hoạch');
    }
  };

  const handlePublishToContent = async (packId) => {
    if (!window.confirm('Xuất bản Content Plan này thành Content? Hành động này sẽ tạo một Content mới.')) return;

    try {
      setError('');
      setSuccess('');
      setSubmitting(true);

      const { packAPI } = await import('../services/api');
      const response = await packAPI.publishToContent(packId);
      
      if (response.success) {
        setSuccess('Đã xuất bản thành Content! 🎉 Xem trong Content Management.');
        await fetchContentPlans();
        await fetchStats();
      }
    } catch (err) {
      setError(err.message || 'Không thể xuất bản content');
    } finally {
      setSubmitting(false);
    }
  };

  const handleNavigateToBrief = (planId) => {
    // Store plan ID in sessionStorage to pre-select it in ContentBrief
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('selectedContentPlanId', planId);
    }
    
    // Use callback if provided (from App.jsx)
    if (onNavigateToBrief) {
      onNavigateToBrief(planId);
    } else {
      // Fallback: use hash navigation
      if (typeof window !== 'undefined') {
        window.location.hash = '#create-brief';
      }
    }
  };

  const handleOpenGenerateModal = () => {
    setShowGenerateModal(true);
    setSelectedIdeaForGenerate('');
    setTargetAudienceInput('');
    setError('');
  };

  const handleCloseGenerateModal = () => {
    setShowGenerateModal(false);
    setSelectedIdeaForGenerate('');
    setTargetAudienceInput('');
    setError('');
  };

  const handleGenerateFromIdea = async () => {
    if (!selectedIdeaForGenerate) {
      setError('Vui lòng chọn một ý tưởng');
      return;
    }

    // Tìm đầy đủ dữ liệu ý tưởng để gửi xuống backend (hỗ trợ Mock DB/demo)
    const selectedIdea = ideas.find((idea) => idea._id === selectedIdeaForGenerate);

    try {
      setGenerating(true);
      setError('');

      const response = await contentPlanAPI.generateFromIdea(selectedIdeaForGenerate, {
        provider: 'gemini',
        targetAudience: targetAudienceInput || null,
        ideaData: selectedIdea || null,
      });

      if (response.success) {
        setSuccess('Tạo kế hoạch nội dung thành công bằng AI! 🚀');
        handleCloseGenerateModal();
        await fetchContentPlans();
        await fetchStats();
        setTimeout(() => setSuccess(''), 5000);
      }
    } catch (err) {
      console.error('Generate error:', err);
      setError(err.message || 'Không thể tạo kế hoạch. Vui lòng thử lại.');
    } finally {
      setGenerating(false);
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
    <>
    <div className={`flex flex-col h-full overflow-hidden transition-colors ${
      isDark ? 'bg-gray-900' : 'bg-gray-50'
    }`}>
      <div className="flex-1 overflow-y-auto py-8 px-4">
        <div className="max-w-7xl mx-auto">
          {/* MAIN AREA: Content Plans */}
          <div>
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
                  Kế Hoạch Nội Dung
                </h1>
                <p className={`text-sm mt-0.5 ${
                  isDark ? 'text-gray-400' : 'text-gray-600'
                }`}>
                  Quản lý kế hoạch nội dung cho từng ý tưởng
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <motion.button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  handleOpenGenerateModal();
                }}
                type="button"
                className={`flex items-center gap-2 h-11 px-6 rounded-xl font-bold transition-all cursor-pointer ${
                  isDark 
                    ? 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white' 
                    : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white'
                } shadow-lg hover:shadow-xl`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Sparkles className="w-5 h-5" />
                Tạo bằng AI
              </motion.button>
              <motion.button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  handleOpenForm();
                }}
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
                Tạo Thủ Công
              </motion.button>
            </div>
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
                } focus:outline-none focus:ring-2 focus:ring-blue-500`}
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
                        ? 'bg-blue-600 text-white'
                        : 'bg-blue-600 text-white'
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
              <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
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
                      ? 'bg-gray-800 border-gray-700 hover:border-blue-500' 
                      : 'bg-white border-gray-200 hover:border-blue-300'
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
                            ? 'hover:bg-gray-700 text-gray-400 hover:text-blue-400' 
                            : 'hover:bg-gray-100 text-gray-600 hover:text-blue-600'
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

                  {/* Approval Action & Next Step Link */}
                  {plan.status === 'review' && (
                    <div className={`mb-4 p-3 rounded-lg border ${
                      isDark ? 'bg-blue-900/20 border-blue-800' : 'bg-blue-50 border-blue-200'
                    }`}>
                      <div className="flex items-center justify-between">
                        <span className={`text-sm font-medium ${
                          isDark ? 'text-blue-300' : 'text-blue-700'
                        }`}>
                          Đang chờ duyệt
                        </span>
                        <button
                          onClick={() => handleApprove(plan)}
                          className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                            isDark
                              ? 'bg-green-600 hover:bg-green-700 text-white'
                              : 'bg-green-600 hover:bg-green-700 text-white'
                          }`}
                        >
                          Duyệt
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Next Step Link for Approved Plans */}
                  {plan.status === 'approved' && (
                    <div className={`mb-4 p-4 rounded-lg border ${
                      isDark ? 'bg-green-900/20 border-green-800' : 'bg-green-50 border-green-200'
                    }`}>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className={`text-sm font-semibold mb-1 ${
                            isDark ? 'text-green-300' : 'text-green-700'
                          }`}>
                            ✅ Đã duyệt
                          </p>
                          <p className={`text-xs ${
                            isDark ? 'text-green-400' : 'text-green-600'
                          }`}>
                            Bước tiếp theo: Xuất bản hoặc tạo Content Generation
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handlePublishToContent(plan._id)}
                            disabled={submitting}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                              isDark
                                ? 'bg-purple-600 hover:bg-purple-700 text-white'
                                : 'bg-purple-600 hover:bg-purple-700 text-white'
                            } hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed`}
                          >
                            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <ExternalLink className="w-4 h-4" />}
                            Publish to Content
                          </button>
                          <button
                            onClick={() => handleNavigateToBrief(plan._id)}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                              isDark
                                ? 'bg-green-600 hover:bg-green-700 text-white'
                                : 'bg-green-600 hover:bg-green-700 text-white'
                            } hover:scale-105`}
                          >
                            Tạo Content Generation
                            <ArrowRight className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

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
                              <span className="text-blue-500 mt-1">•</span>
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
        </div> {/* Close MAIN AREA */}
        </div> {/* Close flex container */}
      </div>
    </div>

      {/* Form Modal - Render outside container to avoid z-index issues */}
    {showForm && (
      <div 
          className="fixed inset-0 bg-black/50 z-[9999] flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              handleCloseForm();
            }
          }}
        >
          <div 
            className={`w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl ${
              isDark ? 'bg-gray-800' : 'bg-white'
            } border ${isDark ? 'border-gray-700' : 'border-gray-200'} shadow-2xl`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={`sticky top-0 z-10 flex items-center justify-between p-6 border-b ${
              isDark ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-white'
            }`}>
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
                  } focus:outline-none focus:ring-2 focus:ring-blue-500`}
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
                  } focus:outline-none focus:ring-2 focus:ring-blue-500`}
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
                  } focus:outline-none focus:ring-2 focus:ring-blue-500`}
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
                    } focus:outline-none focus:ring-2 focus:ring-blue-500`}
                  />
                  <button
                    type="button"
                    onClick={handleAddKeyPoint}
                    className={`h-10 px-4 rounded-lg font-medium ${
                      isDark 
                        ? 'bg-blue-600 hover:bg-blue-700 text-white' 
                        : 'bg-blue-600 hover:bg-blue-700 text-white'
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
                            ? 'bg-blue-600/20 text-blue-300' 
                            : 'bg-blue-100 text-blue-700'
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
                  } focus:outline-none focus:ring-2 focus:ring-blue-500`}
                >
                  <option value="draft">Nháp</option>
                  <option value="review">Đang xem xét</option>
                  <option value="approved">Đã duyệt</option>
                  <option value="rejected">Từ chối</option>
                </select>
              </div>

              <div className={`flex gap-4 pt-4 border-t ${
                isDark ? 'border-gray-700' : 'border-gray-200'
              }`}>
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
                  disabled={submitting}
                  className={`flex-1 h-12 px-6 rounded-xl font-bold transition-colors flex items-center justify-center gap-2 ${
                    submitting
                      ? 'bg-gray-400 cursor-not-allowed text-white'
                      : isDark 
                        ? 'bg-blue-600 hover:bg-blue-700 text-white' 
                        : 'bg-blue-600 hover:bg-blue-700 text-white'
                  }`}
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Đang xử lý...</span>
                    </>
                  ) : (
                    editingPlan ? 'Cập nhật' : 'Tạo mới'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Generate Modal - Tạo kế hoạch bằng AI */}
      {showGenerateModal && (
        <div
          className="fixed inset-0 bg-black/50 z-[9999] flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              handleCloseGenerateModal();
            }
          }}
        >
          <div
            className={`w-full max-w-2xl max-h-[90vh] rounded-2xl ${
              isDark ? 'bg-gray-800' : 'bg-white'
            } border ${isDark ? 'border-gray-700' : 'border-gray-200'} shadow-2xl flex flex-col overflow-hidden`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header - Sticky */}
            <div className={`flex-shrink-0 flex items-center justify-between p-6 border-b ${
              isDark ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-white'
            }`}>
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${
                  isDark ? 'bg-blue-600/20' : 'bg-blue-100'
                }`}>
                  <Sparkles className={`w-5 h-5 ${
                    isDark ? 'text-blue-400' : 'text-blue-600'
                  }`} />
                </div>
                <div>
                  <h2 className={`text-2xl font-bold ${
                    isDark ? 'text-white' : 'text-gray-900'
                  }`}>
                    Tạo Kế Hoạch Bằng AI
                  </h2>
                  <p className={`text-sm ${
                    isDark ? 'text-gray-400' : 'text-gray-600'
                  }`}>
                    AI sẽ tự động tạo kế hoạch nội dung chi tiết từ ý tưởng
                  </p>
                </div>
              </div>
              <button
                onClick={handleCloseGenerateModal}
                className={`p-2 rounded-lg transition-colors ${
                  isDark
                    ? 'hover:bg-gray-700 text-gray-400'
                    : 'hover:bg-gray-100 text-gray-600'
                }`}
              >
                ✕
              </button>
            </div>

            {/* Content - Scrollable */}
            <div className="flex-1 overflow-y-auto min-h-0 p-6 space-y-6">
              {/* Error Message */}
              {error && <ErrorMessage message={error} onClose={() => setError('')} />}

              {/* Chọn ý tưởng */}
              <div>
                <label className={`block text-sm font-medium mb-2 ${
                  isDark ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Chọn ý tưởng <span className="text-red-500">*</span>
                </label>
                <select
                  value={selectedIdeaForGenerate}
                  onChange={(e) => setSelectedIdeaForGenerate(e.target.value)}
                  required
                  className={`w-full h-12 px-4 rounded-xl border ${
                    isDark
                      ? 'bg-gray-900 border-gray-700 text-white'
                      : 'bg-gray-50 border-gray-300 text-gray-900'
                  } focus:outline-none focus:ring-2 focus:ring-blue-500`}
                >
                  <option value="">-- Chọn ý tưởng --</option>
                  {ideas.map((idea) => (
                    <option key={idea._id} value={idea._id}>
                      {idea.title}
                    </option>
                  ))}
                </select>
                {selectedIdeaForGenerate && (
                  <div className={`mt-2 p-3 rounded-lg ${
                    isDark ? 'bg-gray-900/50' : 'bg-gray-50'
                  }`}>
                    <p className={`text-sm ${
                      isDark ? 'text-gray-400' : 'text-gray-600'
                    }`}>
                      {ideas.find(i => i._id === selectedIdeaForGenerate)?.description || 
                       ideas.find(i => i._id === selectedIdeaForGenerate)?.content?.substring(0, 100) + '...' || 
                       'Không có mô tả'}
                    </p>
                  </div>
                )}
              </div>

              {/* Đối tượng người đọc (tùy chọn) */}
              <div>
                <label className={`block text-sm font-medium mb-2 ${
                  isDark ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Đối tượng người đọc (tùy chọn)
                </label>
                <input
                  type="text"
                  value={targetAudienceInput}
                  onChange={(e) => setTargetAudienceInput(e.target.value)}
                  placeholder="VD: Người dùng từ 25-45 tuổi, quan tâm công nghệ (để trống để AI tự đề xuất)"
                  className={`w-full h-12 px-4 rounded-xl border ${
                    isDark
                      ? 'bg-gray-900 border-gray-700 text-white placeholder-gray-500'
                      : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'
                  } focus:outline-none focus:ring-2 focus:ring-blue-500`}
                />
                <p className={`text-xs mt-1 ${
                  isDark ? 'text-gray-500' : 'text-gray-500'
                }`}>
                  Nếu để trống, AI sẽ tự động xác định đối tượng phù hợp
                </p>
              </div>

              {/* Info box */}
              <div className={`p-4 rounded-xl ${
                isDark ? 'bg-blue-900/20 border border-blue-800/50' : 'bg-blue-50 border border-blue-200'
              }`}>
                <div className="flex items-start gap-3">
                  <Sparkles className={`w-5 h-5 mt-0.5 ${
                    isDark ? 'text-blue-400' : 'text-blue-600'
                  }`} />
                  <div>
                    <p className={`text-sm font-medium mb-1 ${
                      isDark ? 'text-blue-300' : 'text-blue-700'
                    }`}>
                      AI sẽ tự động tạo:
                    </p>
                    <ul className={`text-sm space-y-1 ${
                      isDark ? 'text-blue-200' : 'text-blue-600'
                    }`}>
                      <li>• Nội dung kế hoạch chi tiết</li>
                      <li>• Đối tượng người đọc phù hợp</li>
                      <li>• Các điểm chính cần triển khai</li>
                    </ul>
                  </div>
                </div>
              </div>

            </div>

            {/* Footer - Sticky */}
            <div className={`flex-shrink-0 flex gap-4 p-6 border-t ${
              isDark ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-white'
            }`}>
                <button
                  type="button"
                  onClick={handleCloseGenerateModal}
                  disabled={generating}
                  className={`flex-1 h-12 px-6 rounded-xl font-bold transition-colors ${
                    generating
                      ? 'bg-gray-400 cursor-not-allowed text-white'
                      : isDark 
                        ? 'bg-gray-700 hover:bg-gray-600 text-white' 
                        : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                  }`}
                >
                  Hủy
                </button>
                <button
                  type="button"
                  onClick={handleGenerateFromIdea}
                  disabled={generating || !selectedIdeaForGenerate}
                  className={`flex-1 h-12 px-6 rounded-xl font-bold transition-colors flex items-center justify-center gap-2 ${
                    generating || !selectedIdeaForGenerate
                      ? 'bg-gray-400 cursor-not-allowed text-white'
                      : isDark 
                        ? 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white' 
                        : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white'
                  }`}
                >
                  {generating ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Đang tạo bằng AI...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5" />
                      <span>Tạo Kế Hoạch</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
    </>
  );
};

export default ContentPlans;


