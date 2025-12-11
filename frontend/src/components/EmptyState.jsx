import React from 'react';
import { FileText, Sparkles, ArrowRight } from 'lucide-react';
import { useDarkMode } from '../context/DarkModeContext';
import { cn } from '../lib/utils';
import { Button } from './ui/button';

/**
 * EmptyState Component
 * 
 * Displays an empty state with illustration and CTA when there's no content
 * 
 * @param {Object} props
 * @param {string} props.title - Title text (default: "No content yet")
 * @param {string} props.description - Description text
 * @param {string} props.ctaText - CTA button text (default: "Create Content")
 * @param {Function} props.onCtaClick - CTA button click handler
 * @param {React.ReactNode} props.icon - Custom icon (optional)
 * @param {React.ReactNode} props.children - Additional content (optional)
 */
const EmptyState = ({
  title = 'No content yet',
  description = 'Get started by creating your first multi-platform content.',
  ctaText = 'Create Content',
  onCtaClick,
  icon,
  children,
}) => {
  const { isDark } = useDarkMode();

  const DefaultIcon = icon || Sparkles;

  return (
    <div className={cn(
      'flex flex-col items-center justify-center py-12 px-4 text-center',
      isDark ? 'bg-gray-900' : 'bg-gray-50'
    )}>
      {/* Illustration */}
      <div className={cn(
        'w-24 h-24 rounded-full flex items-center justify-center mb-6',
        isDark ? 'bg-gray-800' : 'bg-white',
        'shadow-lg'
      )}>
        <DefaultIcon className={cn(
          'w-12 h-12',
          isDark ? 'text-blue-400' : 'text-blue-600'
        )} />
      </div>

      {/* Title */}
      <h3 className={cn(
        'text-2xl font-semibold mb-2',
        isDark ? 'text-white' : 'text-gray-900'
      )}>
        {title}
      </h3>

      {/* Description */}
      <p className={cn(
        'text-base max-w-md mb-6',
        isDark ? 'text-gray-400' : 'text-gray-600'
      )}>
        {description}
      </p>

      {/* CTA Button */}
      {onCtaClick && (
        <Button
          onClick={onCtaClick}
          className="flex items-center gap-2"
        >
          {ctaText}
          <ArrowRight className="w-4 h-4" />
        </Button>
      )}

      {/* Additional Content */}
      {children && (
        <div className="mt-6">
          {children}
        </div>
      )}
    </div>
  );
};

export default EmptyState;
