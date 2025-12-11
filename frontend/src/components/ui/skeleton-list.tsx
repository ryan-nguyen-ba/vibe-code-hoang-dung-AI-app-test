import React from 'react';
import { useDarkMode } from '../../context/DarkModeContext';
import { cn } from '@/lib/utils';

export interface SkeletonListProps {
  count?: number;
  type?: 'ideas' | 'briefs' | 'drafts' | 'packs';
  className?: string;
}

export const SkeletonList: React.FC<SkeletonListProps> = ({
  count = 6,
  type = 'ideas',
  className,
}) => {
  const { isDark } = useDarkMode();

  const SkeletonItem = () => (
    <div
      className={cn(
        "rounded-lg border p-4 space-y-3",
        isDark
          ? "bg-gray-800 border-gray-700"
          : "bg-white border-gray-200"
      )}
    >
      {/* Title skeleton */}
      <div
        className={cn(
          "h-5 rounded animate-pulse",
          isDark ? "bg-gray-700" : "bg-gray-200"
        )}
        style={{ width: '70%' }}
      />

      {/* Description skeleton */}
      <div className="space-y-2">
        <div
          className={cn(
            "h-4 rounded animate-pulse",
            isDark ? "bg-gray-700" : "bg-gray-200"
          )}
          style={{ width: '100%' }}
        />
        <div
          className={cn(
            "h-4 rounded animate-pulse",
            isDark ? "bg-gray-700" : "bg-gray-200"
          )}
          style={{ width: '85%' }}
        />
      </div>

      {/* Footer with badges and button */}
      <div className="flex items-center justify-between pt-2">
        <div className="flex gap-2">
          {/* Badge skeletons */}
          <div
            className={cn(
              "h-6 w-16 rounded-full animate-pulse",
              isDark ? "bg-gray-700" : "bg-gray-200"
            )}
          />
          <div
            className={cn(
              "h-6 w-20 rounded-full animate-pulse",
              isDark ? "bg-gray-700" : "bg-gray-200"
            )}
          />
        </div>
        {/* Button skeleton */}
        <div
          className={cn(
            "h-8 w-20 rounded animate-pulse",
            isDark ? "bg-gray-700" : "bg-gray-200"
          )}
        />
      </div>
    </div>
  );

  return (
    <div
      className={cn(
        "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6",
        className
      )}
    >
      {Array.from({ length: count }).map((_, index) => (
        <SkeletonItem key={index} />
      ))}
    </div>
  );
};

export default SkeletonList;







