import React from 'react';
import { Twitter, Linkedin, Facebook, Instagram, Music } from 'lucide-react';
import TwitterPreview from './TwitterPreview';
import LinkedInPreview from './LinkedInPreview';
import FacebookPreview from './FacebookPreview';
import InstagramPreview from './InstagramPreview';
import TikTokPreview from './TikTokPreview';
import { useDarkMode } from '../context/DarkModeContext';
import { cn } from '../lib/utils';

/**
 * Platform configurations
 */
const PLATFORMS = [
  { id: 'twitter', name: 'Twitter', icon: Twitter, color: 'text-blue-400' },
  { id: 'linkedin', name: 'LinkedIn', icon: Linkedin, color: 'text-blue-600' },
  { id: 'facebook', name: 'Facebook', icon: Facebook, color: 'text-blue-500' },
  { id: 'instagram', name: 'Instagram', icon: Instagram, color: 'text-pink-500' },
  { id: 'tiktok', name: 'TikTok', icon: Music, color: 'text-black dark:text-white' },
];

/**
 * ComparePreviews Component
 * 
 * Displays side-by-side previews of all platforms for the same content
 * 
 * @param {Object} props
 * @param {Object} props.derivatives - Object with platform IDs as keys and content as values
 * @param {string} props.authorName - Author name for previews
 * @param {string} props.authorHandle - Author handle for Twitter
 * @param {string} props.authorTitle - Author title for LinkedIn
 * @param {string} props.avatar - Avatar URL
 */
const ComparePreviews = ({
  derivatives = {},
  authorName = 'Your Name',
  authorHandle = '@yourhandle',
  authorTitle = 'Your Title',
  avatar,
}) => {
  const { isDark } = useDarkMode();

  const renderPreview = (platformId, content) => {
    if (!content) {
      return (
        <div className={cn(
          'p-4 rounded-lg border border-dashed flex items-center justify-center min-h-[200px]',
          isDark ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-300'
        )}>
          <p className={cn(
            'text-sm',
            isDark ? 'text-gray-500' : 'text-gray-400'
          )}>
            No content for {PLATFORMS.find(p => p.id === platformId)?.name}
          </p>
        </div>
      );
    }

    switch (platformId) {
      case 'twitter':
        return (
          <TwitterPreview
            content={content}
            authorName={authorName}
            authorHandle={authorHandle}
            avatar={avatar}
            timestamp="now"
          />
        );
      case 'linkedin':
        return (
          <LinkedInPreview
            content={content}
            authorName={authorName}
            authorTitle={authorTitle}
            avatar={avatar}
            timestamp="now"
          />
        );
      case 'facebook':
        return (
          <FacebookPreview
            content={content}
            author={authorName}
            authorHandle={authorHandle}
            timestamp="now"
            avatar={avatar}
          />
        );
      case 'instagram':
        return (
          <InstagramPreview
            content={content}
            author={authorHandle?.replace('@', '') || 'creator'}
            timestamp="now"
            avatar={avatar}
          />
        );
      case 'tiktok':
        return (
          <TikTokPreview
            content={content}
            author={authorHandle?.replace('@', '') || 'creator'}
            timestamp="now"
            avatar={avatar}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="w-full">
      <div className={cn(
        'mb-4 pb-3 border-b',
        isDark ? 'border-gray-700' : 'border-gray-200'
      )}>
        <h2 className={cn(
          'text-xl font-semibold',
          isDark ? 'text-white' : 'text-gray-900'
        )}>
          Compare All Platforms
        </h2>
        <p className={cn(
          'text-sm mt-1',
          isDark ? 'text-gray-400' : 'text-gray-600'
        )}>
          Preview how your content looks across different platforms
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
        {PLATFORMS.map((platform) => {
          const Icon = platform.icon;
          const content = derivatives[platform.id] || '';

          return (
            <div
              key={platform.id}
              className={cn(
                'rounded-lg p-4',
                isDark ? 'bg-gray-800/50' : 'bg-gray-50'
              )}
            >
              {/* Platform Header */}
              <div className="flex items-center gap-2 mb-3">
                <Icon className={cn('w-5 h-5', platform.color)} />
                <h3 className={cn(
                  'font-semibold text-sm',
                  isDark ? 'text-white' : 'text-gray-900'
                )}>
                  {platform.name}
                </h3>
              </div>

              {/* Preview */}
              <div className="transform scale-90 origin-top-left">
                {renderPreview(platform.id, content)}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ComparePreviews;

