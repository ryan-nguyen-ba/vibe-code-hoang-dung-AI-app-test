import React from 'react';
import { useDarkMode } from '../../context/DarkModeContext';

const DraftSkeleton = () => {
  const { isDark } = useDarkMode();

  return (
    <div className={`w-full h-full rounded-lg border p-6 ${
      isDark 
        ? 'bg-gray-800 border-gray-700' 
        : 'bg-white border-gray-200'
    }`}>
      {/* Toolbar skeleton */}
      <div className="flex items-center gap-2 mb-6 pb-4 border-b border-gray-700 dark:border-gray-600">
        <div className={`h-8 w-20 rounded bg-gradient-to-r ${
          isDark
            ? 'from-gray-700 via-gray-700/50 to-gray-700 animate-[shimmer_2s_infinite]'
            : 'from-gray-200 via-gray-100 to-gray-200 animate-[shimmer_2s_infinite]'
        }`} />
        <div className={`h-8 w-20 rounded bg-gradient-to-r ${
          isDark
            ? 'from-gray-700 via-gray-700/50 to-gray-700 animate-[shimmer_2s_infinite]'
            : 'from-gray-200 via-gray-100 to-gray-200 animate-[shimmer_2s_infinite]'
        }`} />
        <div className={`h-8 w-20 rounded bg-gradient-to-r ${
          isDark
            ? 'from-gray-700 via-gray-700/50 to-gray-700 animate-[shimmer_2s_infinite]'
            : 'from-gray-200 via-gray-100 to-gray-200 animate-[shimmer_2s_infinite]'
        }`} />
      </div>
      
      {/* Editor placeholder */}
      <div className="space-y-4">
        {/* Line skeletons */}
        {Array.from({ length: 12 }).map((_, index) => (
          <div
            key={index}
            className={`h-5 rounded bg-gradient-to-r ${
              isDark
                ? 'from-gray-700 via-gray-700/50 to-gray-700 animate-[shimmer_2s_infinite]'
                : 'from-gray-200 via-gray-100 to-gray-200 animate-[shimmer_2s_infinite]'
            }`}
            style={{ 
              width: `${80 + Math.random() * 20}%`,
              animationDelay: `${index * 0.1}s`
            }}
          />
        ))}
        
        {/* Paragraph break */}
        <div className="my-6" />
        
        {/* More lines */}
        {Array.from({ length: 8 }).map((_, index) => (
          <div
            key={index + 12}
            className={`h-5 rounded bg-gradient-to-r ${
              isDark
                ? 'from-gray-700 via-gray-700/50 to-gray-700 animate-[shimmer_2s_infinite]'
                : 'from-gray-200 via-gray-100 to-gray-200 animate-[shimmer_2s_infinite]'
            }`}
            style={{ 
              width: `${75 + Math.random() * 25}%`,
              animationDelay: `${(index + 12) * 0.1}s`
            }}
          />
        ))}
      </div>
    </div>
  );
};

export default DraftSkeleton;




