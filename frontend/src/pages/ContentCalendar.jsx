import React, { useEffect, useState } from 'react';
import { FiCalendar, FiChevronLeft, FiChevronRight, FiClock, FiX } from 'react-icons/fi';
import { scheduleAPI } from '../services/api';
import { useDarkMode } from '../context/DarkModeContext';
import ErrorMessage from '../components/ErrorMessage';

const getStatusColors = (isDark) => ({
  draft: isDark 
    ? 'bg-gray-700 text-gray-300 border-gray-600' 
    : 'bg-gray-100 text-gray-700 border-gray-200',
  pending_review: isDark
    ? 'bg-amber-900 text-amber-300 border-amber-700'
    : 'bg-amber-50 text-amber-700 border-amber-200',
  approved: isDark
    ? 'bg-emerald-900 text-emerald-300 border-emerald-700'
    : 'bg-emerald-50 text-emerald-700 border-emerald-200',
  published: isDark
    ? 'bg-blue-900 text-blue-300 border-blue-700'
    : 'bg-blue-50 text-blue-700 border-blue-200',
  rejected: isDark
    ? 'bg-rose-900 text-rose-300 border-rose-700'
    : 'bg-rose-50 text-rose-700 border-rose-200',
  failed: isDark
    ? 'bg-red-900 text-red-300 border-red-700'
    : 'bg-red-50 text-red-700 border-red-200',
});

