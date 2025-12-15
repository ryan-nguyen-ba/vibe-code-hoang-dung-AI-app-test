import React, { useState } from 'react';
import { X, Calendar, User, Tag } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from './ui/dialog';
import { useDarkMode } from '../context/DarkModeContext';
import { cn } from '../lib/utils';

/**
 * DocumentForm Component
 * Form để tạo/chỉnh sửa document với đầy đủ metadata
 */
const DocumentForm = ({ open, onOpenChange, onSubmit, initialData = null, mode = 'create' }) => {
  const { isDark } = useDarkMode();
  const [formData, setFormData] = useState({
    title: '',
    url: '',
    content: '',
    author: '',
    published_date: '',
    tags: '',
    ...initialData,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Parse tags from string to array and vice versa
  const tagsToString = (tags) => {
    return Array.isArray(tags) ? tags.join(', ') : tags || '';
  };

  const stringToTags = (str) => {
    return str.split(',').map(t => t.trim()).filter(Boolean);
  };

  React.useEffect(() => {
    if (open && initialData) {
      setFormData({
        title: initialData.title || '',
        url: initialData.url || '',
        content: initialData.content || '',
        author: initialData.author || '',
        published_date: initialData.published_date
          ? new Date(initialData.published_date).toISOString().split('T')[0]
          : '',
        tags: tagsToString(initialData.tags),
      });
    } else if (open && !initialData) {
      setFormData({
        title: '',
        url: '',
        content: '',
        author: '',
        published_date: '',
        tags: '',
      });
    }
  }, [open, initialData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.title || !formData.content) {
      setError('Tiêu đề và nội dung là bắt buộc');
      return;
    }

    try {
      setLoading(true);
      const submitData = {
        ...formData,
        tags: stringToTags(formData.tags),
        published_date: formData.published_date || null,
      };

      await onSubmit(submitData);
      onOpenChange(false);
      setFormData({
        title: '',
        url: '',
        content: '',
        author: '',
        published_date: '',
        tags: '',
      });
    } catch (err) {
      setError(err.message || 'Có lỗi xảy ra khi lưu tài liệu');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200',
          'max-w-3xl max-h-[90vh] overflow-y-auto'
        )}
      >
        <DialogHeader>
          <DialogTitle className={isDark ? 'text-white' : 'text-gray-900'}>
            {mode === 'create' ? 'Tạo Tài Liệu Mới' : 'Chỉnh Sửa Tài Liệu'}
          </DialogTitle>
          <DialogDescription className={isDark ? 'text-gray-400' : 'text-gray-600'}>
            {mode === 'create'
              ? 'Nhập thông tin tài liệu của bạn'
              : 'Cập nhật thông tin tài liệu'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className={cn(
              'p-3 rounded-lg',
              isDark ? 'bg-red-900/30 border border-red-800' : 'bg-red-50 border border-red-200'
            )}>
              <p className={isDark ? 'text-red-300' : 'text-red-700'}>{error}</p>
            </div>
          )}

          {/* Title */}
          <div>
            <label className={cn(
              'block text-sm font-medium mb-2',
              isDark ? 'text-gray-300' : 'text-gray-700'
            )}>
              Tiêu đề <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => handleChange('title', e.target.value)}
              className={cn(
                'w-full px-4 py-2 rounded-lg border',
                isDark
                  ? 'bg-gray-700 border-gray-600 text-white'
                  : 'bg-white border-gray-300 text-gray-900'
              )}
              placeholder="Nhập tiêu đề tài liệu"
            />
          </div>

          {/* Author and Published Date */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={cn(
                'block text-sm font-medium mb-2 flex items-center gap-2',
                isDark ? 'text-gray-300' : 'text-gray-700'
              )}>
                <User className="w-4 h-4" />
                Tác giả
              </label>
              <input
                type="text"
                value={formData.author}
                onChange={(e) => handleChange('author', e.target.value)}
                className={cn(
                  'w-full px-4 py-2 rounded-lg border',
                  isDark
                    ? 'bg-gray-700 border-gray-600 text-white'
                    : 'bg-white border-gray-300 text-gray-900'
                )}
                placeholder="Tên tác giả"
              />
            </div>

            <div>
              <label className={cn(
                'block text-sm font-medium mb-2 flex items-center gap-2',
                isDark ? 'text-gray-300' : 'text-gray-700'
              )}>
                <Calendar className="w-4 h-4" />
                Ngày xuất bản
              </label>
              <input
                type="date"
                value={formData.published_date}
                onChange={(e) => handleChange('published_date', e.target.value)}
                className={cn(
                  'w-full px-4 py-2 rounded-lg border',
                  isDark
                    ? 'bg-gray-700 border-gray-600 text-white'
                    : 'bg-white border-gray-300 text-gray-900'
                )}
              />
            </div>
          </div>

          {/* URL */}
          <div>
            <label className={cn(
              'block text-sm font-medium mb-2',
              isDark ? 'text-gray-300' : 'text-gray-700'
            )}>
              URL (nếu có)
            </label>
            <input
              type="url"
              value={formData.url}
              onChange={(e) => handleChange('url', e.target.value)}
              className={cn(
                'w-full px-4 py-2 rounded-lg border',
                isDark
                  ? 'bg-gray-700 border-gray-600 text-white'
                  : 'bg-white border-gray-300 text-gray-900'
              )}
              placeholder="https://example.com/document"
            />
          </div>

          {/* Tags */}
          <div>
            <label className={cn(
              'block text-sm font-medium mb-2 flex items-center gap-2',
              isDark ? 'text-gray-300' : 'text-gray-700'
            )}>
              <Tag className="w-4 h-4" />
              Chủ đề (phân cách bằng dấu phẩy)
            </label>
            <input
              type="text"
              value={formData.tags}
              onChange={(e) => handleChange('tags', e.target.value)}
              className={cn(
                'w-full px-4 py-2 rounded-lg border',
                isDark
                  ? 'bg-gray-700 border-gray-600 text-white'
                  : 'bg-white border-gray-300 text-gray-900'
              )}
              placeholder="marketing, công nghệ, kinh doanh"
            />
          </div>

          {/* Content */}
          <div>
            <label className={cn(
              'block text-sm font-medium mb-2',
              isDark ? 'text-gray-300' : 'text-gray-700'
            )}>
              Nội dung <span className="text-red-500">*</span>
            </label>
            <textarea
              required
              value={formData.content}
              onChange={(e) => handleChange('content', e.target.value)}
              rows={10}
              className={cn(
                'w-full px-4 py-2 rounded-lg border resize-none',
                isDark
                  ? 'bg-gray-700 border-gray-600 text-white'
                  : 'bg-white border-gray-300 text-gray-900'
              )}
              placeholder="Nhập nội dung tài liệu..."
            />
            <p className={cn('text-xs mt-1', isDark ? 'text-gray-400' : 'text-gray-500')}>
              {formData.content.length} ký tự
            </p>
          </div>

          <DialogFooter>
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className={cn(
                'px-4 py-2 rounded-lg font-medium',
                isDark
                  ? 'bg-gray-700 hover:bg-gray-600 text-white'
                  : 'bg-gray-200 hover:bg-gray-300 text-gray-900'
              )}
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={loading}
              className={cn(
                'px-4 py-2 rounded-lg font-medium',
                isDark
                  ? 'bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-50'
                  : 'bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-50'
              )}
            >
              {loading ? 'Đang lưu...' : mode === 'create' ? 'Tạo Tài Liệu' : 'Cập Nhật'}
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default DocumentForm;




