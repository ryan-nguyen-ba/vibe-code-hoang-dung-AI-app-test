import React, { useState, useEffect } from 'react';
import DerivativeTabs from './DerivativeTabs';
import ComparePreviews from './ComparePreviews';
import ResponsivePreview from './ResponsivePreview';
import EmptyState from './EmptyState';
import LoadingSkeleton from './LoadingSkeleton';
import ThemeToggle from './ThemeToggle';
import TwitterPreview from './TwitterPreview';
import LinkedInPreview from './LinkedInPreview';
import CopyButton from './CopyButton';
import { useDarkMode } from '../context/DarkModeContext';
import { cn } from '../lib/utils';
import { Button } from './ui/button';
import { LayoutGrid, Eye, Loader2 } from 'lucide-react';

/**
 * MultiPlatformPublisherEnhanced Component
 * 
 * Enhanced version with all UI improvements:
 * - Compare Previews
 * - Responsive Preview
 * - Empty State
 * - Loading Skeleton
 * - Theme Toggle
 */
const MultiPlatformPublisherEnhanced = () => {
  const { isDark } = useDarkMode();
  const [activeTab, setActiveTab] = useState('twitter');
  const [viewMode, setViewMode] = useState('tabs'); // 'tabs' | 'compare'
  const [isGenerating, setIsGenerating] = useState(false);
  
  // Example derivatives for different platforms
  const [derivatives, setDerivatives] = useState({
    twitter: '',
    linkedin: '',
    facebook: '',
    instagram: '',
    tiktok: '',
  });

  // Simulate generating content
  const handleGenerate = async () => {
    setIsGenerating(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    setDerivatives({
      twitter: 'Just launched our new product! 🚀 Check it out and let us know what you think. #innovation #tech',
      linkedin: 'Excited to share that we\'ve just launched our latest product innovation. This represents months of research and development, and we\'re thrilled to bring it to market. Looking forward to hearing your thoughts and feedback.',
      facebook: 'We\'re excited to announce our new product launch! 🎉 After months of hard work, it\'s finally here. Check it out and share your thoughts with us.',
      instagram: 'New product alert! ✨ Swipe to see more 👉 #newproduct #innovation #launch',
      tiktok: 'POV: You just launched your new product 🚀 #fyp #productlaunch #innovation',
    });
    
    setIsGenerating(false);
  };

  const hasContent = Object.values(derivatives).some(content => content.trim().length > 0);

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
      default:
        return (
          <div className={cn(
            'p-4 rounded-lg border',
            isDark ? 'bg-gray-800 border-gray-700 text-gray-200' : 'bg-white border-gray-200 text-gray-900'
          )}>
            <p className="text-sm">{content || 'No content available'}</p>
          </div>
        );
    }
  };

  return (
    <div className={cn(
      'w-full min-h-screen p-6',
      isDark ? 'bg-gray-900' : 'bg-gray-50'
    )}>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className={cn(
              'text-3xl font-bold mb-2',
              isDark ? 'text-white' : 'text-gray-900'
            )}>
              Multi-Platform Publisher
            </h1>
            <p className={cn(
              'text-sm',
              isDark ? 'text-gray-400' : 'text-gray-600'
            )}>
              Create and preview content for all social media platforms
            </p>
          </div>
          <ThemeToggle />
        </div>

        {/* View Mode Toggle */}
        <div className={cn(
          'flex items-center gap-2 mb-6 p-2 rounded-lg',
          isDark ? 'bg-gray-800' : 'bg-white border border-gray-200'
        )}>
          <Button
            variant={viewMode === 'tabs' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('tabs')}
            className="flex items-center gap-2"
          >
            <LayoutGrid className="w-4 h-4" />
            Tabs View
          </Button>
          <Button
            variant={viewMode === 'compare' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('compare')}
            className="flex items-center gap-2"
          >
            <Eye className="w-4 h-4" />
            Compare View
          </Button>
        </div>

        {/* Content Area */}
        {!hasContent && !isGenerating ? (
          <EmptyState
            title="No content generated yet"
            description="Generate multi-platform content variations to get started. Your content will be optimized for each platform."
            ctaText="Generate Content"
            onCtaClick={handleGenerate}
            icon={Loader2}
          />
        ) : isGenerating ? (
          <div className="space-y-4">
            <div className={cn(
              'p-6 rounded-lg border',
              isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
            )}>
              <div className="flex items-center gap-3 mb-4">
                <Loader2 className="w-5 h-5 animate-spin text-blue-500" />
                <h3 className={cn(
                  'font-semibold',
                  isDark ? 'text-white' : 'text-gray-900'
                )}>
                  Generating content...
                </h3>
              </div>
              <LoadingSkeleton variant="tweet" />
            </div>
          </div>
        ) : viewMode === 'compare' ? (
          <ComparePreviews
            derivatives={derivatives}
            authorName="Your Name"
            authorHandle="@yourhandle"
            authorTitle="Your Title at Company"
          />
        ) : (
          <div className="space-y-6">
            <DerivativeTabs
              derivatives={derivatives}
              activeTab={activeTab}
              onTabChange={handleTabChange}
            >
              {(platformId, content, charCount, charLimit) => (
                <div className="space-y-4">
                  {/* Responsive Preview */}
                  <div>
                    <h2 className={cn(
                      'text-lg font-semibold mb-3',
                      isDark ? 'text-white' : 'text-gray-900'
                    )}>
                      Preview
                    </h2>
                    <ResponsivePreview>
                      {renderPreview(platformId, content)}
                    </ResponsivePreview>
                  </div>

                  {/* Actions */}
                  <div className={cn(
                    'flex items-center justify-between p-4 rounded-lg border',
                    isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
                  )}
                  >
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
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleGenerate}
                      disabled={isGenerating}
                    >
                      {isGenerating ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Regenerating...
                        </>
                      ) : (
                        'Regenerate'
                      )}
                    </Button>
                  </div>
                </div>
              )}
            </DerivativeTabs>
          </div>
        )}
      </div>
    </div>
  );
};

export default MultiPlatformPublisherEnhanced;

