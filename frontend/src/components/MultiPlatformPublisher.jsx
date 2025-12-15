import React, { useState } from 'react';
import DerivativeTabs from './DerivativeTabs';
import TwitterPreview from './TwitterPreview';
import LinkedInPreview from './LinkedInPreview';
import CopyButton from './CopyButton';
import { useDarkMode } from '../context/DarkModeContext';
import { cn } from '../lib/utils';

/**
 * MultiPlatformPublisher Component
 * 
 * Example usage of all the multi-platform publisher components
 */
const MultiPlatformPublisher = () => {
  const { isDark } = useDarkMode();
  const [activeTab, setActiveTab] = useState('twitter');
  
  // Example derivatives for different platforms
  const [derivatives, setDerivatives] = useState({
    twitter: 'Just launched our new product! 🚀 Check it out and let us know what you think. #innovation #tech',
    linkedin: 'Excited to share that we\'ve just launched our latest product innovation. This represents months of research and development, and we\'re thrilled to bring it to market. Looking forward to hearing your thoughts and feedback.',
    facebook: 'We\'re excited to announce our new product launch! 🎉 After months of hard work, it\'s finally here. Check it out and share your thoughts with us.',
    instagram: 'New product alert! ✨ Swipe to see more 👉 #newproduct #innovation #launch',
    tiktok: 'POV: You just launched your new product 🚀 #fyp #productlaunch #innovation',
  });

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
  };

  const renderPreview = (platformId, content) => {
    switch (platformId) {
      case 'twitter':
        return (
          <TwitterPreview
            content={content}
            authorName="Your Name"
            authorHandle="@yourhandle"
            timestamp="now"
          />
        );
      case 'linkedin':
        return (
          <LinkedInPreview
            content={content}
            authorName="Your Name"
            authorTitle="Your Title at Company"
            timestamp="now"
          />
        );
      case 'facebook':
      case 'instagram':
      case 'tiktok':
        return (
          <div className={cn(
            'p-4 rounded-lg border',
            isDark ? 'bg-gray-800 border-gray-700 text-gray-200' : 'bg-white border-gray-200 text-gray-900'
          )}>
            <p className="text-sm">{content}</p>
            <p className="text-xs mt-2 text-gray-500">
              Preview for {platformId} coming soon...
            </p>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className={cn(
      'w-full p-6',
      isDark ? 'bg-gray-900' : 'bg-gray-50'
    )}>
      <div className="max-w-6xl mx-auto">
        <h1 className={cn(
          'text-3xl font-bold mb-6',
          isDark ? 'text-white' : 'text-gray-900'
        )}>
          Multi-Platform Publisher
        </h1>

        <DerivativeTabs
          derivatives={derivatives}
          activeTab={activeTab}
          onTabChange={handleTabChange}
        >
          {(platformId, content, charCount, charLimit) => (
            <div className="space-y-4">
              {/* Preview Section */}
              <div>
                <h2 className={cn(
                  'text-lg font-semibold mb-3',
                  isDark ? 'text-white' : 'text-gray-900'
                )}>
                  Preview
                </h2>
                {renderPreview(platformId, content)}
              </div>

              {/* Actions */}
              <div className="flex items-center gap-3">
                <CopyButton
                  text={content}
                  variant="outline"
                  successMessage="Copied to clipboard!"
                />
                <div className={cn(
                  'text-sm',
                  isDark ? 'text-gray-400' : 'text-gray-600'
                )}>
                  {charCount} / {charLimit} characters
                  {charCount > charLimit && (
                    <span className="text-red-500 ml-2">
                      ({charCount - charLimit} over limit)
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}
        </DerivativeTabs>
      </div>
    </div>
  );
};

export default MultiPlatformPublisher;


