import React, { useState } from 'react';
import { Trash2, Calendar, ExternalLink, User, Tag, Edit2 } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from './ui/card';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from './ui/alert-dialog';
import { useDarkMode } from '../context/DarkModeContext';

/**
 * DocumentCard Component
 * 
 * Card hiển thị document với delete confirmation
 * 
 * @param {Object} props
 * @param {Object} props.document - Document object { id, title, url, uploadDate }
 * @param {Function} props.onDelete - Callback khi xóa document
 * @param {Function} props.onEdit - Callback khi chỉnh sửa document
 */
const DocumentCard = ({ document, onDelete, onEdit }) => {
  const { isDark } = useDarkMode();
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const truncateUrl = (url, maxLength = 50) => {
    if (!url) return 'N/A';
    if (url.length <= maxLength) return url;
    return url.substring(0, maxLength) + '...';
  };

  const handleDelete = () => {
    if (onDelete) {
      onDelete(document.id || document._id);
    }
    setShowDeleteDialog(false);
  };

  const handleOpenUrl = () => {
    if (document.url) {
      window.open(document.url, '_blank');
    }
  };

  return (
    <Card
      className={`
        transition-all duration-200 hover:shadow-lg
        ${isDark ? 'bg-gray-800 border-gray-700 hover:border-gray-600' : 'bg-white border-gray-200 hover:border-gray-300'}
      `}
    >
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <CardTitle
              className={`
                text-lg font-semibold mb-1 truncate
                ${isDark ? 'text-white' : 'text-gray-900'}
              `}
            >
              {document.title || 'Untitled Document'}
            </CardTitle>
            <CardDescription className="flex flex-col gap-1 mt-2">
              {document.publishedDate && (
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  <span className="text-sm">
                    Xuất bản: {formatDate(document.publishedDate)}
                  </span>
                </div>
              )}
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                <span className="text-sm">
                  Tải lên: {formatDate(document.uploadDate || document.createdAt || document.upload_date)}
                </span>
              </div>
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        {/* Author */}
        {document.author && (
          <div className="mb-3 flex items-center gap-2">
            <User className={`w-4 h-4 ${isDark ? 'text-gray-400' : 'text-gray-500'}`} />
            <span className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
              {document.author}
            </span>
          </div>
        )}

        {/* Tags */}
        {document.tags && document.tags.length > 0 && (
          <div className="mb-4 flex flex-wrap gap-2">
            {document.tags.map((tag, index) => (
              <span
                key={index}
                className={`
                  inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs
                  ${isDark
                    ? 'bg-blue-900/30 text-blue-300 border border-blue-800'
                    : 'bg-blue-100 text-blue-700 border border-blue-200'
                  }
                `}
              >
                <Tag className="w-3 h-3" />
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* URL */}
        {document.url && (
          <div className="mb-4">
            <div className="flex items-center gap-2">
              <ExternalLink className={`w-4 h-4 ${isDark ? 'text-gray-400' : 'text-gray-500'}`} />
              <a
                href={document.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleOpenUrl}
                className={`
                  text-sm truncate hover:underline
                  ${isDark ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-700'}
                `}
                title={document.url}
              >
                {truncateUrl(document.url)}
              </a>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2">
          {onEdit && (
            <button
              type="button"
              onClick={() => onEdit(document)}
              className={`
                flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg
                text-sm font-medium transition-colors
                ${isDark
                  ? 'bg-blue-900/30 hover:bg-blue-900/50 text-blue-400 border border-blue-800'
                  : 'bg-blue-50 hover:bg-blue-100 text-blue-600 border border-blue-200'
                }
              `}
            >
              <Edit2 className="w-4 h-4" />
              Edit
            </button>
          )}
          
          <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
            <AlertDialogTrigger>
              <button
                type="button"
                className={`
                  ${onEdit ? 'flex-1' : 'w-full'} flex items-center justify-center gap-2 px-4 py-2 rounded-lg
                  text-sm font-medium transition-colors
                  ${isDark
                    ? 'bg-red-900/30 hover:bg-red-900/50 text-red-400 border border-red-800'
                    : 'bg-red-50 hover:bg-red-100 text-red-600 border border-red-200'
                  }
                `}
                onClick={() => setShowDeleteDialog(true)}
              >
                <Trash2 className="w-4 h-4" />
                Delete
              </button>
            </AlertDialogTrigger>
          <AlertDialogContent
            className={isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}
          >
            <AlertDialogHeader>
              <AlertDialogTitle className={isDark ? 'text-white' : 'text-gray-900'}>
                Delete Document?
              </AlertDialogTitle>
              <AlertDialogDescription className={isDark ? 'text-gray-400' : 'text-gray-600'}>
                Are you sure you want to delete "{document.title || 'this document'}"? This action
                cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel
                onClick={() => setShowDeleteDialog(false)}
                className={isDark ? 'bg-gray-700 hover:bg-gray-600 text-white' : ''}
              >
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={handleDelete}
                className="bg-red-600 hover:bg-red-700 text-white"
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        </div>
      </CardContent>
    </Card>
  );
};

export default DocumentCard;

