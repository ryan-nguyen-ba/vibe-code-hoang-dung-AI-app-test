import React from 'react';
import { Heart, MessageCircle, Share2, Bookmark } from 'lucide-react';
import { useDarkMode } from '../context/DarkModeContext';
import { cn } from '../lib/utils';

const TikTokPreview = ({ 
  content = '', 
  author = 'creator', 
  timestamp = 'now',
  avatar 
}) => {
  const { isDark } = useDarkMode();

  const formatTimestamp = (ts) => {
    if (ts === 'now') return 'Just now';
    if (typeof ts === 'string') return ts;
    return new Date(ts).toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric'
    });
  };

  return (
    <div
      className={cn(
        'max-w-sm mx-auto rounded-lg border overflow-hidden',
        isDark ? 'bg-black border-gray-800' : 'bg-white border-gray-300'
      )}
    >
      {/* Video placeholder */}
      <div
        className={cn(
          'w-full aspect-[9/16] flex items-center justify-center relative',
          isDark ? 'bg-gray-900' : 'bg-gray-100'
        )}
      >
        <div className="text-center">
          <div className={cn(
            'w-20 h-20 mx-auto mb-2 rounded-lg flex items-center justify-center',
            isDark ? 'bg-gray-800' : 'bg-gray-200'
          )}>
            <span className={cn('text-3xl', isDark ? 'text-gray-600' : 'text-gray-400')}>🎬</span>
          </div>
          <p className={cn('text-xs', isDark ? 'text-gray-500' : 'text-gray-400')}>
            Video placeholder
          </p>
        </div>

        {/* Right side action buttons */}
        <div className="absolute right-2 bottom-4 flex flex-col gap-4">
          {/* Avatar */}
          <div className="relative">
            {avatar ? (
              <img src={avatar} alt={author} className="w-12 h-12 rounded-full border-2 border-white" />
            ) : (
              <div
                className={cn(
                  'w-12 h-12 rounded-full flex items-center justify-center font-bold text-white border-2 border-white',
                  'bg-gradient-to-br from-pink-500 to-blue-500'
                )}
              >
                {author.charAt(0).toUpperCase()}
              </div>
            )}
            <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center border-2 border-white">
              <span className="text-white text-[10px]">+</span>
            </div>
          </div>

          {/* Like */}
          <div className="flex flex-col items-center">
            <button className="transition-transform hover:scale-110">
              <Heart className="w-8 h-8 text-white" fill="white" />
            </button>
            <span className="text-white text-xs font-semibold mt-1">0</span>
          </div>

          {/* Comment */}
          <div className="flex flex-col items-center">
            <button className="transition-transform hover:scale-110">
              <MessageCircle className="w-8 h-8 text-white" />
            </button>
            <span className="text-white text-xs font-semibold mt-1">0</span>
          </div>

          {/* Bookmark */}
          <div className="flex flex-col items-center">
            <button className="transition-transform hover:scale-110">
              <Bookmark className="w-8 h-8 text-white" />
            </button>
            <span className="text-white text-xs font-semibold mt-1">0</span>
          </div>

          {/* Share */}
          <div className="flex flex-col items-center">
            <button className="transition-transform hover:scale-110">
              <Share2 className="w-8 h-8 text-white" />
            </button>
            <span className="text-white text-xs font-semibold mt-1">0</span>
          </div>
        </div>
      </div>

      {/* Bottom info */}
      <div className="p-3">
        {/* Author and description */}
        <div className="mb-2">
          <p className={cn('text-sm', isDark ? 'text-white' : 'text-gray-900')}>
            <span className="font-semibold">@{author}</span>
          </p>
          <p className={cn('text-sm mt-1', isDark ? 'text-gray-200' : 'text-gray-700')}>
            {content || 'Your TikTok caption will appear here...'}
          </p>
        </div>

        {/* Music */}
        <div className="flex items-center gap-2 mb-2">
          <div className={cn('w-4 h-4 rounded', isDark ? 'bg-gray-700' : 'bg-gray-300')} />
          <p className={cn('text-xs', isDark ? 'text-gray-400' : 'text-gray-500')}>
            Original sound - {author}
          </p>
        </div>

        {/* Timestamp */}
        <p className={cn('text-xs', isDark ? 'text-gray-500' : 'text-gray-400')}>
          {formatTimestamp(timestamp)}
        </p>
      </div>
    </div>
  );
};

export default TikTokPreview;


