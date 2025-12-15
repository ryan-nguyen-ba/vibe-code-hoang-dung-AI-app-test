import React from 'react';
import { useDarkMode } from '../../context/DarkModeContext';

const IdeasSkeleton = ({ count = 6 }) => {
  const { isDark } = useDarkMode();

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className={`rounded-xl border p-6 ${
            isDark 
              ? 'bg-gray-800 border-gray-700' 
              : 'bg-white border-gray-200'
          }`}
        >
          {/* Title skeleton */}
          <div className={`h-6 rounded-lg mb-3 bg-gradient-to-r ${
            isDark
              ? 'from-gray-700 via-gray-700/50 to-gray-700 animate-[shimmer_2s_infinite]'
              : 'from-gray-200 via-gray-100 to-gray-200 animate-[shimmer_2s_infinite]'
          }`} style={{ width: '75%' }} />
          
          {/* Description skeleton */}
          <div className="space-y-2 mb-4">
            <div className={`h-4 rounded bg-gradient-to-r ${
              isDark
                ? 'from-gray-700 via-gray-700/50 to-gray-700 animate-[shimmer_2s_infinite]'
                : 'from-gray-200 via-gray-100 to-gray-200 animate-[shimmer_2s_infinite]'
            }`} />
            <div className={`h-4 rounded bg-gradient-to-r ${
              isDark
                ? 'from-gray-700 via-gray-700/50 to-gray-700 animate-[shimmer_2s_infinite]'
                : 'from-gray-200 via-gray-100 to-gray-200 animate-[shimmer_2s_infinite]'
            }`} style={{ width: '85%' }} />
          </div>
          
          {/* Tags skeleton */}
          <div className="flex gap-2 mb-4">
            <div className={`h-6 w-16 rounded-full bg-gradient-to-r ${
              isDark
                ? 'from-gray-700 via-gray-700/50 to-gray-700 animate-[shimmer_2s_infinite]'
                : 'from-gray-200 via-gray-100 to-gray-200 animate-[shimmer_2s_infinite]'
            }`} />
            <div className={`h-6 w-20 rounded-full bg-gradient-to-r ${
              isDark
                ? 'from-gray-700 via-gray-700/50 to-gray-700 animate-[shimmer_2s_infinite]'
                : 'from-gray-200 via-gray-100 to-gray-200 animate-[shimmer_2s_infinite]'
            }`} />
          </div>
          
          {/* Footer skeleton */}
          <div className="flex items-center justify-between">
            <div className={`h-4 w-24 rounded bg-gradient-to-r ${
              isDark
                ? 'from-gray-700 via-gray-700/50 to-gray-700 animate-[shimmer_2s_infinite]'
                : 'from-gray-200 via-gray-100 to-gray-200 animate-[shimmer_2s_infinite]'
            }`} />
            <div className={`h-8 w-20 rounded-lg bg-gradient-to-r ${
              isDark
                ? 'from-gray-700 via-gray-700/50 to-gray-700 animate-[shimmer_2s_infinite]'
                : 'from-gray-200 via-gray-100 to-gray-200 animate-[shimmer_2s_infinite]'
            }`} />
          </div>
        </div>
      ))}
    </div>
  );
};

export default IdeasSkeleton;




