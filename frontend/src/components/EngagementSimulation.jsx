import React, { useState, useEffect } from 'react';
import { ThumbsUp, MessageCircle, Share2, Heart, TrendingUp } from 'lucide-react';
import { useDarkMode } from '../context/DarkModeContext';
import { cn } from '../lib/utils';

/**
 * EngagementSimulation Component
 * 
 * Simulates engagement metrics (likes, comments, shares) for content preview
 * 
 * @param {Object} props
 * @param {string} props.content - Content to simulate engagement for
 * @param {string} props.platformId - Platform ID (twitter, linkedin, etc.)
 * @param {boolean} props.autoSimulate - Auto-simulate on mount (default: true)
 */
const EngagementSimulation = ({
  content = '',
  platformId = 'twitter',
  autoSimulate = true,
}) => {
  const { isDark } = useDarkMode();
  const [engagement, setEngagement] = useState({
    likes: 0,
    comments: 0,
    shares: 0,
    views: 0,
  });
  const [simulating, setSimulating] = useState(false);

  // Platform-specific engagement multipliers
  const platformMultipliers = {
    twitter: { likes: 1.2, comments: 0.3, shares: 0.5, views: 10 },
    linkedin: { likes: 1.5, comments: 0.8, shares: 0.4, views: 8 },
    facebook: { likes: 2.0, comments: 1.2, shares: 0.6, views: 12 },
    instagram: { likes: 3.0, comments: 0.4, shares: 0.2, views: 15 },
    tiktok: { likes: 4.0, comments: 0.5, shares: 0.3, views: 20 },
  };

  // Simulate engagement based on content
  const simulateEngagement = () => {
    if (!content || content.trim().length === 0) {
      setEngagement({ likes: 0, comments: 0, shares: 0, views: 0 });
      return;
    }

    setSimulating(true);

    // Base engagement calculation
    const contentLength = content.length;
    const hasHashtags = (content.match(/#\w+/g) || []).length;
    const hasMentions = (content.match(/@\w+/g) || []).length;
    const hasEmojis = (content.match(/[\u{1F300}-\u{1F9FF}]/gu) || []).length;

    // Calculate base metrics
    const multiplier = platformMultipliers[platformId] || platformMultipliers.twitter;
    const baseViews = Math.floor(contentLength * 0.5 * multiplier.views);
    const baseLikes = Math.floor(baseViews * 0.05 * multiplier.likes);
    const baseComments = Math.floor(baseLikes * multiplier.comments);
    const baseShares = Math.floor(baseLikes * multiplier.shares);

    // Apply bonuses
    const hashtagBonus = hasHashtags * 10;
    const mentionBonus = hasMentions * 5;
    const emojiBonus = hasEmojis * 3;

    // Final calculation with animation
    const targetEngagement = {
      views: baseViews + hashtagBonus + mentionBonus,
      likes: baseLikes + Math.floor(hashtagBonus * 0.3) + emojiBonus,
      comments: baseComments + Math.floor(mentionBonus * 0.5),
      shares: baseShares + Math.floor(hashtagBonus * 0.2),
    };

    // Animate to target values
    animateEngagement(targetEngagement);
  };

  const animateEngagement = (target) => {
    const duration = 1000; // 1 second
    const steps = 30;
    const stepDuration = duration / steps;

    let currentStep = 0;
    const interval = setInterval(() => {
      currentStep++;
      const progress = currentStep / steps;
      const easeOut = 1 - Math.pow(1 - progress, 3); // Ease out cubic

      setEngagement({
        views: Math.floor(target.views * easeOut),
        likes: Math.floor(target.likes * easeOut),
        comments: Math.floor(target.comments * easeOut),
        shares: Math.floor(target.shares * easeOut),
      });

      if (currentStep >= steps) {
        clearInterval(interval);
        setEngagement(target);
        setSimulating(false);
      }
    }, stepDuration);
  };

  useEffect(() => {
    if (autoSimulate && content) {
      simulateEngagement();
    }
  }, [content, platformId, autoSimulate]);

  const formatNumber = (num) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  };

  const engagementItems = [
    {
      icon: Heart,
      label: 'Likes',
      value: engagement.likes,
      color: isDark ? 'text-red-400' : 'text-red-600',
    },
    {
      icon: MessageCircle,
      label: 'Comments',
      value: engagement.comments,
      color: isDark ? 'text-blue-400' : 'text-blue-600',
    },
    {
      icon: Share2,
      label: 'Shares',
      value: engagement.shares,
      color: isDark ? 'text-green-400' : 'text-green-600',
    },
    {
      icon: TrendingUp,
      label: 'Views',
      value: engagement.views,
      color: isDark ? 'text-purple-400' : 'text-purple-600',
    },
  ];

  return (
    <div className={cn(
      'rounded-lg border p-4',
      isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
    )}>
      <div className="flex items-center justify-between mb-3">
        <h3 className={cn(
          'text-sm font-semibold',
          isDark ? 'text-gray-300' : 'text-gray-700'
        )}>
          Engagement Simulation
        </h3>
        {simulating && (
          <div className={cn(
            'text-xs',
            isDark ? 'text-gray-500' : 'text-gray-400'
          )}>
            Calculating...
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {engagementItems.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className={cn(
                'flex flex-col items-center p-3 rounded-lg border',
                isDark ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'
              )}
            >
              <Icon className={cn('w-5 h-5 mb-2', item.color)} />
              <div className={cn(
                'text-lg font-bold',
                isDark ? 'text-white' : 'text-gray-900'
              )}>
                {formatNumber(item.value)}
              </div>
              <div className={cn(
                'text-xs',
                isDark ? 'text-gray-400' : 'text-gray-500'
              )}>
                {item.label}
              </div>
            </div>
          );
        })}
      </div>

      {!autoSimulate && (
        <button
          onClick={simulateEngagement}
          disabled={simulating || !content}
          className={cn(
            'w-full mt-3 px-4 py-2 rounded-lg text-sm font-medium transition-colors',
            isDark
              ? 'bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-50'
              : 'bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-50'
          )}
        >
          {simulating ? 'Simulating...' : 'Simulate Engagement'}
        </button>
      )}
    </div>
  );
};

export default EngagementSimulation;


