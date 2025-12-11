import React from 'react';
import { ThumbsUp, MessageSquare, Repeat2, Send } from 'lucide-react';
import { useDarkMode } from '../context/DarkModeContext';
import { cn } from '../lib/utils';

const LinkedInPreview = ({ 
  content = '', 
  author = 'Content Creator', 
  title = 'Content Strategist',
  company = 'Company',
  timestamp = 'now' 
}) => {
  const { isDark } = useDarkMode();

  const formatTimestamp = (ts) => {
    if (ts === 'now') return 'Just now';
    if (typeof ts === 'string') return ts;
    return new Date(ts).toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div
      className={cn(
        'max-w-2xl mx-auto rounded-xl border overflow-hidden',
        isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
      )}
    >
      {/* Profile section */}
      <div className="p-4">
        <div className="flex items-start gap-3">
          {/* Avatar */}
          <div
            className={cn(
              'w-12 h-12 rounded-full flex items-center justify-center font-bold text-white flex-shrink-0',
              'bg-gradient-to-br from-blue-600 to-blue-800'
            )}
          >
            {author.charAt(0).toUpperCase()}
          </div>

          {/* Author info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between">
              <div>
                <h3 className={cn('font-semibold text-sm', isDark ? 'text-white' : 'text-gray-900')}>
                  {author}
                </h3>
                <p className={cn('text-xs', isDark ? 'text-gray-400' : 'text-gray-600')}>
                  {title} at {company}
                </p>
                <p className={cn('text-xs mt-0.5', isDark ? 'text-gray-500' : 'text-gray-500')}>
                  {formatTimestamp(timestamp)} · 🌐
                </p>
              </div>

              {/* Follow button */}
              <button
                className={cn(
                  'px-4 py-1 rounded-full text-sm font-semibold transition-colors',
                  isDark
                    ? 'text-blue-400 border border-blue-400 hover:bg-blue-950'
                    : 'text-blue-600 border border-blue-600 hover:bg-blue-50'
                )}
              >
                + Follow
              </button>
            </div>
          </div>
        </div>

        {/* Post content */}
        <div className="mt-3">
          <p
            className={cn(
              'text-sm leading-relaxed whitespace-pre-wrap break-words',
              isDark ? 'text-gray-200' : 'text-gray-900'
            )}
          >
            {content || 'Your LinkedIn post content will appear here...'}
          </p>
        </div>
      </div>

      {/* Engagement stats */}
      <div
        className={cn(
          'px-4 py-2 flex items-center justify-between text-xs border-t border-b',
          isDark ? 'border-gray-700 text-gray-400' : 'border-gray-200 text-gray-600'
        )}
      >
        <div className="flex items-center gap-1">
          <div className="flex -space-x-1">
            <div className="w-4 h-4 rounded-full bg-blue-600 flex items-center justify-center">
              <ThumbsUp className="w-2.5 h-2.5 text-white" />
            </div>
            <div className="w-4 h-4 rounded-full bg-green-600 flex items-center justify-center">
              <span className="text-white text-[8px]">👏</span>
            </div>
            <div className="w-4 h-4 rounded-full bg-red-600 flex items-center justify-center">
              <span className="text-white text-[8px]">❤️</span>
            </div>
          </div>
          <span>0</span>
        </div>
        <div className="flex items-center gap-3">
          <span>0 comments</span>
          <span>·</span>
          <span>0 reposts</span>
        </div>
      </div>

      {/* Engagement bar */}
      <div
        className={cn(
          'flex items-center justify-around p-2',
          isDark ? 'bg-gray-800' : 'bg-white'
        )}
      >
        {/* Like */}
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

        {/* Comment */}
        <button
          className={cn(
            'flex items-center gap-2 px-4 py-2 rounded-lg transition-all group flex-1 justify-center',
            isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-100'
          )}
        >
          <MessageSquare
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

        {/* Repost */}
        <button
          className={cn(
            'flex items-center gap-2 px-4 py-2 rounded-lg transition-all group flex-1 justify-center',
            isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-100'
          )}
        >
          <Repeat2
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
            Repost
          </span>
        </button>

        {/* Send */}
        <button
          className={cn(
            'flex items-center gap-2 px-4 py-2 rounded-lg transition-all group flex-1 justify-center',
            isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-100'
          )}
        >
          <Send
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
            Send
          </span>
        </button>
      </div>
    </div>
  );
};

export default LinkedInPreview;
