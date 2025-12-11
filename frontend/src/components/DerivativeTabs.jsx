import React, { useState } from 'react';
import { useDarkMode } from '../context/DarkModeContext';
import { cn } from '../lib/utils';

// Platform configurations with character limits
const PLATFORMS = {
  twitter: {
    id: 'twitter',
    name: 'Twitter/X',
    icon: '𝕏',
    color: 'text-black dark:text-white',
    limit: 280,
  },
  linkedin: {
    id: 'linkedin',
    name: 'LinkedIn',
    icon: 'in',
    color: 'text-blue-600',
    limit: 3000,
  },
  facebook: {
    id: 'facebook',
    name: 'Facebook',
    icon: 'f',
    color: 'text-blue-500',
    limit: 63206,
  },
  instagram: {
    id: 'instagram',
    name: 'Instagram',
    icon: '📷',
    color: 'text-pink-500',
    limit: 2200,
  },
  tiktok: {
    id: 'tiktok',
    name: 'TikTok',
    icon: '♪',
    color: 'text-black dark:text-white',
    limit: 2200,
  },
};

const DerivativeTabs = ({ derivatives = {}, activeTab, onTabChange, className = '' }) => {
  const { isDark } = useDarkMode();

  const getCharacterCount = (platformId) => {
    const content = derivatives[platformId]?.content || '';
    return content.length;
  };

  const isOverLimit = (platformId) => {
    const count = getCharacterCount(platformId);
    const limit = PLATFORMS[platformId]?.limit || 0;
    return count > limit;
  };

  return (
    <div className={cn('flex flex-wrap gap-2', className)}>
      {Object.values(PLATFORMS).map((platform) => {
        const hasContent = derivatives[platform.id]?.content;
        const charCount = getCharacterCount(platform.id);
        const overLimit = isOverLimit(platform.id);
        const isActive = activeTab === platform.id;

        return (
          <button
            key={platform.id}
            onClick={() => onTabChange(platform.id)}
            disabled={!hasContent}
            className={cn(
              'relative px-4 py-2.5 rounded-lg font-medium transition-all duration-200',
              'flex items-center gap-2 min-w-[120px]',
              hasContent
                ? isActive
                  ? isDark
                    ? 'bg-blue-600 text-white shadow-lg'
                    : 'bg-blue-600 text-white shadow-lg'
                  : isDark
                    ? 'bg-gray-700 text-gray-200 hover:bg-gray-600'
                    : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200'
                : isDark
                  ? 'bg-gray-800 text-gray-500 cursor-not-allowed opacity-50'
                  : 'bg-gray-100 text-gray-400 cursor-not-allowed opacity-50'
            )}
          >
            <span className={cn('text-lg font-bold', platform.color)}>
              {platform.icon}
            </span>
            <span className="flex-1 text-sm">{platform.name}</span>
            {hasContent && (
              <span
                className={cn(
                  'px-2 py-0.5 rounded-full text-xs font-semibold',
                  overLimit
                    ? 'bg-red-500 text-white'
                    : isDark
                      ? 'bg-green-600 text-white'
                      : 'bg-green-500 text-white'
                )}
              >
                {charCount}/{platform.limit}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};

export default DerivativeTabs;
