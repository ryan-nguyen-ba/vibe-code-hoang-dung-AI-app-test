import React from 'react';
import { FiInbox, FiEdit2, FiTrash2 } from 'react-icons/fi';
import { useIdeas } from '../context/IdeaContext';
import { useDarkMode } from '../context/DarkModeContext';
import ErrorMessage from './ErrorMessage';

const IdeaList = ({ onEdit, onDelete }) => {
  const { ideas, loading, error } = useIdeas();
  const { isDark } = useDarkMode();

  // Ensure ideas is always an array
  const safeIdeas = Array.isArray(ideas) ? ideas : [];

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      draft: {
        label: 'Bản nháp',
        className: isDark 
          ? 'bg-gray-700 text-gray-300 border-gray-600' 
          : 'bg-gray-100 text-gray-700 border-gray-300'
      },
      'in-progress': {
        label: 'Đang làm',
        className: isDark 
          ? 'bg-blue-900 text-blue-300 border-blue-700' 
          : 'bg-blue-100 text-blue-700 border-blue-300'
      },
      published: {
        label: 'Đã xuất bản',
        className: isDark 
          ? 'bg-green-900 text-green-300 border-green-700' 
          : 'bg-green-100 text-green-700 border-green-300'
      }
    };

    const config = statusConfig[status] || statusConfig.draft;
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-medium border ${
        config.className
      }`}>
        {config.label}
      </span>
    );
  };

  if (loading) {
    return (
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
    );
  }

  if (error) {
    return (
      <ErrorMessage
        message={error}
        onRetry={() => window.location.reload()}
      />
    );
  }

  if (safeIdeas.length === 0) {
    return (
      <div className={`p-12 text-center rounded-2xl shadow-lg ${
        isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
      }`}>
        <FiInbox className={`w-16 h-16 mx-auto mb-4 ${
          isDark ? 'text-gray-600' : 'text-gray-300'
        }`} />
        <h3 className={`text-xl font-semibold mb-2 ${
          isDark ? 'text-gray-100' : 'text-gray-900'
        }`}>
          Chưa có ý tưởng nào
        </h3>
        <p className={isDark ? 'text-gray-400' : 'text-gray-600'}>
          Bắt đầu bằng cách tạo ý tưởng đầu tiên của bạn!
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {safeIdeas.map((idea) => (
        <div
          key={idea._id || Math.random()}
          className={`border rounded-xl p-6 transition-all hover:shadow-lg ${
            isDark
              ? 'border-gray-700 bg-gray-800'
              : 'border-gray-200 bg-white'
          }`}
        >
          {/* Card Header */}
          <div className="flex items-start justify-between mb-4">
            <h3 className={`text-lg font-semibold truncate flex-1 mr-2 ${
              isDark ? 'text-gray-100' : 'text-gray-900'
            }`} title={idea.title || 'Không có tiêu đề'}>
              {idea.title || 'Không có tiêu đề'}
            </h3>
            {getStatusBadge(idea.status || 'draft')}
          </div>

          {/* Card Body */}
          <div className="mb-4">
            <p className={`text-sm line-clamp-3 ${
              isDark ? 'text-gray-300' : 'text-gray-600'
            }`}>
              {idea.description || idea.content || 'Không có mô tả'}
            </p>
          </div>

          {/* Card Footer */}
          <div className={`pt-4 border-t ${
            isDark ? 'border-gray-700' : 'border-gray-200'
          }`}>
            {/* Tags/Persona/Industry Chips */}
            {idea.tags && idea.tags.length > 0 && (
              <div className="flex items-center gap-2 mb-3 flex-wrap">
                {idea.tags.slice(0, 2).map((tag, index) => (
                  <span
                    key={index}
                    className={`text-xs px-2 py-1 rounded-full ${
                      isDark
                        ? 'bg-gray-700 text-gray-300'
                        : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {tag}
                  </span>
                ))}
                {idea.tags.length > 2 && (
                  <span className={`text-xs ${
                    isDark ? 'text-gray-400' : 'text-gray-500'
                  }`}>
                    +{idea.tags.length - 2}
                  </span>
                )}
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-2">
              <button
                onClick={() => onEdit(idea)}
                className={`p-2 rounded-lg transition-colors ${
                  isDark
                    ? 'text-blue-400 hover:bg-gray-700'
                    : 'text-blue-600 hover:bg-blue-50'
                }`}
                title="Chỉnh sửa"
              >
                <FiEdit2 className="w-5 h-5" />
              </button>
              <button
                onClick={() => onDelete(idea._id)}
                className={`p-2 rounded-lg transition-colors ${
                  isDark
                    ? 'text-red-400 hover:bg-gray-700'
                    : 'text-red-600 hover:bg-red-50'
                }`}
                title="Xóa"
              >
                <FiTrash2 className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default IdeaList;


