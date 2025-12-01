import React from 'react';
import { FiFileText, FiEdit, FiCheckCircle, FiTag } from 'react-icons/fi';
import { useIdeas } from '../context/IdeaContext';
import { useDarkMode } from '../context/DarkModeContext';

const Dashboard = () => {
  const { stats, loading } = useIdeas();
  const { isDark } = useDarkMode();

  if (loading || !stats) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {[1, 2, 3].map((i) => (
          <div key={i} className={`p-6 rounded-2xl shadow-lg animate-pulse ${
            isDark ? 'bg-gray-800' : 'bg-white'
          }`}>
            <div className={`h-4 rounded w-1/2 mb-4 ${
              isDark ? 'bg-gray-700' : 'bg-gray-200'
            }`}></div>
            <div className={`h-8 rounded w-1/3 ${
              isDark ? 'bg-gray-700' : 'bg-gray-200'
            }`}></div>
          </div>
        ))}
      </div>
    );
  }

  const statsCards = [
    {
      label: 'Tổng ý tưởng',
      value: stats.total,
      icon: FiFileText,
      color: isDark ? 'text-blue-400' : 'text-blue-600',
      bgColor: isDark ? 'bg-blue-900' : 'bg-blue-100',
    },
    {
      label: 'Bản nháp',
      value: stats.draft,
      icon: FiEdit,
      color: isDark ? 'text-yellow-400' : 'text-yellow-600',
      bgColor: isDark ? 'bg-yellow-900' : 'bg-yellow-100',
    },
    {
      label: 'Đã xuất bản',
      value: stats.published,
      icon: FiCheckCircle,
      color: isDark ? 'text-green-400' : 'text-green-600',
      bgColor: isDark ? 'bg-green-900' : 'bg-green-100',
    },
  ];

  return (
    <div className="mb-8">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        {statsCards.map((stat, index) => (
          <div key={index} className={`p-6 rounded-2xl shadow-lg transition-all hover:scale-105 ${
            isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
          }`}>
            <div className="flex items-center justify-between">
              <div>
                <p className={`text-sm mb-1 ${
                  isDark ? 'text-gray-400' : 'text-gray-600'
                }`}>{stat.label}</p>
                <p className={`text-3xl font-bold ${
                  isDark ? 'text-gray-100' : 'text-gray-900'
                }`}>{stat.value}</p>
              </div>
              <div className={`${stat.bgColor} ${stat.color} p-3 rounded-full`}>
                <stat.icon className="w-6 h-6" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Popular Tags */}
      {stats.popularTags && stats.popularTags.length > 0 && (
        <div className={`p-6 rounded-2xl shadow-lg ${
          isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
        }`}>
          <div className="flex items-center gap-2 mb-4">
            <FiTag className={isDark ? 'text-blue-400' : 'text-blue-600'} />
            <h3 className={`text-lg font-semibold ${
              isDark ? 'text-gray-100' : 'text-gray-900'
            }`}>Tags phổ biến</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {stats.popularTags.map((tag, index) => (
              <span
                key={index}
                className={`px-3 py-1 rounded-full text-sm flex items-center gap-2 ${
                  isDark
                    ? 'bg-gray-700 text-gray-300'
                    : 'bg-gray-100 text-gray-700'
                }`}
              >
                {tag.name}
                <span className={`text-xs px-2 py-0.5 rounded-full ${
                  isDark
                    ? 'bg-gray-600 text-gray-200'
                    : 'bg-gray-200 text-gray-600'
                }`}>
                  {tag.count}
                </span>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;


