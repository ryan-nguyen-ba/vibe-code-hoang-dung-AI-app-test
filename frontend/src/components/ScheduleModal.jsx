import React, { useState } from 'react';
import { FiX, FiCalendar, FiClock, FiSend } from 'react-icons/fi';

/**
 * ScheduleModal
 * Modal đơn giản để lên lịch đăng tweet đã generate
 *
 * Props:
 * - isOpen: boolean
 * - onClose: () => void
 * - idea: { _id, title }
 * - tweetContent: string
 * - defaultTone: string
 * - onScheduled: (schedule) => void
 * - scheduleAPI: { create: fn }
 */
const ScheduleModal = ({
  isOpen,
  onClose,
  idea,
  tweetContent,
  defaultTone = 'casual',
  onScheduled,
  scheduleAPI,
}) => {
  const [scheduledFor, setScheduledFor] = useState(() => {
    const now = new Date();
    now.setMinutes(now.getMinutes() + 10); // default +10 phút
    const iso = now.toISOString();
    return iso.slice(0, 16); // yyyy-MM-ddTHH:mm
  });

  const [priority, setPriority] = useState('medium');
  const [status, setStatus] = useState('pending_review');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!idea || !idea._id || !tweetContent) {
      setError('Thiếu dữ liệu ý tưởng hoặc tweet để lên lịch');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const payload = {
        ideaId: idea._id,
        tweetContent,
        scheduledFor: new Date(scheduledFor).toISOString(),
        tone: defaultTone,
        priority,
        status,
        reviewNotes: notes,
      };

      const res = await scheduleAPI.create(payload);
      if (onScheduled) onScheduled(res.data);
      onClose();
    } catch (err) {
      setError(err.message || 'Không thể tạo lịch đăng');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 animate-fade-in">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <FiCalendar className="w-5 h-5 text-primary-600" />
            <h2 className="text-lg font-semibold text-gray-900">
              Lên lịch đăng Tweet
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-gray-100 text-gray-500"
          >
            <FiX className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          {/* Idea info */}
          <div className="text-sm">
            <p className="text-gray-500 mb-1">Ý tưởng</p>
            <p className="font-medium text-gray-900">
              {idea?.title || 'Không xác định'}
            </p>
          </div>

          {/* Date time */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Thời gian đăng
            </label>
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <FiClock className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="datetime-local"
                  value={scheduledFor}
                  onChange={(e) => setScheduledFor(e.target.value)}
                  className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm"
                />
              </div>
            </div>
            <p className="mt-1 text-xs text-gray-500">
              Thời gian phải lớn hơn hiện tại.
            </p>
          </div>

          {/* Priority & Status */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Mức ưu tiên
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value="low">Thấp</option>
                <option value="medium">Trung bình</option>
                <option value="high">Cao</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Trạng thái
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value="draft">Nháp</option>
                <option value="pending_review">Chờ duyệt</option>
                <option value="approved">Duyệt sẵn</option>
              </select>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Ghi chú cho reviewer (tuỳ chọn)
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
              placeholder="Ví dụ: Ưu tiên đăng buổi sáng, target audience là founder..."
            />
          </div>

          {/* Error */}
          {error && (
            <div className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
              {error}
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50"
              disabled={submitting}
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-lg bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium flex items-center gap-2 disabled:bg-gray-400"
            >
              <FiSend className="w-4 h-4" />
              {submitting ? 'Đang tạo lịch...' : 'Tạo lịch đăng'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ScheduleModal;










