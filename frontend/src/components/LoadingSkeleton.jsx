import React from 'react';
import { useDarkMode } from '../context/DarkModeContext';
import { cn } from '../lib/utils';

/**
 * LoadingSkeleton Component
 * 
 * Displays a loading skeleton with shimmer effect
 * 
 * @param {Object} props
 * @param {string} props.variant - Skeleton variant ('text' | 'card' | 'tweet' | 'custom')
 * @param {number} props.lines - Number of lines for text variant
 * @param {string} props.className - Additional CSS classes
 * @param {React.ReactNode} props.children - Custom skeleton content
 */
const LoadingSkeleton = ({
  variant = 'text',
  lines = 3,
  className,
  children,
}) => {
  const { isDark } = useDarkMode();

  const shimmerClass = 'animate-pulse bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 dark:from-gray-700 dark:via-gray-600 dark:to-gray-700 bg-[length:200%_100%] animate-[shimmer_2s_infinite]';

  // Custom shimmer animation
  React.useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      @keyframes shimmer {
        0% {
          background-position: -200% 0;
        }
        100% {
          background-position: 200% 0;
        }
      }
    `;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  if (children) {
    return (
      <div className={cn('w-full', className)}>
        {children}
      </div>
    );
  }

  switch (variant) {
    case 'text':
      return (
        <div className={cn('space-y-2', className)}>
          {Array.from({ length: lines }).map((_, i) => (
            <div
              key={i}
              className={cn(
                'h-4 rounded',
                shimmerClass,
                i === lines - 1 ? 'w-3/4' : 'w-full'
              )}
            />
          ))}
        </div>
      );

    case 'card':
      return (
        <div className={cn(
          'p-4 rounded-lg border',
          isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200',
          className
        )}>
          <div className={cn('h-6 w-1/3 rounded mb-4', shimmerClass)} />
          <div className="space-y-2">
            <div className={cn('h-4 w-full rounded', shimmerClass)} />
            <div className={cn('h-4 w-5/6 rounded', shimmerClass)} />
            <div className={cn('h-4 w-4/6 rounded', shimmerClass)} />
          </div>
        </div>
      );

    case 'tweet':
      return (
        <div className={cn(
          'p-4 rounded-lg border',
          isDark ? 'bg-black border-gray-800' : 'bg-white border-gray-200',
          className
        )}>
          {/* Header */}
          <div className="flex items-center gap-3 mb-4">
            <div className={cn('w-12 h-12 rounded-full', shimmerClass)} />
            <div className="flex-1 space-y-2">
              <div className={cn('h-4 w-24 rounded', shimmerClass)} />
              <div className={cn('h-3 w-32 rounded', shimmerClass)} />
            </div>
          </div>
          {/* Content */}
          <div className="space-y-2 mb-4">
            <div className={cn('h-4 w-full rounded', shimmerClass)} />
            <div className={cn('h-4 w-full rounded', shimmerClass)} />
            <div className={cn('h-4 w-3/4 rounded', shimmerClass)} />
          </div>
          {/* Actions */}
          <div className="flex items-center gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className={cn('h-4 w-12 rounded', shimmerClass)} />
            ))}
          </div>
        </div>
      );

    default:
      return (
        <div className={cn('h-4 w-full rounded', shimmerClass, className)} />
      );
  }
};

export default LoadingSkeleton;


