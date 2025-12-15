import React from 'react';
import { ThumbsUp, MessageCircle, Share2, MoreHorizontal } from 'lucide-react';
import { useDarkMode } from '../context/DarkModeContext';
import { cn } from '../lib/utils';

const FacebookPreview = ({ 
  content = '', 
  author = 'Content Creator', 
  timestamp = 'now',
  avatar 
}) => {
  const { isDark } = useDarkMode();

  const formatTimestamp = (ts) => {
    if (ts === 'now') return 'Just now';
    if (typeof ts === 'string') return ts;
    return new Date(ts).toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    });
  };

  return (
    <div
      className={cn(
        'max-w-2xl mx-auto rounded-lg border overflow-hidden',
        isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
      )}
    >
      {/* Header */}
      <div className="p-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          {/* Avatar */}
          {avatar ? (
            <img src={avatar} alt={author} className="w-10 h-10 rounded-full" />
          ) : (
            <div
              className={cn(
                'w-10 h-10 rounded-full flex items-center justify-center font-bold text-white',
                'bg-gradient-to-br from-blue-500 to-blue-700'
              )}
            >
              {author.charAt(0).toUpperCase()}
            </div>
          )}
          
          <div>
            <h3 className={cn('font-semibold text-sm', isDark ? 'text-white' : 'text-gray-900')}>
              {author}
            </h3>
            <p className={cn('text-xs', isDark ? 'text-gray-400' : 'text-gray-500')}>
              {formatTimestamp(timestamp)} · 🌐
            </p>
          </div>
        </div>

        <button
          className={cn(
            'p-1.5 rounded-full transition-colors',
            isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-100'
          )}
        >
          <MoreHorizontal className={cn('w-5 h-5', isDark ? 'text-gray-400' : 'text-gray-600')} />
        </button>
      </div>

      {/* Content */}
      <div className="px-3 pb-3">
        <p
          className={cn(
            'text-sm leading-relaxed whitespace-pre-wrap break-words',
            isDark ? 'text-gray-200' : 'text-gray-900'
          )}
        >
          {content || 'Your Facebook post content will appear here...'}
        </p>
      </div>

      {/* Engagement stats */}
      <div
        className={cn(
          'px-3 py-2 flex items-center justify-between text-xs border-t',
          isDark ? 'border-gray-700 text-gray-400' : 'border-gray-200 text-gray-600'
        )}
      >
        <div className="flex items-center gap-1">
          <div className="flex -space-x-1">
            <div className="w-4 h-4 rounded-full bg-blue-600 flex items-center justify-center">
              <ThumbsUp className="w-2.5 h-2.5 text-white" />
            </div>
            <div className="w-4 h-4 rounded-full bg-red-600 flex items-center justify-center">
              <span className="text-white text-[8px]">❤️</span>
            </div>
          </div>
          <span>0</span>
        </div>
        <div className="flex items-center gap-2">
          <span>0 comments</span>
          <span>·</span>
          <span>0 shares</span>
        </div>
      </div>

      {/* Action buttons */}
      <div
        className={cn(
          'flex items-center justify-around p-2 border-t',
          isDark ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-white'
        )}
      >
        <button
          className={cn(
            'flex items-center gap-2 px-4 py-2 rounded-lg transition-all group flex-1 justify-center',
            isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-100'
          )}
        >
          <ThumbsUp
            className={cn(
              'w-5 h-5 transition-colors',
              isDark ? 'text-gray-400 group-hover:text-blue-500' : 'text-gray-600 group-hover:text-blue-600'
            )}
          />
          <span
            className={cn(
              'text-sm font-medium transition-colors',
              isDark ? 'text-gray-400 group-hover:text-blue-500' : 'text-gray-600 group-hover:text-blue-600'
            )}
          >
            Like
          </span>
        </button>

        <button
          className={cn(
            'flex items-center gap-2 px-4 py-2 rounded-lg transition-all group flex-1 justify-center',
            isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-100'
          )}
        >
          <MessageCircle
            className={cn(
              'w-5 h-5 transition-colors',
              isDark ? 'text-gray-400 group-hover:text-green-500' : 'text-gray-600 group-hover:text-green-600'
            )}
          />
          <span
            className={cn(
              'text-sm font-medium transition-colors',
              isDark ? 'text-gray-400 group-hover:text-green-500' : 'text-gray-600 group-hover:text-green-600'
            )}
          >
            Comment
          </span>
        </button>

        <button
          className={cn(
            'flex items-center gap-2 px-4 py-2 rounded-lg transition-all group flex-1 justify-center',
            isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-100'
          )}
        >
          <Share2
            className={cn(
              'w-5 h-5 transition-colors',
              isDark ? 'text-gray-400 group-hover:text-purple-500' : 'text-gray-600 group-hover:text-purple-600'
            )}
          />
          <span
            className={cn(
              'text-sm font-medium transition-colors',
              isDark ? 'text-gray-400 group-hover:text-purple-500' : 'text-gray-600 group-hover:text-purple-600'
            )}
          >
            Share
          </span>
        </button>
      </div>
    </div>
  );
};

export default FacebookPreview;


