import React, { useEffect, useState } from 'react';
import { FiCheck, FiX, FiFilter, FiClock } from 'react-icons/fi';
import { scheduleAPI } from '../services/api';
import { useDarkMode } from '../context/DarkModeContext';

const ApprovalDashboard = () => {
  const { isDark } = useDarkMode();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [filterStatus, setFilterStatus] = useState('pending_review');

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await scheduleAPI.getAll({ status: filterStatus, limit: 100 });
      setItems(res.data || []);
    } catch (err) {
      setError(err.message || 'Không thể tải danh sách schedule');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterStatus]);

  const handleAction = async (id, status) => {
    try {
      await scheduleAPI.updateStatus(id, status);
      await fetchData();
    } catch (err) {
      setError(err.message || 'Không thể cập nhật trạng thái');
    }
  };

  return (
    <div className={`min-h-screen py-8 px-4 transition-colors ${
      isDark ? 'bg-gray-900' : 'bg-gray-50'
    }`}>
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className={`text-2xl font-bold bg-gradient-to-r ${
              isDark
                ? 'from-blue-400 to-purple-400 text-transparent bg-clip-text'
                : 'from-blue-600 to-indigo-600 text-transparent bg-clip-text'
            }`}>
              Approval Dashboard
            </h1>
            <p className={`text-sm ${
              isDark ? 'text-gray-400' : 'text-gray-600'
            }`}>
              Duyệt các tweet đã được lên lịch trước khi đăng.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <FiFilter className={isDark ? 'text-gray-500' : 'text-gray-500'} />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className={`px-3 py-1.5 border rounded-xl text-sm transition-all ${
                isDark
                  ? 'bg-gray-700 border-gray-600 text-gray-100'
                  : 'bg-white border-gray-300 text-gray-900'
              }`}
            >
              <option value="pending_review">Đang chờ duyệt</option>
              <option value="approved">Đã duyệt</option>
              <option value="rejected">Bị từ chối</option>
            </select>
          </div>
        </div>

        {error && (
          <div className={`text-sm rounded-xl px-3 py-2 ${
            isDark
              ? 'bg-red-900 border border-red-700 text-red-300'
              : 'bg-red-50 border border-red-200 text-red-600'
          }`}>
            {error}
          </div>
        )}

        <div className={`rounded-2xl shadow-lg ${
          isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
        }`}>
          <div className={`px-4 py-3 border-b flex items-center justify-between text-xs uppercase tracking-wide ${
            isDark
              ? 'border-gray-700 text-gray-400'
              : 'border-gray-200 text-gray-500'
          }`}>
            <span className="w-4/12">Tweet</span>
            <span className="w-3/12">Ý tưởng</span>
            <span className="w-2/12">Thời gian</span>
            <span className="w-1/12 text-center">Trạng thái</span>
            <span className="w-2/12 text-right">Hành động</span>
          </div>
          {loading ? (
            <p className={`px-4 py-6 text-sm ${
              isDark ? 'text-gray-400' : 'text-gray-500'
            }`}>
              Đang tải danh sách...
            </p>
          ) : items.length === 0 ? (
            <p className={`px-4 py-6 text-sm ${
              isDark ? 'text-gray-400' : 'text-gray-500'
            }`}>
              Không có schedule nào ở trạng thái này.
            </p>
          ) : (
            <div className={`divide-y ${
              isDark ? 'divide-gray-700' : 'divide-gray-200'
            }`}>
              {items.map((item) => {
                const time = new Date(item.scheduledFor)
                  .toLocaleString('vi-VN', {
                    hour: '2-digit',
                    minute: '2-digit',
                    day: '2-digit',
                    month: '2-digit',
                  })
                  .replace(',', '');

                return (
                  <div
                    key={item._id}
                    className="px-4 py-3 flex items-center text-sm"
                  >
                    <div className="w-4/12 pr-3">
                      <p className={`line-clamp-2 ${
                        isDark ? 'text-gray-200' : 'text-gray-900'
                      }`}>
                        {item.tweetContent}
                      </p>
                    </div>
                    <div className="w-3/12 pr-3">
                      <p className={`font-medium line-clamp-1 ${
                        isDark ? 'text-gray-200' : 'text-gray-900'
                      }`}>
                        {item.ideaId?.title || 'Không tiêu đề'}
                      </p>
                      <p className={`text-xs line-clamp-1 ${
                        isDark ? 'text-gray-500' : 'text-gray-500'
                      }`}>
                        {item.ideaId?.description}
                      </p>
                    </div>
                    <div className={`w-2/12 flex items-center gap-1 ${
                      isDark ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      <FiClock className="w-4 h-4" />
                      <span>{time}</span>
                    </div>
                    <div className="w-1/12 text-center">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs ${
                        isDark
                          ? 'bg-yellow-900 text-yellow-300'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {item.status}
                      </span>
                    </div>
                    <div className="w-2/12 flex justify-end gap-2">
                      {item.status !== 'approved' && (
                        <button
                          onClick={() => handleAction(item._id, 'approved')}
                          className={`px-3 py-1 rounded-xl text-xs flex items-center gap-1 transition-all ${
                            isDark
                              ? 'bg-green-900 text-green-300 hover:bg-green-800 border border-green-700'
                              : 'bg-green-50 text-green-700 hover:bg-green-100 border border-green-200'
                          }`}
                        >
                          <FiCheck className="w-4 h-4" />
                          Duyệt
                        </button>
                      )}
                      {item.status !== 'rejected' && (
                        <button
                          onClick={() => handleAction(item._id, 'rejected')}
                          className={`px-3 py-1 rounded-xl text-xs flex items-center gap-1 transition-all ${
                            isDark
                              ? 'bg-red-900 text-red-300 hover:bg-red-800 border border-red-700'
                              : 'bg-red-50 text-red-700 hover:bg-red-100 border border-red-200'
                          }`}
                        >
                          <FiX className="w-4 h-4" />
                          Từ chối
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ApprovalDashboard;


