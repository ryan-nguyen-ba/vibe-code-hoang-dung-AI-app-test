import React, { useEffect, useState } from 'react';
import { FiBarChart2 } from 'react-icons/fi';
import { analyticsAPI } from '../services/api';
import { useDarkMode } from '../context/DarkModeContext';
import ErrorMessage from '../components/ErrorMessage';

const AnalyticsDashboard = () => {
  const { isDark } = useDarkMode();
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchOverview = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await analyticsAPI.getOverview();
      setOverview(res.data || null);
    } catch (err) {
      setError(err.message || 'Không thể tải dữ liệu analytics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOverview();
  }, []);

  return (
    <div className={`flex flex-col h-full overflow-hidden transition-colors ${
      isDark ? 'bg-gray-900' : 'bg-gray-50'
    }`}>
      <div className="flex-1 overflow-y-auto py-8 px-4">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FiBarChart2 className={`w-6 h-6 ${
              isDark ? 'text-blue-400' : 'text-blue-600'
            }`} />
            <div>
              <h1 className={`text-2xl font-bold bg-gradient-to-r ${
                isDark
                  ? 'from-blue-400 to-purple-400 text-transparent bg-clip-text'
                  : 'from-blue-600 to-indigo-600 text-transparent bg-clip-text'
              }`}>
                Analytics Dashboard
              </h1>
              <p className={`text-sm ${
                isDark ? 'text-gray-400' : 'text-gray-600'
              }`}>
                Tổng quan hiệu suất các tweet đã được publish.
              </p>
            </div>
          </div>
          <button
            onClick={fetchOverview}
            className={`px-4 py-2 rounded-xl border text-sm font-medium transition-all ${
              isDark
                ? 'border-gray-600 bg-gray-800 text-gray-300 hover:bg-gray-700'
                : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            Làm mới
          </button>
        </div>

        {error && (
          <ErrorMessage
            message={error}
            onRetry={fetchOverview}
          />
        )}

        {loading || !overview ? (
          <p className={`text-sm ${
            isDark ? 'text-gray-400' : 'text-gray-500'
          }`}>Đang tải dữ liệu...</p>
        ) : (
          <>
            {/* Top metrics */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <MetricCard
                label="Bài đã publish"
                value={overview.totalPosts}
                isDark={isDark}
              />
              <MetricCard label="Lượt xem" value={overview.totalViews} isDark={isDark} />
              <MetricCard label="Tương tác" value={overview.totalEngagement} isDark={isDark} />
              <MetricCard
                label="Engagement rate TB"
                value={`${overview.avgEngagementRate}%`}
                isDark={isDark}
              />
            </div>

            {/* Recent posts */}
            <div className={`rounded-lg border overflow-hidden ${
              isDark ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-white'
            }`}>
              <div className={`px-6 py-4 border-b ${
                isDark ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-gray-50'
              }`}>
                <div className="flex items-center justify-between">
                  <h2 className={`text-lg font-bold ${
                    isDark ? 'text-gray-100' : 'text-gray-900'
                  }`}>
                    Bài publish gần đây
                  </h2>
                  <span className={`text-sm ${
                    isDark ? 'text-gray-400' : 'text-gray-500'
                  }`}>
                    {overview.recentPosts.length} bài
                  </span>
                </div>
              </div>
              {overview.recentPosts.length === 0 ? (
                <div className="px-6 py-8 text-center">
                  <p className={`text-sm ${
                    isDark ? 'text-gray-400' : 'text-gray-500'
                  }`}>
                    Chưa có bài publish nào.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className={isDark ? 'bg-gray-800 border-b border-gray-700' : 'bg-gray-50 border-b border-gray-200'}>
                        <th className={`px-6 py-4 text-left text-xs font-medium uppercase tracking-wider ${
                          isDark ? 'text-gray-300' : 'text-gray-700'
                        }`}>
                          Nội dung
                        </th>
                        <th className={`px-6 py-4 text-left text-xs font-medium uppercase tracking-wider ${
                          isDark ? 'text-gray-300' : 'text-gray-700'
                        }`}>
                          Ngày đăng
                        </th>
                        <th className={`px-6 py-4 text-center text-xs font-medium uppercase tracking-wider ${
                          isDark ? 'text-gray-300' : 'text-gray-700'
                        }`}>
                          Lượt xem
                        </th>
                        <th className={`px-6 py-4 text-center text-xs font-medium uppercase tracking-wider ${
                          isDark ? 'text-gray-300' : 'text-gray-700'
                        }`}>
                          Thích
                        </th>
                        <th className={`px-6 py-4 text-center text-xs font-medium uppercase tracking-wider ${
                          isDark ? 'text-gray-300' : 'text-gray-700'
                        }`}>
                          Chia sẻ
                        </th>
                        <th className={`px-6 py-4 text-center text-xs font-medium uppercase tracking-wider ${
                          isDark ? 'text-gray-300' : 'text-gray-700'
                        }`}>
                          Bình luận
                        </th>
                        <th className={`px-6 py-4 text-center text-xs font-medium uppercase tracking-wider ${
                          isDark ? 'text-gray-300' : 'text-gray-700'
                        }`}>
                          Engagement
                        </th>
                      </tr>
                    </thead>
                    <tbody className={isDark ? 'bg-gray-800 divide-y divide-gray-700' : 'bg-white divide-y divide-gray-200'}>
                      {overview.recentPosts.map((post) => (
                        <tr
                          key={post.id}
                          className={`transition-colors ${
                            isDark 
                              ? 'hover:bg-gray-700 border-b border-gray-700' 
                              : 'hover:bg-gray-50 border-b border-gray-200'
                          }`}
                        >
                          <td className={`px-6 py-4 ${
                            isDark ? 'text-gray-200' : 'text-gray-900'
                          }`}>
                            <div className="max-w-md">
                              <p className="line-clamp-2">
                                {post.tweetContent || 'Không có nội dung'}
                              </p>
                            </div>
                          </td>
                          <td className={`px-6 py-4 whitespace-nowrap text-sm ${
                            isDark ? 'text-gray-400' : 'text-gray-500'
                          }`}>
                            {post.publishedAt
                              ? new Date(post.publishedAt).toLocaleString('vi-VN', {
                                  year: 'numeric',
                                  month: 'short',
                                  day: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })
                              : 'N/A'}
                          </td>
                          <td className={`px-6 py-4 whitespace-nowrap text-center text-sm ${
                            isDark ? 'text-gray-300' : 'text-gray-700'
                          }`}>
                            👁 {post.analytics?.views || 0}
                          </td>
                          <td className={`px-6 py-4 whitespace-nowrap text-center text-sm ${
                            isDark ? 'text-gray-300' : 'text-gray-700'
                          }`}>
                            ❤ {post.analytics?.likes || 0}
                          </td>
                          <td className={`px-6 py-4 whitespace-nowrap text-center text-sm ${
                            isDark ? 'text-gray-300' : 'text-gray-700'
                          }`}>
                            ↻ {post.analytics?.shares || 0}
                          </td>
                          <td className={`px-6 py-4 whitespace-nowrap text-center text-sm ${
                            isDark ? 'text-gray-300' : 'text-gray-700'
                          }`}>
                            💬 {post.analytics?.comments || 0}
                          </td>
                          <td className={`px-6 py-4 whitespace-nowrap text-center text-sm font-medium ${
                            isDark ? 'text-blue-400' : 'text-blue-600'
                          }`}>
                            {post.analytics?.engagementRate?.toFixed(1) || '0.0'}%
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>
      </div>
    </div>
  );
};

const MetricCard = ({ label, value, isDark }) => {
  return (
    <div className={`rounded-2xl shadow-lg p-4 transition-all hover:scale-105 ${
      isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
    }`}>
      <p className={`text-xs mb-1 ${
        isDark ? 'text-gray-400' : 'text-gray-500'
      }`}>{label}</p>
      <p className={`text-xl font-semibold ${
        isDark ? 'text-gray-100' : 'text-gray-900'
      }`}>{value}</p>
    </div>
  );
};

export default AnalyticsDashboard;


