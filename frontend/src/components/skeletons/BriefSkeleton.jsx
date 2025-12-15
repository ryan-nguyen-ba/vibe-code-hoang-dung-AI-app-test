import React from 'react';
import { useDarkMode } from '../../context/DarkModeContext';

const BriefSkeleton = ({ count = 3 }) => {
  const { isDark } = useDarkMode();

  return (
    <div className="space-y-4">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className={`rounded-xl border p-6 ${
            isDark 
              ? 'bg-gray-800 border-gray-700' 
              : 'bg-white border-gray-200'
          }`}
        >
          {/* Header skeleton */}
          <div className={`h-7 rounded-lg mb-4 bg-gradient-to-r ${
            isDark
              ? 'from-gray-700 via-gray-700/50 to-gray-700 animate-[shimmer_2s_infinite]'
              : 'from-gray-200 via-gray-100 to-gray-200 animate-[shimmer_2s_infinite]'
          }`} style={{ width: '60%' }} />
          
          {/* Paragraph skeletons */}
          <div className="space-y-3 mb-4">
            <div className={`h-4 rounded bg-gradient-to-r ${
              isDark
                ? 'from-gray-700 via-gray-700/50 to-gray-700 animate-[shimmer_2s_infinite]'
                : 'from-gray-200 via-gray-100 to-gray-200 animate-[shimmer_2s_infinite]'
            }`} />
            <div className={`h-4 rounded bg-gradient-to-r ${
              isDark
                ? 'from-gray-700 via-gray-700/50 to-gray-700 animate-[shimmer_2s_infinite]'
                : 'from-gray-200 via-gray-100 to-gray-200 animate-[shimmer_2s_infinite]'
            }`} style={{ width: '95%' }} />
            <div className={`h-4 rounded bg-gradient-to-r ${
              isDark
                ? 'from-gray-700 via-gray-700/50 to-gray-700 animate-[shimmer_2s_infinite]'
                : 'from-gray-200 via-gray-100 to-gray-200 animate-[shimmer_2s_infinite]'
            }`} style={{ width: '80%' }} />
          </div>
          
          {/* Meta info skeleton */}
          <div className="flex items-center gap-4 mt-4 pt-4 border-t border-gray-700 dark:border-gray-600">
            <div className={`h-4 w-24 rounded bg-gradient-to-r ${
              isDark
                ? 'from-gray-700 via-gray-700/50 to-gray-700 animate-[shimmer_2s_infinite]'
                : 'from-gray-200 via-gray-100 to-gray-200 animate-[shimmer_2s_infinite]'
            }`} />
            <div className={`h-4 w-20 rounded bg-gradient-to-r ${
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

export default BriefSkeleton;




