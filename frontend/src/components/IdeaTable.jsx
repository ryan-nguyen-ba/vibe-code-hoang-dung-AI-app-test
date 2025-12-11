import React from 'react';
import { FiEdit2, FiTrash2, FiFileText, FiCalendar } from 'react-icons/fi';
import { useDarkMode } from '../context/DarkModeContext';

const IdeaTable = ({ ideas, onEdit, onDelete, onConvertToBrief, onLinkToBrief }) => {
  const { isDark } = useDarkMode();

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const getStatusLabel = (status) => {
    const labels = {
      new: 'Mới',
      shortlisted: 'Sơ tuyển',
      approved: 'Đã duyệt',
      archived: 'Lưu trữ',
    };
    return labels[status] || status;
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'new':
        return isDark ? 'bg-blue-500/20 text-blue-400' : 'bg-blue-100 text-blue-700';
      case 'shortlisted':
        return isDark ? 'bg-yellow-500/20 text-yellow-400' : 'bg-yellow-100 text-yellow-700';
      case 'approved':
        return isDark ? 'bg-green-500/20 text-green-400' : 'bg-green-100 text-green-700';
      case 'archived':
        return isDark ? 'bg-gray-500/20 text-gray-400' : 'bg-gray-100 text-gray-700';
      default:
        return isDark ? 'bg-gray-500/20 text-gray-400' : 'bg-gray-100 text-gray-700';
    }
  };

  if (!ideas || ideas.length === 0) {
    return (
      <div className={`text-center py-12 rounded-xl ${isDark ? 'bg-gray-800 text-gray-400' : 'bg-white text-gray-600'}`}>
        <p>Không có ý tưởng nào</p>
      </div>
    );
  }

  return (
    <div className={`rounded-xl overflow-hidden border ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className={isDark ? 'bg-gray-800' : 'bg-gray-50'}>
            <tr>
              <th className={`px-4 py-3 text-left text-xs font-medium uppercase tracking-wider ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                ID
              </th>
              <th className={`px-4 py-3 text-left text-xs font-medium uppercase tracking-wider ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                Title
              </th>
              <th className={`px-4 py-3 text-left text-xs font-medium uppercase tracking-wider ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                Persona
              </th>
              <th className={`px-4 py-3 text-left text-xs font-medium uppercase tracking-wider ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                Industry
              </th>
              <th className={`px-4 py-3 text-left text-xs font-medium uppercase tracking-wider ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                Status
              </th>
              <th className={`px-4 py-3 text-left text-xs font-medium uppercase tracking-wider ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                Created
              </th>
              <th className={`px-4 py-3 text-left text-xs font-medium uppercase tracking-wider ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                Content Generation
              </th>
              <th className={`px-4 py-3 text-right text-xs font-medium uppercase tracking-wider ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                Actions
              </th>
            </tr>
          </thead>
          <tbody className={`divide-y ${isDark ? 'divide-gray-700 bg-gray-800' : 'divide-gray-200 bg-white'}`}>
            {ideas.map((idea, index) => (
              <tr 
                key={idea._id || index}
                className={`transition-colors ${isDark ? 'hover:bg-gray-750' : 'hover:bg-gray-50'}`}
              >
                <td className={`px-4 py-4 whitespace-nowrap text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                  #{index + 1}
                </td>
                <td className={`px-4 py-4 text-sm ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                  <div className="max-w-md">
                    <div className="font-medium line-clamp-2">{idea.title}</div>
                    {idea.description && (
                      <div className={`text-xs mt-1 line-clamp-1 ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
                        {idea.description}
                      </div>
                    )}
                  </div>
                </td>
                <td className={`px-4 py-4 whitespace-nowrap text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  {idea.persona ? (
                    <span className={`px-2 py-1 text-xs rounded-full ${isDark ? 'bg-purple-500/20 text-purple-400' : 'bg-purple-100 text-purple-700'}`}>
                      {idea.persona}
                    </span>
                  ) : (
                    <span className={isDark ? 'text-gray-600' : 'text-gray-400'}>-</span>
                  )}
                </td>
                <td className={`px-4 py-4 whitespace-nowrap text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  {idea.industry ? (
                    <span className={`px-2 py-1 text-xs rounded-full ${isDark ? 'bg-blue-500/20 text-blue-400' : 'bg-blue-100 text-blue-700'}`}>
                      {idea.industry}
                    </span>
                  ) : (
                    <span className={isDark ? 'text-gray-600' : 'text-gray-400'}>-</span>
                  )}
                </td>
                <td className="px-4 py-4 whitespace-nowrap">
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(idea.status)}`}>
                    {getStatusLabel(idea.status)}
                  </span>
                </td>
                <td className={`px-4 py-4 whitespace-nowrap text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                  <div className="flex items-center gap-1">
                    <FiCalendar className="w-3 h-3" />
                    {formatDate(idea.createdAt)}
                  </div>
                </td>
                <td className={`px-4 py-4 text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  {idea.linked_brief_id ? (
                    <div className="flex flex-col gap-1">
                      <span className={`px-2 py-1 text-xs rounded-full flex items-center gap-1 w-fit ${isDark ? 'bg-green-500/20 text-green-400' : 'bg-green-100 text-green-700'}`}>
                        <FiFileText className="w-3 h-3" />
                        Đã liên kết
                      </span>
                      {idea.linked_brief_id.title && (
                        <span className={`text-xs truncate max-w-[200px] ${isDark ? 'text-gray-400' : 'text-gray-600'}`} title={idea.linked_brief_id.title}>
                          {idea.linked_brief_id.title}
                        </span>
                      )}
                      {idea.linked_brief_id.status && (
                        <span className={`text-xs ${idea.linked_brief_id.status === 'approved' ? (isDark ? 'text-green-400' : 'text-green-600') : idea.linked_brief_id.status === 'review' ? (isDark ? 'text-yellow-400' : 'text-yellow-600') : (isDark ? 'text-gray-400' : 'text-gray-600')}`}>
                          {idea.linked_brief_id.status === 'approved' ? '✓ Đã duyệt' : idea.linked_brief_id.status === 'review' ? '⏳ Đang xem xét' : '📝 Bản nháp'}
                        </span>
                      )}
                    </div>
                  ) : (
                    <span className={isDark ? 'text-gray-600' : 'text-gray-400'}>-</span>
                  )}
                </td>
                <td className="px-4 py-4 whitespace-nowrap text-right text-sm">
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
                        <FiFileText className="w-4 h-4" />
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
                      <FiEdit2 className="w-4 h-4" />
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
                      <FiTrash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default IdeaTable;

