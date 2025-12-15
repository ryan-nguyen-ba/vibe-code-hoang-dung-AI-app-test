import React from 'react';
import { LucideIcon } from 'lucide-react';
import { Button } from './button';
import { useDarkMode } from '../../context/DarkModeContext';
import { cn } from '@/lib/utils';

export interface EmptyStateProps {
  icon?: LucideIcon;
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
  illustration?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  className,
  illustration,
}) => {
  const { isDark } = useDarkMode();

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center p-12 text-center",
        className
      )}
    >
      {/* Icon or Illustration */}
      <div className="mb-6">
        {illustration ? (
          <div className="w-24 h-24 mx-auto flex items-center justify-center">
            {illustration}
          </div>
        ) : Icon ? (
          <Icon
            className={cn(
              "w-24 h-24 mx-auto",
              isDark ? "text-gray-500" : "text-gray-400"
            )}
            strokeWidth={1.5}
          />
        ) : (
          <div
            className={cn(
              "w-24 h-24 mx-auto rounded-full flex items-center justify-center",
              isDark ? "bg-gray-800" : "bg-gray-100"
            )}
          >
            <svg
              className={cn(
                "w-12 h-12",
                isDark ? "text-gray-600" : "text-gray-400"
              )}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
              />
            </svg>
          </div>
        )}
      </div>

      {/* Title */}
      {title && (
        <h3
          className={cn(
            "text-xl font-semibold mb-2",
            isDark ? "text-gray-100" : "text-gray-900"
          )}
        >
          {title}
        </h3>
      )}

      {/* Description */}
      {description && (
        <p
          className={cn(
            "text-muted-foreground mb-6 max-w-md",
            isDark ? "text-gray-400" : "text-gray-600"
          )}
        >
          {description}
        </p>
      )}

      {/* Action Button */}
      {actionLabel && onAction && (
        <Button
          variant="default"
          onClick={onAction}
          className="mt-2"
        >
          {actionLabel}
        </Button>
      )}
    </div>
  );
};

export default EmptyState;








