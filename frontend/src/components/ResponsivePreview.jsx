import React, { useState } from 'react';
import { Smartphone, Monitor, Tablet } from 'lucide-react';
import { useDarkMode } from '../context/DarkModeContext';
import { cn } from '../lib/utils';
import TwitterPreview from './TwitterPreview';
import LinkedInPreview from './LinkedInPreview';
import FacebookPreview from './FacebookPreview';
import InstagramPreview from './InstagramPreview';
import TikTokPreview from './TikTokPreview';

/**
 * ResponsivePreview Component
 * 
 * Displays platform previews with responsive view toggle (mobile/desktop/tablet)
 * 
 * @param {Object} props
 * @param {string} props.platform - Platform ID (twitter, linkedin, facebook, instagram, tiktok)
 * @param {string} props.content - Content to display
 * @param {Object} props.authorInfo - Author information { name, handle, title, company, avatar }
 */
const ResponsivePreview = ({
  platform,
  content = '',
  authorInfo = {
    name: 'Content Creator',
    handle: '@creator',
    title: 'Content Strategist',
    company: 'Company',
    avatar: null,
  },
}) => {
  const { isDark } = useDarkMode();
  const [viewMode, setViewMode] = useState('desktop'); // 'mobile', 'tablet', 'desktop'

  const renderPreview = () => {
    const previewProps = {
      content,
      author: authorInfo.name,
      authorName: authorInfo.name,
      authorHandle: authorInfo.handle,
      username: authorInfo.handle?.replace('@', '') || 'creator',
      authorTitle: authorInfo.title,
      company: authorInfo.company,
      timestamp: 'now',
      avatar: authorInfo.avatar,
    };

    switch (platform?.toLowerCase()) {
      case 'twitter':
        return <TwitterPreview {...previewProps} />;
      case 'linkedin':
        return <LinkedInPreview {...previewProps} />;
      case 'facebook':
        return <FacebookPreview {...previewProps} />;
      case 'instagram':
        return <InstagramPreview {...previewProps} author={authorInfo.handle?.replace('@', '') || 'creator'} />;
      case 'tiktok':
        return <TikTokPreview {...previewProps} author={authorInfo.handle?.replace('@', '') || 'creator'} />;
      default:
        return (
          <div className={cn(
            'p-8 text-center rounded-lg border',
            isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
          )}>
            <p className={cn(isDark ? 'text-gray-400' : 'text-gray-600')}>
              Preview not available for {platform}
            </p>
          </div>
        );
    }
  };

  const getViewModeStyles = () => {
    switch (viewMode) {
      case 'mobile':
        return {
          container: 'max-w-sm mx-auto',
          scale: 'scale-90',
        };
      case 'tablet':
        return {
          container: 'max-w-2xl mx-auto',
          scale: 'scale-95',
        };
      case 'desktop':
        return {
          container: 'max-w-4xl mx-auto',
          scale: 'scale-100',
        };
      default:
        return {
          container: 'max-w-4xl mx-auto',
          scale: 'scale-100',
        };
    }
  };

  const viewStyles = getViewModeStyles();

  return (
    <div className="w-full">
      {/* View Mode Toggle */}
      <div className={cn(
        'mb-4 flex items-center justify-between p-2 rounded-lg',
        isDark ? 'bg-gray-800 border border-gray-700' : 'bg-gray-50 border border-gray-200'
      )}>
        <div className="flex items-center gap-2">
          <span className={cn('text-sm font-medium', isDark ? 'text-gray-300' : 'text-gray-700')}>
            View Mode:
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setViewMode('mobile')}
            className={cn(
              'p-2 rounded-lg transition-all flex items-center gap-2',
              viewMode === 'mobile'
                ? isDark
                  ? 'bg-blue-600 text-white'
                  : 'bg-blue-600 text-white'
                : isDark
                  ? 'text-gray-400 hover:bg-gray-700'
                  : 'text-gray-600 hover:bg-gray-100'
            )}
            title="Mobile View"
          >
            <Smartphone className="w-4 h-4" />
            <span className="text-xs">Mobile</span>
          </button>
          <button
            onClick={() => setViewMode('tablet')}
            className={cn(
              'p-2 rounded-lg transition-all flex items-center gap-2',
              viewMode === 'tablet'
                ? isDark
                  ? 'bg-blue-600 text-white'
                  : 'bg-blue-600 text-white'
                : isDark
                  ? 'text-gray-400 hover:bg-gray-700'
                  : 'text-gray-600 hover:bg-gray-100'
            )}
            title="Tablet View"
          >
            <Tablet className="w-4 h-4" />
            <span className="text-xs">Tablet</span>
          </button>
          <button
            onClick={() => setViewMode('desktop')}
            className={cn(
              'p-2 rounded-lg transition-all flex items-center gap-2',
              viewMode === 'desktop'
                ? isDark
                  ? 'bg-blue-600 text-white'
                  : 'bg-blue-600 text-white'
                : isDark
                  ? 'text-gray-400 hover:bg-gray-700'
                  : 'text-gray-600 hover:bg-gray-100'
            )}
            title="Desktop View"
          >
            <Monitor className="w-4 h-4" />
            <span className="text-xs">Desktop</span>
          </button>
        </div>
      </div>

      {/* Preview Container */}
      <div className={cn(
        'rounded-lg border p-4 transition-all',
        isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200',
        viewStyles.container
      )}>
        <div className={cn('transition-transform duration-300', viewStyles.scale)}>
          {renderPreview()}
        </div>
      </div>

      {/* View Info */}
      <div className={cn(
        'mt-2 text-xs text-center',
        isDark ? 'text-gray-500' : 'text-gray-500'
      )}>
        {viewMode === 'mobile' && '📱 Mobile view (375px width)'}
        {viewMode === 'tablet' && '📱 Tablet view (768px width)'}
        {viewMode === 'desktop' && '🖥️ Desktop view (full width)'}
      </div>
    </div>
  );
};

export default ResponsivePreview;
