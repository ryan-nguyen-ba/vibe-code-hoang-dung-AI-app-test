import React from 'react';
import { MessageCircle, Repeat2, Heart, Share, BarChart3 } from 'lucide-react';
import { useDarkMode } from '../context/DarkModeContext';
import { cn } from '../lib/utils';

const TwitterPreview = ({ content = '', author = 'Content Creator', username = 'creator', timestamp = 'now' }) => {
  const { isDark } = useDarkMode();

  const formatTimestamp = (ts) => {
    if (ts === 'now') return 'now';
    if (typeof ts === 'string') return ts;
    // Format date if needed
    return new Date(ts).toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric' 
    });
  };

  return (
    <div
      className={cn(
        'max-w-2xl mx-auto rounded-xl border p-4',
        isDark ? 'bg-black border-gray-800' : 'bg-white border-gray-200'
      )}
    >
      {/* Header with avatar and info */}
      <div className="flex items-start gap-3 mb-3">
        {/* Avatar */}
        <div
          className={cn(
            'w-12 h-12 rounded-full flex items-center justify-center font-bold text-white flex-shrink-0',
            'bg-gradient-to-br from-blue-500 to-purple-600'
          )}
        >
          {author.charAt(0).toUpperCase()}
        </div>

        {/* Author info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className={cn('font-bold text-sm', isDark ? 'text-white' : 'text-gray-900')}>
              {author}
            </span>
            <svg className="w-4 h-4 text-blue-500" viewBox="0 0 24 24" fill="currentColor">
              <path d="M8.5 12.3l2.2 2.1 5.2-5.2c.4-.4 1-.4 1.4 0 .4.4.4 1 0 1.4l-5.9 5.9c-.4.4-1 .4-1.4 0l-2.9-2.9c-.4-.4-.4-1 0-1.4.4-.3 1-.3 1.4.1z"/>
              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5" fill="none"/>
            </svg>
            <span className={cn('text-sm', isDark ? 'text-gray-500' : 'text-gray-500')}>
              @{username}
            </span>
            <span className={cn('text-sm', isDark ? 'text-gray-500' : 'text-gray-500')}>
              · {formatTimestamp(timestamp)}
            </span>
          </div>
        </div>

        {/* More button */}
        <button
          className={cn(
            'p-1.5 rounded-full transition-colors',
            isDark ? 'hover:bg-gray-900' : 'hover:bg-gray-100'
          )}
        >
          <svg className={cn('w-5 h-5', isDark ? 'text-gray-500' : 'text-gray-600')} fill="currentColor" viewBox="0 0 24 24">
            <circle cx="12" cy="5" r="2"/>
            <circle cx="12" cy="12" r="2"/>
            <circle cx="12" cy="19" r="2"/>
          </svg>
        </button>
      </div>

      {/* Tweet content */}
      <div className="mb-4">
        <p
          className={cn(
            'text-sm leading-relaxed whitespace-pre-wrap break-words',
            isDark ? 'text-white' : 'text-gray-900'
          )}
        >
          {content || 'Your tweet content will appear here...'}
        </p>
      </div>

      {/* Engagement buttons */}
      <div className="flex items-center justify-between pt-3 border-t border-gray-700">
        {/* Reply */}
        <button
          className={cn(
            'flex items-center gap-2 p-2 rounded-full transition-colors group',
            isDark ? 'hover:bg-blue-950' : 'hover:bg-blue-50'
          )}
        >
          <MessageCircle
            className={cn(
              'w-5 h-5 transition-colors',
              isDark ? 'text-gray-500 group-hover:text-blue-500' : 'text-gray-600 group-hover:text-blue-600'
            )}
          />
          <span
            className={cn(
              'text-xs transition-colors',
              isDark ? 'text-gray-500 group-hover:text-blue-500' : 'text-gray-600 group-hover:text-blue-600'
            )}
          >
            0
          </span>
        </button>

        {/* Retweet */}
        <button
          className={cn(
            'flex items-center gap-2 p-2 rounded-full transition-colors group',
            isDark ? 'hover:bg-green-950' : 'hover:bg-green-50'
          )}
        >
          <Repeat2
            className={cn(
              'w-5 h-5 transition-colors',
              isDark ? 'text-gray-500 group-hover:text-green-500' : 'text-gray-600 group-hover:text-green-600'
            )}
          />
          <span
            className={cn(
              'text-xs transition-colors',
              isDark ? 'text-gray-500 group-hover:text-green-500' : 'text-gray-600 group-hover:text-green-600'
            )}
          >
            0
          </span>
        </button>

        {/* Like */}
        <button
          className={cn(
            'flex items-center gap-2 p-2 rounded-full transition-colors group',
            isDark ? 'hover:bg-pink-950' : 'hover:bg-pink-50'
          )}
        >
          <Heart
            className={cn(
              'w-5 h-5 transition-colors',
              isDark ? 'text-gray-500 group-hover:text-pink-500' : 'text-gray-600 group-hover:text-pink-600'
            )}
          />
          <span
            className={cn(
              'text-xs transition-colors',
              isDark ? 'text-gray-500 group-hover:text-pink-500' : 'text-gray-600 group-hover:text-pink-600'
            )}
          >
            0
          </span>
        </button>

        {/* Views */}
        <button
          className={cn(
            'flex items-center gap-2 p-2 rounded-full transition-colors group',
            isDark ? 'hover:bg-blue-950' : 'hover:bg-blue-50'
          )}
        >
          <BarChart3
            className={cn(
              'w-5 h-5 transition-colors',
              isDark ? 'text-gray-500 group-hover:text-blue-500' : 'text-gray-600 group-hover:text-blue-600'
            )}
          />
          <span
            className={cn(
              'text-xs transition-colors',
              isDark ? 'text-gray-500 group-hover:text-blue-500' : 'text-gray-600 group-hover:text-blue-600'
            )}
          >
            0
          </span>
        </button>

        {/* Share */}
        <button
          className={cn(
            'p-2 rounded-full transition-colors group',
            isDark ? 'hover:bg-blue-950' : 'hover:bg-blue-50'
          )}
        >
          <Share
            className={cn(
              'w-5 h-5 transition-colors',
              isDark ? 'text-gray-500 group-hover:text-blue-500' : 'text-gray-600 group-hover:text-blue-600'
            )}
          />
        </button>
      </div>
    </div>
  );
};

export default TwitterPreview;
