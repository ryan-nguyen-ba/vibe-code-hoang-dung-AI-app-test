import React, { useState, useEffect } from 'react';
import { FiZap, FiPlus } from 'react-icons/fi';
import { Loader2 } from 'lucide-react';
import { useIdeas } from '../context/IdeaContext';
import { useDarkMode } from '../context/DarkModeContext';
import IdeaForm from '../components/IdeaForm';
import IdeaTable from '../components/IdeaTable';
import Toast from '../components/Toast';
import ErrorMessage from '../components/ErrorMessage';
import SuccessMessage from '../components/SuccessMessage';
import { ideaAPI } from '../services/api';

const BulkIdeaGenerator = ({ handleOpenForm: propHandleOpenForm, onNavigate }) => {
  const [persona, setPersona] = useState('');
  const [industry, setIndustry] = useState('');
  const [count, setCount] = useState(10);
  const [loading, setLoading] = useState(false);
  const [generatedIdeas, setGeneratedIdeas] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [suggestions, setSuggestions] = useState({ personas: [], industries: [] });
  const [showForm, setShowForm] = useState(false);
  const [editingIdea, setEditingIdea] = useState(null);
  const [toast, setToast] = useState(null);
  const { ideas, createIdea, updateIdea, deleteIdea, fetchIdeas, loading: ideasLoading } = useIdeas();
  const { isDark } = useDarkMode();

  // Fetch suggestions and ideas on mount
  useEffect(() => {
    fetchSuggestions();
    if (fetchIdeas) {
      fetchIdeas();
    }
  }, []);

  // Refresh ideas after generating
  useEffect(() => {
    if (generatedIdeas.length > 0 && fetchIdeas) {
      // Small delay to ensure backend has saved the ideas
      setTimeout(() => {
        fetchIdeas();
      }, 1000);
    }
  }, [generatedIdeas.length]);

  const fetchSuggestions = async () => {
    try {
      // Dùng API chung với baseURL VITE_API_URL
      const response = await ideaAPI.getAll({
        limit: 0,
        includeSuggestions: true,
      });
      if (response.success && response.data?.suggestions) {
        setSuggestions(response.data.suggestions);
      }
    } catch (err) {
      console.error('Error fetching suggestions:', err);
    }
  };

  const handleGenerate = async () => {
    if (!persona.trim() || !industry.trim()) {
      setError('Vui lòng nhập đầy đủ Persona và Ngành nghề');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');
    setGeneratedIdeas([]);

    try {
      // Sử dụng ideaAPI.generateAndSaveBulk với baseURL chung
      const response = await ideaAPI.generateAndSaveBulk({
        persona: persona.trim(),
        industry: industry.trim(),
        count,
        provider: 'gemini',
      });

      if (response.success) {
        setGeneratedIdeas(response.data);
        
        // Check if count matches
        const actualCount = response.count;
        const requestedCount = response.requestedCount || count;
        
        if (actualCount === requestedCount) {
          setSuccess(`✅ Đã tạo thành công ${actualCount} ý tưởng chuyên nghiệp!`);
        } else {
          setSuccess(`✅ Đã tạo ${actualCount}/${requestedCount} ý tưởng (${response.metadata?.attempts || 1} lần thử)`);
        }

        // Refresh lại danh sách idea global để Trang chủ thấy ngay
        if (typeof fetchIdeas === 'function') {
          fetchIdeas();
        }

        // Clear form
        setPersona('');
        setIndustry('');
      } else {
        setError(response.message || 'Không thể tạo ý tưởng');
      }
    } catch (err) {
      console.error('Generate error:', err);
      setError(
        err.response?.data?.error || 
        err.response?.data?.message ||
        'Có lỗi xảy ra khi tạo ý tưởng. Vui lòng thử lại.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleOpenForm = () => {
    setEditingIdea(null);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingIdea(null);
  };

  const handleSubmit = async (formData) => {
    try {
      if (editingIdea) {
        await updateIdea(editingIdea._id, formData);
        setToast({ message: 'Cập nhật ý tưởng thành công! 🎉', type: 'success' });
      } else {
        await createIdea(formData);
        setToast({ message: 'Tạo ý tưởng mới thành công! 🚀', type: 'success' });
      }
      handleCloseForm();
      if (fetchIdeas) {
        fetchIdeas();
      }
    } catch (error) {
      setToast({ message: error.message || 'Có lỗi xảy ra', type: 'error' });
    }
  };

  const handleEdit = (idea) => {
    setEditingIdea(idea);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa ý tưởng này?')) return;
    try {
      await deleteIdea(id);
      setToast({ message: 'Xóa ý tưởng thành công!', type: 'success' });
      if (fetchIdeas) {
        fetchIdeas();
      }
    } catch (error) {
      setToast({ message: error.message || 'Không thể xóa ý tưởng', type: 'error' });
    }
  };

  const handleConvertToBrief = async (idea) => {
    try {
      const response = await ideaAPI.convertToBrief(idea._id);
      if (response.success) {
        if (typeof window !== 'undefined') {
          const briefId = response.data._id || response.data.brief_id || response.data.id;
          if (briefId) {
            sessionStorage.setItem('selectedBriefId', briefId);
          }
        }
        setToast({ message: 'Đã chuyển đổi ý tưởng thành brief!', type: 'success' });
        if (fetchIdeas) {
          fetchIdeas();
        }
      }
    } catch (error) {
      setToast({ message: error.message || 'Không thể chuyển đổi ý tưởng', type: 'error' });
    }
  };

  const handleLinkToBrief = (idea) => {
    try {
      if (typeof window !== 'undefined') {
        sessionStorage.setItem('selectedIdeaForBrief', JSON.stringify({
          _id: idea._id,
          title: idea.title,
          description: idea.description,
          content: idea.content,
          persona: idea.persona,
          industry: idea.industry,
          tags: idea.tags || [],
        }));
      }
      setToast({ message: 'Đã liên kết ý tưởng với Brief. Chuyển đến trang Briefs...', type: 'success' });
      // Navigate to briefs page
      if (onNavigate) {
        onNavigate('briefs');
      } else if (propHandleOpenForm && typeof propHandleOpenForm === 'function') {
        // Fallback
        propHandleOpenForm('briefs');
      }
    } catch (error) {
      setToast({ message: error.message || 'Không thể liên kết ý tưởng', type: 'error' });
    }
  };

  return (
    <div className={`flex flex-col h-full overflow-hidden transition-colors ${
      isDark ? 'bg-gray-900' : 'bg-gray-50'
    }`}>
      <div className="flex-1 overflow-y-auto py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className={`text-4xl font-bold mb-2 flex items-center justify-center gap-3 ${
            isDark ? 'text-gray-100' : 'text-gray-900'
          }`}>
            <FiZap className="text-yellow-500" />
            Bulk Idea Generator
          </h1>
          <p className={isDark ? 'text-gray-400' : 'text-gray-600'}>
            Tạo hàng loạt ý tưởng nội dung chỉ với vài thông tin
          </p>
        </div>

        {/* Main Card */}
        <div className={`rounded-xl shadow-lg p-8 mb-8 ${
          isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white'
        }`}>
          <div className="grid md:grid-cols-2 gap-6 mb-6">
            {/* Persona Input */}
            <div>
              <label className={`block text-sm font-medium mb-2 ${
                isDark ? 'text-gray-300' : 'text-gray-700'
              }`}>
                Đối tượng khách hàng (Persona) *
              </label>
              <input
                type="text"
                value={persona}
                onChange={(e) => setPersona(e.target.value)}
                placeholder="VD: Doanh nghiệp vừa và nhỏ"
                className={`w-full px-4 py-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  isDark 
                    ? 'bg-gray-700 border border-gray-600 text-gray-100 placeholder-gray-400' 
                    : 'bg-white border border-gray-300 text-gray-900'
                }`}
              />
              {suggestions.personas.length > 0 && (
                <div className="mt-2">
                  <p className="text-xs text-gray-500 mb-1">Gợi ý:</p>
                  <div className="flex flex-wrap gap-2">
                    {suggestions.personas.slice(0, 4).map((p) => (
                      <button
                        key={p}
                        onClick={() => setPersona(p)}
                        className="text-xs px-3 py-1 bg-gray-100 hover:bg-gray-200 rounded-full text-gray-700 transition-colors"
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Industry Input */}
            <div>
              <label className={`block text-sm font-medium mb-2 ${
                isDark ? 'text-gray-300' : 'text-gray-700'
              }`}>
                Ngành nghề (Industry) *
              </label>
              <input
                type="text"
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                placeholder="VD: Công nghệ & AI"
                className={`w-full px-4 py-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  isDark 
                    ? 'bg-gray-700 border border-gray-600 text-gray-100 placeholder-gray-400' 
                    : 'bg-white border border-gray-300 text-gray-900'
                }`}
              />
              {suggestions.industries.length > 0 && (
                <div className="mt-2">
                  <p className="text-xs text-gray-500 mb-1">Gợi ý:</p>
                  <div className="flex flex-wrap gap-2">
                    {suggestions.industries.slice(0, 4).map((ind) => (
                      <button
                        key={ind}
                        onClick={() => setIndustry(ind)}
                        className="text-xs px-3 py-1 bg-gray-100 hover:bg-gray-200 rounded-full text-gray-700 transition-colors"
                      >
                        {ind}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Count Slider */}
          <div className="mb-6">
            <label className={`block text-sm font-medium mb-2 ${
              isDark ? 'text-gray-300' : 'text-gray-700'
            }`}>
              Số lượng ý tưởng: <span className="text-blue-600 font-bold">{count}</span>
            </label>
            <input
              type="range"
              min="1"
              max="20"
              value={count}
              onChange={(e) => setCount(parseInt(e.target.value))}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>1</span>
              <span>10</span>
              <span>20</span>
            </div>
          </div>

          {/* Buttons Row */}
          <div className="flex gap-3">
            <button
              onClick={handleGenerate}
              disabled={loading || !persona.trim() || !industry.trim()}
              className={`
                flex-1 py-4 px-6 rounded-lg font-medium text-white text-lg
                transition-all flex items-center justify-center gap-2
                ${
                  loading || !persona.trim() || !industry.trim()
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 active:scale-95'
                }
              `}
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin w-5 h-5" />
                  Generating...
                </>
              ) : (
                <>
                  <FiZap className="w-5 h-5" />
                  Generate Ideas
                </>
              )}
            </button>
            
            <button
              onClick={handleOpenForm}
              className={`
                px-6 py-4 rounded-lg font-medium transition-all flex items-center justify-center gap-2
                ${
                  isDark
                    ? 'bg-gray-700 text-white hover:bg-gray-600 border border-gray-600'
                    : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300'
                }
              `}
            >
              <FiPlus className="w-5 h-5" />
              <span className="hidden sm:inline">Thêm thủ công</span>
              <span className="sm:hidden">Thêm</span>
            </button>
          </div>

          {/* Error Message */}
          {error && (
            <ErrorMessage
              message={error}
              onRetry={handleGenerate}
              className="mt-4"
            />
          )}

          {/* Success Message */}
          {success && (
            <SuccessMessage
              message={success}
              onDismiss={() => setSuccess('')}
              className="mt-4"
            />
          )}
        </div>

        {/* Generated Ideas Display */}
        {generatedIdeas.length > 0 && (
          <div className={`rounded-lg border overflow-hidden ${
            isDark ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-white'
          }`}>
            <div className={`px-6 py-4 border-b ${
              isDark ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-gray-50'
            }`}>
              <h2 className={`text-xl font-bold ${
                isDark ? 'text-gray-100' : 'text-gray-900'
              }`}>
                🎯 Ý tưởng đã tạo ({generatedIdeas.length})
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className={isDark ? 'bg-gray-800 border-b border-gray-700' : 'bg-gray-50 border-b border-gray-200'}>
                    <th className={`px-6 py-4 text-left text-xs font-medium uppercase tracking-wider ${
                      isDark ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      #
                    </th>
                    <th className={`px-6 py-4 text-left text-xs font-medium uppercase tracking-wider ${
                      isDark ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      Tiêu đề
                    </th>
                    <th className={`px-6 py-4 text-left text-xs font-medium uppercase tracking-wider ${
                      isDark ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      Mô tả
                    </th>
                    <th className={`px-6 py-4 text-left text-xs font-medium uppercase tracking-wider ${
                      isDark ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      Lý do
                    </th>
                    <th className={`px-6 py-4 text-left text-xs font-medium uppercase tracking-wider ${
                      isDark ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      Tags
                    </th>
                  </tr>
                </thead>
                <tbody className={isDark ? 'bg-gray-800 divide-y divide-gray-700' : 'bg-white divide-y divide-gray-200'}>
                  {generatedIdeas.map((idea, index) => (
                    <tr
                      key={index}
                      className={`transition-colors ${
                        isDark 
                          ? 'hover:bg-gray-700 border-b border-gray-700' 
                          : 'hover:bg-gray-50 border-b border-gray-200'
                      }`}
                    >
                      <td className={`px-6 py-4 whitespace-nowrap ${
                        isDark ? 'text-gray-300' : 'text-gray-600'
                      }`}>
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                          isDark ? 'bg-blue-900 text-blue-300' : 'bg-blue-100 text-blue-600'
                        }`}>
                          {index + 1}
                        </div>
                      </td>
                      <td className={`px-6 py-4 ${
                        isDark ? 'text-gray-100' : 'text-gray-900'
                      }`}>
                        <div className="font-medium">{idea.title || 'Không có tiêu đề'}</div>
                      </td>
                      <td className={`px-6 py-4 ${
                        isDark ? 'text-gray-300' : 'text-gray-600'
                      }`}>
                        <div className="max-w-md truncate" title={idea.description || ''}>
                          {idea.description || 'Không có mô tả'}
                        </div>
                      </td>
                      <td className={`px-6 py-4 ${
                        isDark ? 'text-gray-300' : 'text-gray-600'
                      }`}>
                        <div className="max-w-md truncate" title={idea.content || ''}>
                          {idea.content || 'Không có lý do'}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        {idea.tags && idea.tags.length > 0 ? (
                          <div className="flex items-center gap-2 flex-wrap">
                            {idea.tags.slice(0, 3).map((tag, i) => (
                              <span
                                key={i}
                                className={`text-xs px-2 py-1 rounded ${
                                  isDark
                                    ? 'bg-gray-700 text-gray-300'
                                    : 'bg-gray-100 text-gray-600'
                                }`}
                              >
                                {tag}
                              </span>
                            ))}
                            {idea.tags.length > 3 && (
                              <span className={`text-xs ${
                                isDark ? 'text-gray-400' : 'text-gray-500'
                              }`}>
                                +{idea.tags.length - 3}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className={`text-sm ${
                            isDark ? 'text-gray-500' : 'text-gray-400'
                          }`}>
                            Không có tags
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            <div className={`mt-6 p-4 rounded-lg ${
              isDark 
                ? 'bg-blue-900/30 border border-blue-700' 
                : 'bg-blue-50 border border-blue-200'
            }`}>
              <p className={`text-sm ${
                isDark ? 'text-blue-300' : 'text-blue-800'
              }`}>
                <strong>✅ Đã lưu:</strong> Tất cả {generatedIdeas.length} ý tưởng đã được lưu vào danh sách của bạn. 
                Xem tại <strong>Trang chủ</strong>!
              </p>
            </div>
          </div>
        )}

        {/* Info Note */}
        <div className={`mt-6 p-4 rounded-lg ${
          isDark 
            ? 'bg-purple-900/30 border border-purple-700' 
            : 'bg-purple-50 border border-purple-200'
        }`}>
          <p className={`text-sm ${
            isDark ? 'text-purple-300' : 'text-purple-800'
          }`}>
            <strong>💡 Mẹo:</strong> Cung cấp thông tin chi tiết về persona và ngành nghề 
            để nhận được ý tưởng chất lượng cao và phù hợp hơn.
          </p>
        </div>

        {/* All Saved Ideas Table */}
        <div className={`mt-8 rounded-xl shadow-lg overflow-hidden ${
          isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white'
        }`}>
          <div className={`px-6 py-4 border-b ${
            isDark ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-gray-50'
          }`}>
            <h2 className={`text-xl font-bold flex items-center gap-2 ${
              isDark ? 'text-gray-100' : 'text-gray-900'
            }`}>
              📋 Tất cả ý tưởng đã lưu ({ideas?.length || 0})
            </h2>
            <p className={`text-sm mt-1 ${
              isDark ? 'text-gray-400' : 'text-gray-600'
            }`}>
              Danh sách tất cả các ý tưởng đã được tạo và lưu trong hệ thống
            </p>
          </div>
          
          {ideasLoading ? (
            <div className="text-center py-12">
              <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-blue-500" />
              <p className={isDark ? 'text-gray-400' : 'text-gray-600'}>Đang tải...</p>
            </div>
          ) : (
            <div className="p-6">
              <IdeaTable
                ideas={ideas || []}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onConvertToBrief={handleConvertToBrief}
                onLinkToBrief={handleLinkToBrief}
              />
            </div>
          )}
        </div>
      </div>

      {/* Idea Form Modal */}
      {showForm && (
        <IdeaForm
          idea={editingIdea}
          onSubmit={handleSubmit}
          onClose={handleCloseForm}
        />
      )}

      {/* Toast Notification */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
      </div>
    </div>
  );
};

export default BulkIdeaGenerator;

