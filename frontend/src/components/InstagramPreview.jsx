import React from 'react';
import { Heart, MessageCircle, Share2, Bookmark, MoreHorizontal } from 'lucide-react';
import { useDarkMode } from '../context/DarkModeContext';
import { cn } from '../lib/utils';

const InstagramPreview = ({ 
  content = '', 
  author = 'creator', 
  timestamp = 'now',
  avatar 
}) => {
  const { isDark } = useDarkMode();

  const formatTimestamp = (ts) => {
    if (ts === 'now') return 'JUST NOW';
    if (typeof ts === 'string') return ts.toUpperCase();
    return new Date(ts).toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric'
    }).toUpperCase();
  };

  return (
    <div
      className={cn(
        'max-w-sm mx-auto rounded-lg border overflow-hidden',
        isDark ? 'bg-black border-gray-800' : 'bg-white border-gray-300'
      )}
    >
      {/* Header */}
      <div className="p-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          {/* Avatar */}
          {avatar ? (
            <img src={avatar} alt={author} className="w-8 h-8 rounded-full border-2 border-gray-300" />
          ) : (
            <div
              className={cn(
                'w-8 h-8 rounded-full flex items-center justify-center font-bold text-white border-2',
                'bg-gradient-to-br from-purple-500 via-pink-500 to-orange-500',
                isDark ? 'border-gray-700' : 'border-gray-300'
              )}
            >
              {author.charAt(0).toUpperCase()}
            </div>
          )}
          
          <span className={cn('font-semibold text-sm', isDark ? 'text-white' : 'text-gray-900')}>
            {author}
          </span>
        </div>

        <button
          className={cn(
            'p-1 rounded-full transition-colors',
            isDark ? 'hover:bg-gray-900' : 'hover:bg-gray-100'
          )}
        >
          <MoreHorizontal className={cn('w-5 h-5', isDark ? 'text-white' : 'text-gray-900')} />
        </button>
      </div>

      {/* Image placeholder */}
      <div
        className={cn(
          'w-full aspect-square flex items-center justify-center',
          isDark ? 'bg-gray-900' : 'bg-gray-100'
        )}
      >
        <div className="text-center">
          <div className={cn(
            'w-16 h-16 mx-auto mb-2 rounded-lg flex items-center justify-center',
            isDark ? 'bg-gray-800' : 'bg-gray-200'
          )}>
            <span className={cn('text-2xl', isDark ? 'text-gray-600' : 'text-gray-400')}>📷</span>
          </div>
          <p className={cn('text-xs', isDark ? 'text-gray-500' : 'text-gray-400')}>
            Image placeholder
          </p>
        </div>
      </div>

      {/* Action buttons */}
      <div className="p-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button className="transition-transform hover:scale-110">
            <Heart className={cn('w-6 h-6', isDark ? 'text-white' : 'text-gray-900')} />
          </button>
          <button className="transition-transform hover:scale-110">
            <MessageCircle className={cn('w-6 h-6', isDark ? 'text-white' : 'text-gray-900')} />
          </button>
          <button className="transition-transform hover:scale-110">
            <Share2 className={cn('w-6 h-6', isDark ? 'text-white' : 'text-gray-900')} />
          </button>
        </div>
        <button className="transition-transform hover:scale-110">
          <Bookmark className={cn('w-6 h-6', isDark ? 'text-white' : 'text-gray-900')} />
        </button>
      </div>

      {/* Likes */}
      <div className="px-3 pb-2">
        <p className={cn('text-sm font-semibold', isDark ? 'text-white' : 'text-gray-900')}>
          0 likes
        </p>
      </div>

      {/* Caption */}
      <div className="px-3 pb-2">
        <p className={cn('text-sm', isDark ? 'text-white' : 'text-gray-900')}>
          <span className="font-semibold">{author}</span>{' '}
          <span className={cn(isDark ? 'text-gray-200' : 'text-gray-700')}>
            {content || 'Your Instagram caption will appear here...'}
          </span>
        </p>
      </div>

      {/* Comments */}
      <div className="px-3 pb-2">
        <button className={cn('text-xs', isDark ? 'text-gray-400' : 'text-gray-500')}>
          View all 0 comments
        </button>
      </div>

      {/* Timestamp */}
      <div className="px-3 pb-3">
        <p className={cn('text-xs uppercase', isDark ? 'text-gray-500' : 'text-gray-400')}>
          {formatTimestamp(timestamp)}
        </p>
      </div>
    </div>
  );
};

export default InstagramPreview;


