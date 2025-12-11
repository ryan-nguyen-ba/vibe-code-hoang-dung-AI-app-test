import React, { useState } from 'react';
import { FiInbox, FiEdit2, FiTrash2, FiCheck, FiFileText } from 'react-icons/fi';
import { useIdeas } from '../context/IdeaContext';
import { useDarkMode } from '../context/DarkModeContext';
import ErrorMessage from './ErrorMessage';
import IdeaCard from './IdeaCard';

const IdeaList = ({ onEdit, onDelete, onConvertToBrief, onLinkToBrief }) => {
  const { ideas, loading, error, updateIdea } = useIdeas();
  const { isDark } = useDarkMode();
  const [selectedIds, setSelectedIds] = useState([]);
  const [showBulkActions, setShowBulkActions] = useState(false);

  // Ensure ideas is always an array
  const safeIdeas = Array.isArray(ideas) ? ideas : [];

  const handleSelectAll = () => {
    if (selectedIds.length === safeIdeas.length) {
      setSelectedIds([]);
      setShowBulkActions(false);
    } else {
      setSelectedIds(safeIdeas.map(idea => idea._id));
      setShowBulkActions(true);
    }
  };

  const handleSelectIdea = (ideaId) => {
    setSelectedIds(prev => {
      const newSelection = prev.includes(ideaId)
        ? prev.filter(id => id !== ideaId)
        : [...prev, ideaId];
      setShowBulkActions(newSelection.length > 0);
      return newSelection;
    });
  };

  const handleBulkStatusChange = async (newStatus) => {
    try {
      await Promise.all(
        selectedIds.map(id => {
          const idea = safeIdeas.find(i => i._id === id);
          return updateIdea(id, { ...idea, status: newStatus });
        })
      );
      setSelectedIds([]);
      setShowBulkActions(false);
    } catch (err) {
      console.error('Bulk update error:', err);
    }
  };

  const handleBulkDelete = async () => {
    if (!window.confirm(`Delete ${selectedIds.length} ideas?`)) return;
    try {
      await Promise.all(selectedIds.map(id => onDelete(id)));
      setSelectedIds([]);
      setShowBulkActions(false);
    } catch (err) {
      console.error('Bulk delete error:', err);
    }
  };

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
    <>
      {/* Bulk Actions Bar */}
      {showBulkActions && (
        <div className={`mb-4 p-4 rounded-xl border flex items-center justify-between ${
          isDark ? 'bg-blue-500/10 border-blue-500/30' : 'bg-blue-50 border-blue-200'
        }`}>
          <div className="flex items-center gap-3">
            <span className={`font-medium ${isDark ? 'text-blue-400' : 'text-blue-700'}`}>
              {selectedIds.length} selected
            </span>
            <button
              onClick={handleSelectAll}
              className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
                isDark
                  ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Deselect All
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleBulkStatusChange('shortlisted')}
              className="px-4 py-2 rounded-lg text-sm font-medium bg-yellow-600 hover:bg-yellow-700 text-white"
            >
              Mark Shortlisted
            </button>
            <button
              onClick={() => handleBulkStatusChange('approved')}
              className="px-4 py-2 rounded-lg text-sm font-medium bg-green-600 hover:bg-green-700 text-white"
            >
              Approve
            </button>
            <button
              onClick={handleBulkDelete}
              className="px-4 py-2 rounded-lg text-sm font-medium bg-red-600 hover:bg-red-700 text-white"
            >
              Delete
            </button>
          </div>
        </div>
      )}

      {/* Select All Checkbox */}
      <div className="mb-4 flex items-center gap-2">
        <input
          type="checkbox"
          checked={selectedIds.length === safeIdeas.length && safeIdeas.length > 0}
          onChange={handleSelectAll}
          className="w-4 h-4 rounded"
        />
        <label className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
          Select All ({safeIdeas.length} ideas)
        </label>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {safeIdeas.map((idea) => (
        <div
          key={idea._id || Math.random()}
          className={`border rounded-xl p-6 transition-all hover:shadow-lg relative ${
            selectedIds.includes(idea._id)
              ? isDark
                ? 'border-blue-500 bg-blue-500/10'
                : 'border-blue-400 bg-blue-50'
              : isDark
                ? 'border-gray-700 bg-gray-800'
                : 'border-gray-200 bg-white'
          }`}
        >
          {/* Checkbox */}
          <input
            type="checkbox"
            checked={selectedIds.includes(idea._id)}
            onChange={() => handleSelectIdea(idea._id)}
            className="absolute top-4 left-4 w-4 h-4 rounded"
          />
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
            <div className="flex items-center justify-end gap-2 flex-wrap">
              {onLinkToBrief && (
                <button
                  onClick={() => onLinkToBrief(idea)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
                    isDark
                      ? 'bg-green-600 hover:bg-green-700 text-white'
                      : 'bg-green-600 hover:bg-green-700 text-white'
                  }`}
                        title="Tạo Content Generation từ ý tưởng này"
                      >
                        <FiFileText className="w-3.5 h-3.5" />
                        <span>Tạo Content</span>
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
      ))}
      </div>
    </>
  );
};

export default IdeaList;