const ContentCalendar = () => {
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [calendarData, setCalendarData] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedSchedule, setSelectedSchedule] = useState(null);
  const { isDark } = useDarkMode();

  const statusColors = getStatusColors(isDark);

  const monthLabel = currentMonth.toLocaleDateString('vi-VN', {
    month: 'long',
    year: 'numeric',
  });

  const getMonthRange = (date) => {
    const start = new Date(date.getFullYear(), date.getMonth(), 1);
    const end = new Date(date.getFullYear(), date.getMonth() + 1, 0);
    return { start, end };
  };

  const fetchCalendar = async () => {
    setLoading(true);
    setError('');

    try {
      const { start, end } = getMonthRange(currentMonth);
      const fmt = (d) => {
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${y}-${m}-${day}`;
      };

      const res = await scheduleAPI.getCalendar(fmt(start), fmt(end));
      setCalendarData(res.data || {});
    } catch (err) {
      setError(err.message || 'Không thể tải dữ liệu lịch');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCalendar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentMonth]);

  const goPrevMonth = () => {
    const prev = new Date(currentMonth);
    prev.setMonth(prev.getMonth() - 1);
    setCurrentMonth(prev);
  };

  const goNextMonth = () => {
    const next = new Date(currentMonth);
    next.setMonth(next.getMonth() + 1);
    setCurrentMonth(next);
  };

  const renderCalendarGrid = () => {
    const firstDay = new Date(
      currentMonth.getFullYear(),
      currentMonth.getMonth(),
      1
    );
    const lastDay = new Date(
      currentMonth.getFullYear(),
      currentMonth.getMonth() + 1,
      0
    );

    const firstWeekday = (firstDay.getDay() + 6) % 7; // convert Sunday=0 to Monday=0
    const daysInMonth = lastDay.getDate();

    const cells = [];
    for (let i = 0; i < firstWeekday; i++) {
      cells.push({ type: 'empty', key: `empty-${i}` });
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const dateObj = new Date(
        currentMonth.getFullYear(),
        currentMonth.getMonth(),
        day
      );
      const dateKey = dateObj.toISOString().split('T')[0];
      const schedules = calendarData[dateKey] || [];
      cells.push({
        type: 'day',
        key: dateKey,
        day,
        dateKey,
        schedules,
      });
    }

    return cells;
  };

  const cells = renderCalendarGrid();

  return (
    <div className={`flex flex-col h-full overflow-hidden transition-colors duration-300 ${
      isDark 
        ? 'bg-gray-900' 
        : 'bg-gray-50'
    }`}>
      <div className="flex-1 overflow-y-auto py-8 px-4">
        <div className="max-w-6xl mx-auto">
        {/* Header với dark mode toggle */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className={`p-3 rounded-2xl shadow-lg transition-all ${
              isDark 
                ? 'bg-gradient-to-br from-blue-600 to-purple-600' 
                : 'bg-gradient-to-br from-blue-500 to-indigo-600'
            }`}>
              <FiCalendar className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className={`text-3xl font-bold bg-gradient-to-r ${
                isDark 
                  ? 'from-blue-400 to-purple-400 text-transparent bg-clip-text' 
                  : 'from-blue-600 to-indigo-600 text-transparent bg-clip-text'
              }`}>
                Content Calendar
              </h1>
              <p className={`text-sm mt-0.5 ${
                isDark ? 'text-gray-400' : 'text-gray-600'
              }`}>
                Quản lý lịch đăng nội dung
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            {/* Month navigation */}
            <div className={`flex items-center gap-2 px-3 py-2 rounded-xl ${
              isDark 
                ? 'bg-gray-800 border border-gray-700' 
                : 'bg-white border border-gray-200 shadow-md'
            }`}>
              <button
                onClick={goPrevMonth}
                className={`p-1.5 rounded-lg transition-colors ${
                  isDark 
                    ? 'hover:bg-gray-700 text-gray-300' 
                    : 'hover:bg-gray-100 text-gray-600'
                }`}
              >
                <FiChevronLeft className="w-5 h-5" />
              </button>
              <span className={`font-semibold min-w-[160px] text-center ${
                isDark ? 'text-gray-200' : 'text-gray-800'
              }`}>
                {monthLabel}
              </span>
              <button
                onClick={goNextMonth}
                className={`p-1.5 rounded-lg transition-colors ${
                  isDark 
                    ? 'hover:bg-gray-700 text-gray-300' 
                    : 'hover:bg-gray-100 text-gray-600'
                }`}
              >
                <FiChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {error && (
          <ErrorMessage
            message={error}
            onRetry={fetchCalendar}
            className="mb-6"
          />
        )}

        <div className={`rounded-2xl shadow-2xl p-6 transition-all ${
          isDark
            ? 'bg-gray-800 border border-gray-700'
            : 'bg-white border border-gray-200'
        }`}>
          {/* Weekday header */}
          <div className={`grid grid-cols-7 gap-2 mb-3 text-xs font-semibold ${
            isDark ? 'text-gray-400' : 'text-gray-500'
          }`}>
            <div className="text-center py-2">Th 2</div>
            <div className="text-center py-2">Th 3</div>
            <div className="text-center py-2">Th 4</div>
            <div className="text-center py-2">Th 5</div>
            <div className="text-center py-2">Th 6</div>
            <div className="text-center py-2">Th 7</div>
            <div className="text-center py-2">CN</div>
          </div>

          {/* Calendar grid */}
          <div className="grid grid-cols-7 gap-2 text-xs">
            {cells.map((cell) => {
              if (cell.type === 'empty') {
                return (
                  <div
                    key={cell.key}
                    className="border border-transparent min-h-[100px]"
                  />
                );
              }

              const today = new Date();
              const isToday =
                cell.day === today.getDate() &&
                currentMonth.getMonth() === today.getMonth() &&
                currentMonth.getFullYear() === today.getFullYear();

              return (
                <div
                  key={cell.key}
                  className={`border rounded-xl min-h-[100px] p-2 flex flex-col transition-all duration-200 ${
                    isToday
                      ? isDark
                        ? 'border-blue-500 bg-blue-900 shadow-lg'
                        : 'border-blue-500 bg-blue-50 shadow-lg'
                      : isDark
                        ? 'border-gray-700 bg-gray-800 hover:border-gray-600 hover:bg-gray-700'
                        : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span
                      className={`text-xs font-bold ${
                        isToday
                          ? isDark
                            ? 'text-blue-300'
                            : 'text-blue-700'
                          : isDark
                            ? 'text-gray-300'
                            : 'text-gray-700'
                      }`}
                    >
                      {cell.day}
                    </span>
                    {cell.schedules.length > 0 && (
                      <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${
                        isDark
                          ? 'bg-gray-700 text-gray-400'
                          : 'bg-gray-100 text-gray-600'
                      }`}>
                        {cell.schedules.length}
                      </span>
                    )}
                  </div>

                  <div className="space-y-1 overflow-y-auto max-h-24 pr-0.5">
                    {cell.schedules.slice(0, 3).map((schedule) => {
                      const dateObj = new Date(schedule.scheduledFor);
                      const time = dateObj.toTimeString().slice(0, 5);
                      const color =
                        statusColors[schedule.status] ||
                        (isDark ? 'bg-gray-700 text-gray-300 border-gray-600' : 'bg-gray-100 text-gray-700 border-gray-200');
                      return (
                        <button
                          type="button"
                          key={schedule._id || `${cell.key}-${time}`}
                          onClick={() => setSelectedSchedule(schedule)}
                          className={`w-full text-left rounded-lg px-2 py-1 text-[10px] flex items-center gap-1.5 border transition-all ${color} hover:scale-[1.02] cursor-pointer`}
                        >
                          <FiClock className="w-3 h-3 flex-shrink-0" />
                          <span className="font-medium">{time}</span>
                          <span className="truncate flex-1">
                            {schedule.ideaId?.title || 'Không tiêu đề'}
                          </span>
                        </button>
                      );
                    })}
                    {cell.schedules.length > 3 && (
                      <div className={`text-[10px] px-2 ${
                        isDark ? 'text-gray-500' : 'text-gray-500'
                      }`}>
                        +{cell.schedules.length - 3} bài nữa
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Legend */}
        <div className={`mt-6 flex flex-wrap items-center gap-4 text-xs px-4 py-3 rounded-xl ${
          isDark
            ? 'bg-gray-800 border border-gray-700'
            : 'bg-white border border-gray-200'
        }`}>
          <span className={`font-semibold ${
            isDark ? 'text-gray-300' : 'text-gray-700'
          }`}>
            Trạng thái:
          </span>
          <span className={`inline-flex items-center gap-2 px-2 py-1 rounded-lg ${
            isDark ? 'bg-gray-700' : 'bg-gray-50'
          }`}>
            <span className={`w-3 h-3 rounded-full ${
              isDark ? 'bg-gray-500' : 'bg-gray-300'
            }`} /> 
            <span className={isDark ? 'text-gray-300' : 'text-gray-700'}>Draft</span>
          </span>
          <span className={`inline-flex items-center gap-2 px-2 py-1 rounded-lg ${
            isDark ? 'bg-gray-700' : 'bg-gray-50'
          }`}>
            <span className={`w-3 h-3 rounded-full ${
              isDark ? 'bg-amber-500' : 'bg-amber-300'
            }`} /> 
            <span className={isDark ? 'text-gray-300' : 'text-gray-700'}>Pending</span>
          </span>
          <span className={`inline-flex items-center gap-2 px-2 py-1 rounded-lg ${
            isDark ? 'bg-gray-700' : 'bg-gray-50'
          }`}>
            <span className={`w-3 h-3 rounded-full ${
              isDark ? 'bg-emerald-500' : 'bg-emerald-300'
            }`} /> 
            <span className={isDark ? 'text-gray-300' : 'text-gray-700'}>Approved</span>
          </span>
          <span className={`inline-flex items-center gap-2 px-2 py-1 rounded-lg ${
            isDark ? 'bg-gray-700' : 'bg-gray-50'
          }`}>
            <span className={`w-3 h-3 rounded-full ${
              isDark ? 'bg-blue-500' : 'bg-blue-300'
            }`} /> 
            <span className={isDark ? 'text-gray-300' : 'text-gray-700'}>Published</span>
          </span>
        </div>

        {loading && (
          <div className={`mt-4 text-center ${
            isDark ? 'text-gray-400' : 'text-gray-500'
          }`}>
            <div className="inline-flex items-center gap-2">
              <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
              <span className="text-sm">Đang tải dữ liệu...</span>
            </div>
          </div>
        )}
        </div>
      </div>

      {/* Popup chi tiết schedule */}
      {selectedSchedule && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm transition-all"
          style={{ backgroundColor: isDark ? 'rgba(0, 0, 0, 0.75)' : 'rgba(0, 0, 0, 0.5)' }}
          onClick={() => setSelectedSchedule(null)}
        >
          <div 
            className={`rounded-3xl shadow-2xl w-full max-w-lg mx-4 max-h-[90vh] overflow-hidden flex flex-col transition-all ${
              isDark
                ? 'bg-gray-800 border border-gray-700'
                : 'bg-white border border-gray-200'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className={`flex items-center justify-between px-6 py-5 border-b ${
              isDark
                ? 'border-gray-700 bg-gradient-to-r from-gray-800 to-gray-800'
                : 'border-gray-200 bg-gradient-to-r from-gray-50 to-white'
            }`}>
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-xl ${
                  isDark
                    ? 'bg-gradient-to-br from-blue-500 to-purple-600'
                    : 'bg-gradient-to-br from-blue-500 to-indigo-600'
                }`}>
                  <FiCalendar className="w-5 h-5 text-white" />
                </div>
                <h2 className={`text-lg font-bold ${
                  isDark ? 'text-gray-100' : 'text-gray-900'
                }`}>
                  Chi tiết lịch đăng
                </h2>
              </div>
              <button
                onClick={() => setSelectedSchedule(null)}
                className={`p-2 rounded-xl transition-colors ${
                  isDark
                    ? 'hover:bg-gray-700 text-gray-400 hover:text-gray-200'
                    : 'hover:bg-gray-100 text-gray-600 hover:text-gray-900'
                }`}
                aria-label="Đóng"
              >
                <FiX className="w-5 h-5" />
              </button>
            </div>

            {/* Content - scrollable */}
            <div className={`px-6 py-5 space-y-5 overflow-y-auto flex-1 ${
              isDark ? 'bg-gray-800' : 'bg-white'
            }`}>
              {/* Tiêu đề ý tưởng */}
              <div>
                <p className={`text-xs font-semibold mb-2 uppercase tracking-wide ${
                  isDark ? 'text-gray-400' : 'text-gray-500'
                }`}>
                  Tiêu đề ý tưởng
                </p>
                <p className={`text-base font-bold ${
                  isDark ? 'text-gray-100' : 'text-gray-900'
                }`}>
                  {selectedSchedule.ideaId?.title || selectedSchedule.ideaId || 'Không có tiêu đề'}
                </p>
                {selectedSchedule.ideaId?.description && (
                  <p className={`text-sm mt-2 ${
                    isDark ? 'text-gray-400' : 'text-gray-600'
                  }`}>
                    {selectedSchedule.ideaId.description}
                  </p>
                )}
              </div>

              {/* Thời gian đăng */}
              <div>
                <p className={`text-xs font-semibold mb-2 uppercase tracking-wide ${
                  isDark ? 'text-gray-400' : 'text-gray-500'
                }`}>
                  Thời gian đăng
                </p>
                <div className={`inline-flex items-center gap-2 text-sm px-4 py-2.5 rounded-xl font-medium ${
                  isDark
                    ? 'bg-blue-900 border border-blue-700 text-blue-300'
                    : 'bg-blue-50 border border-blue-200 text-blue-700'
                }`}>
                  <FiClock className={`w-4 h-4 ${
                    isDark ? 'text-blue-400' : 'text-blue-600'
                  }`} />
                  <span>
                    {selectedSchedule.scheduledFor
                      ? new Date(selectedSchedule.scheduledFor).toLocaleString('vi-VN', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })
                      : 'Chưa có thời gian'}
                  </span>
                </div>
              </div>

              {/* Nội dung tweet - LUÔN HIỂN THỊ */}
              <div>
                <p className={`text-xs font-semibold mb-2 uppercase tracking-wide ${
                  isDark ? 'text-gray-400' : 'text-gray-500'
                }`}>
                  Nội dung tweet
                </p>
                <div className={`rounded-xl border-2 px-4 py-3 text-sm whitespace-pre-wrap min-h-[100px] max-h-60 overflow-y-auto ${
                  isDark
                    ? 'border-gray-700 bg-gray-900 text-gray-200'
                    : 'border-gray-200 bg-gray-50 text-gray-800'
                }`}>
                  {selectedSchedule.tweetContent || 'Chưa có nội dung tweet được lưu'}
                </div>
              </div>

              {/* Content overview từ Idea - nếu có */}
              {selectedSchedule.ideaId?.content && (
                <div>
                  <p className={`text-xs font-semibold mb-2 uppercase tracking-wide ${
                    isDark ? 'text-gray-400' : 'text-gray-500'
                  }`}>
                    Nội dung ý tưởng gốc
                  </p>
                  <div className={`rounded-xl border px-4 py-3 text-sm whitespace-pre-wrap max-h-60 overflow-y-auto ${
                    isDark
                      ? 'border-gray-700 bg-gray-900 text-gray-300'
                      : 'border-gray-200 bg-white text-gray-700'
                  }`}>
                    {selectedSchedule.ideaId.content}
                  </div>
                </div>
              )}

              {/* Ghi chú reviewer - nếu có */}
              {selectedSchedule.reviewNotes && (
                <div>
                  <p className={`text-xs font-semibold mb-2 uppercase tracking-wide ${
                    isDark ? 'text-gray-400' : 'text-gray-500'
                  }`}>
                    Ghi chú reviewer
                  </p>
                  <div className={`rounded-xl border px-4 py-3 text-sm ${
                    isDark
                      ? 'border-amber-700 bg-amber-900 text-amber-300'
                      : 'border-amber-200 bg-amber-50 text-amber-900'
                  }`}>
                    {selectedSchedule.reviewNotes}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className={`px-6 py-4 border-t flex justify-end ${
              isDark
                ? 'border-gray-700 bg-gray-800'
                : 'border-gray-200 bg-gray-50'
            }`}>
              <button
                onClick={() => setSelectedSchedule(null)}
                className={`px-6 py-2.5 text-sm font-semibold rounded-xl transition-all ${
                  isDark
                    ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-500 hover:to-purple-500 shadow-lg'
                    : 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-md'
                }`}
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ContentCalendar;


