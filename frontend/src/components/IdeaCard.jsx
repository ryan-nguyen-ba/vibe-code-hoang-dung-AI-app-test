import React from 'react';
import { FiEdit2, FiTrash2, FiCalendar, FiTag, FiFileText } from 'react-icons/fi';
import { useDarkMode } from '../context/DarkModeContext';

const IdeaCard = ({ idea, onEdit, onDelete, onConvertToBrief, onLinkToBrief }) => {
  const { isDark } = useDarkMode();
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <div className={`p-6 rounded-2xl shadow-lg flex flex-col h-full transition-all hover:scale-[1.02] ${
      isDark
        ? 'bg-gray-800 border border-gray-700'
        : 'bg-white border border-gray-200'
    }`}>
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <h3 className={`text-xl font-semibold line-clamp-2 flex-1 ${
          isDark ? 'text-gray-100' : 'text-gray-900'
        }`}>
          {idea.title}
        </h3>
        <span
          className={`px-3 py-1 rounded-full text-xs font-medium ml-2 ${
            idea.status === 'new'
              ? isDark
                ? 'bg-blue-900 text-blue-300'
                : 'bg-blue-100 text-blue-700'
              : idea.status === 'shortlisted'
              ? isDark
                ? 'bg-yellow-900 text-yellow-300'
                : 'bg-yellow-100 text-yellow-700'
              : idea.status === 'approved'
              ? isDark
                ? 'bg-green-900 text-green-300'
                : 'bg-green-100 text-green-700'
              : isDark
                ? 'bg-gray-700 text-gray-300'
                : 'bg-gray-100 text-gray-700'
          }`}
        >
          {idea.status === 'new' ? 'Mới' : idea.status === 'shortlisted' ? 'Sơ tuyển' : idea.status === 'approved' ? 'Đã duyệt' : 'Lưu trữ'}
        </span>
      </div>

      {/* Persona & Industry Badges */}
      {(idea.persona || idea.industry || idea.priority) && (
        <div className="flex flex-wrap gap-2 mb-3">
          {idea.persona && (
            <span className={`px-2 py-1 text-xs rounded-full ${
              isDark ? 'bg-purple-500/20 text-purple-400' : 'bg-purple-100 text-purple-700'
            }`}>
              👤 {idea.persona}
            </span>
          )}
          {idea.industry && (
            <span className={`px-2 py-1 text-xs rounded-full ${
              isDark ? 'bg-blue-500/20 text-blue-400' : 'bg-blue-100 text-blue-700'
            }`}>
              🏢 {idea.industry}
            </span>
          )}
          {idea.priority && (
            <span className={`px-2 py-1 text-xs rounded-full ${
              idea.priority === 'high'
                ? isDark ? 'bg-red-500/20 text-red-400' : 'bg-red-100 text-red-700'
                : idea.priority === 'medium'
                ? isDark ? 'bg-yellow-500/20 text-yellow-400' : 'bg-yellow-100 text-yellow-700'
                : isDark ? 'bg-gray-500/20 text-gray-400' : 'bg-gray-100 text-gray-700'
            }`}>
              {idea.priority === 'high' ? '🔴 High' : idea.priority === 'medium' ? '🟡 Medium' : '⚪ Low'}
            </span>
          )}
        </div>
      )}

      {/* Content */}
      <p className={`mb-4 line-clamp-3 flex-1 ${
        isDark ? 'text-gray-300' : 'text-gray-600'
      }`}>{idea.content}</p>

      {/* Tags */}
      {idea.tags && idea.tags.length > 0 && (
        <div className="flex items-center gap-2 mb-4 flex-wrap">
          <FiTag className={`text-sm ${
            isDark ? 'text-gray-500' : 'text-gray-400'
          }`} />
          {idea.tags.map((tag, index) => (
            <span
              key={index}
              className={`text-xs px-2 py-1 rounded-lg ${
                isDark
                  ? 'bg-gray-700 text-gray-300'
                  : 'bg-gray-100 text-gray-600'
              }`}
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Footer */}
      <div className={`flex items-center justify-between pt-4 border-t ${
        isDark ? 'border-gray-700' : 'border-gray-200'
      }`}>
        <div className={`flex items-center gap-2 text-sm ${
          isDark ? 'text-gray-400' : 'text-gray-500'
        }`}>
          <FiCalendar className={isDark ? 'text-gray-500' : 'text-gray-400'} />
          {formatDate(idea.createdAt)}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {onLinkToBrief && (
            <button
              onClick={() => onLinkToBrief(idea)}
              className={`px-3 py-2 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
                isDark
                  ? 'bg-green-600 hover:bg-green-700 text-white'
                  : 'bg-green-600 hover:bg-green-700 text-white'
              }`}
              title="Tạo Content Generation từ ý tưởng này"
            >
              <FiFileText className="w-4 h-4" />
              <span>Tạo Content</span>
            </button>
          )}
          {onConvertToBrief && (
            <button
              onClick={() => onConvertToBrief(idea)}
              className={`p-2 rounded-lg transition-colors ${
                isDark
                  ? 'text-green-400 hover:bg-gray-700'
                  : 'text-green-600 hover:bg-green-50'
              }`}
              title="Chuyển đổi thành Content Generation (tự động)"
            >
              <FiFileText className="w-5 h-5" />
            </button>
          )}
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
  );
};

export default IdeaCard;


