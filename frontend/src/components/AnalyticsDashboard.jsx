import React from 'react';
import { TrendingUp, Users, Share2, BarChart3 } from 'lucide-react';
import { useDarkMode } from '../context/DarkModeContext';
import { cn } from '../lib/utils';

/**
 * AnalyticsDashboard Component
 * 
 * Displays funnel analytics with charts for multi-platform content performance
 * 
 * @param {Object} props
 * @param {Object} props.data - Analytics data { drafts, scheduled, published, engagement }
 */
const AnalyticsDashboard = ({
  data = {
    drafts: 0,
    scheduled: 0,
    published: 0,
    engagement: {
      total: 0,
      byPlatform: {
        twitter: 0,
        linkedin: 0,
        facebook: 0,
        instagram: 0,
        tiktok: 0,
      },
    },
  },
}) => {
  const { isDark } = useDarkMode();

  // Calculate funnel percentages
  const total = data.drafts + data.scheduled + data.published;
  const draftsPercent = total > 0 ? (data.drafts / total) * 100 : 0;
  const scheduledPercent = total > 0 ? (data.scheduled / total) * 100 : 0;
  const publishedPercent = total > 0 ? (data.published / total) * 100 : 0;

  // Calculate conversion rates
  const draftToScheduled = data.drafts > 0 ? (data.scheduled / data.drafts) * 100 : 0;
  const scheduledToPublished = data.scheduled > 0 ? (data.published / data.scheduled) * 100 : 0;
  const overallConversion = total > 0 ? (data.published / total) * 100 : 0;

  const platforms = [
    { id: 'twitter', name: 'Twitter', color: 'bg-blue-500', icon: '𝕏' },
    { id: 'linkedin', name: 'LinkedIn', color: 'bg-blue-600', icon: 'in' },
    { id: 'facebook', name: 'Facebook', color: 'bg-blue-500', icon: 'f' },
    { id: 'instagram', name: 'Instagram', color: 'bg-pink-500', icon: '📷' },
    { id: 'tiktok', name: 'TikTok', color: 'bg-black', icon: '♪' },
  ];

  const totalEngagement = Object.values(data.engagement?.byPlatform || {}).reduce((sum, val) => sum + val, 0);

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div>
        <h2 className={cn(
          'text-2xl font-bold mb-2',
          isDark ? 'text-white' : 'text-gray-900'
        )}>
          Content Funnel Analytics
        </h2>
        <p className={cn(
          'text-sm',
          isDark ? 'text-gray-400' : 'text-gray-600'
        )}>
          Track your content journey from draft to published
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className={cn(
          'p-4 rounded-lg border',
          isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
        )}>
          <div className="flex items-center justify-between mb-2">
            <span className={cn('text-sm font-medium', isDark ? 'text-gray-400' : 'text-gray-600')}>
              Drafts
            </span>
            <BarChart3 className={cn('w-4 h-4', isDark ? 'text-gray-500' : 'text-gray-400')} />
          </div>
          <p className={cn('text-2xl font-bold', isDark ? 'text-white' : 'text-gray-900')}>
            {data.drafts}
          </p>
          <p className={cn('text-xs mt-1', isDark ? 'text-gray-500' : 'text-gray-500')}>
            {draftsPercent.toFixed(1)}% of total
          </p>
        </div>

        <div className={cn(
          'p-4 rounded-lg border',
          isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
        )}>
          <div className="flex items-center justify-between mb-2">
            <span className={cn('text-sm font-medium', isDark ? 'text-gray-400' : 'text-gray-600')}>
              Scheduled
            </span>
            <Share2 className={cn('w-4 h-4', isDark ? 'text-gray-500' : 'text-gray-400')} />
          </div>
          <p className={cn('text-2xl font-bold', isDark ? 'text-white' : 'text-gray-900')}>
            {data.scheduled}
          </p>
          <p className={cn('text-xs mt-1', isDark ? 'text-gray-500' : 'text-gray-500')}>
            {scheduledPercent.toFixed(1)}% of total
          </p>
        </div>

        <div className={cn(
          'p-4 rounded-lg border',
          isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
        )}>
          <div className="flex items-center justify-between mb-2">
            <span className={cn('text-sm font-medium', isDark ? 'text-gray-400' : 'text-gray-600')}>
              Published
            </span>
            <TrendingUp className={cn('w-4 h-4', isDark ? 'text-gray-500' : 'text-gray-400')} />
          </div>
          <p className={cn('text-2xl font-bold', isDark ? 'text-white' : 'text-gray-900')}>
            {data.published}
          </p>
          <p className={cn('text-xs mt-1', isDark ? 'text-gray-500' : 'text-gray-500')}>
            {publishedPercent.toFixed(1)}% of total
          </p>
        </div>

        <div className={cn(
          'p-4 rounded-lg border',
          isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
        )}>
          <div className="flex items-center justify-between mb-2">
            <span className={cn('text-sm font-medium', isDark ? 'text-gray-400' : 'text-gray-600')}>
              Total Engagement
            </span>
            <Users className={cn('w-4 h-4', isDark ? 'text-gray-500' : 'text-gray-400')} />
          </div>
          <p className={cn('text-2xl font-bold', isDark ? 'text-white' : 'text-gray-900')}>
            {totalEngagement.toLocaleString()}
          </p>
          <p className={cn('text-xs mt-1', isDark ? 'text-gray-500' : 'text-gray-500')}>
            Across all platforms
          </p>
        </div>
      </div>

      {/* Funnel Chart */}
      <div className={cn(
        'p-6 rounded-lg border',
        isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
      )}>
        <h3 className={cn(
          'text-lg font-semibold mb-4',
          isDark ? 'text-white' : 'text-gray-900'
        )}>
          Content Funnel
        </h3>
        
        <div className="space-y-4">
          {/* Drafts */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className={cn('text-sm font-medium', isDark ? 'text-gray-300' : 'text-gray-700')}>
                Drafts
              </span>
              <span className={cn('text-sm', isDark ? 'text-gray-400' : 'text-gray-600')}>
                {data.drafts} ({draftsPercent.toFixed(1)}%)
              </span>
            </div>
            <div className={cn(
              'h-8 rounded-lg transition-all',
              isDark ? 'bg-gray-700' : 'bg-gray-200'
            )}>
              <div
                className={cn(
                  'h-full rounded-lg flex items-center justify-end pr-2',
                  'bg-gradient-to-r from-yellow-500 to-yellow-600'
                )}
                style={{ width: `${Math.min(draftsPercent, 100)}%` }}
              >
                {draftsPercent > 10 && (
                  <span className="text-xs font-semibold text-white">
                    {draftsPercent.toFixed(0)}%
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Scheduled */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className={cn('text-sm font-medium', isDark ? 'text-gray-300' : 'text-gray-700')}>
                Scheduled
              </span>
              <span className={cn('text-sm', isDark ? 'text-gray-400' : 'text-gray-600')}>
                {data.scheduled} ({scheduledPercent.toFixed(1)}%)
                {data.drafts > 0 && (
                  <span className="ml-2 text-xs">
                    ({draftToScheduled.toFixed(1)}% conversion)
                  </span>
                )}
              </span>
            </div>
            <div className={cn(
              'h-8 rounded-lg transition-all',
              isDark ? 'bg-gray-700' : 'bg-gray-200'
            )}>
              <div
                className={cn(
                  'h-full rounded-lg flex items-center justify-end pr-2',
                  'bg-gradient-to-r from-blue-500 to-blue-600'
                )}
                style={{ width: `${Math.min(scheduledPercent, 100)}%` }}
              >
                {scheduledPercent > 10 && (
                  <span className="text-xs font-semibold text-white">
                    {scheduledPercent.toFixed(0)}%
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Published */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className={cn('text-sm font-medium', isDark ? 'text-gray-300' : 'text-gray-700')}>
                Published
              </span>
              <span className={cn('text-sm', isDark ? 'text-gray-400' : 'text-gray-600')}>
                {data.published} ({publishedPercent.toFixed(1)}%)
                {data.scheduled > 0 && (
                  <span className="ml-2 text-xs">
                    ({scheduledToPublished.toFixed(1)}% conversion)
                  </span>
                )}
              </span>
            </div>
            <div className={cn(
              'h-8 rounded-lg transition-all',
              isDark ? 'bg-gray-700' : 'bg-gray-200'
            )}>
              <div
                className={cn(
                  'h-full rounded-lg flex items-center justify-end pr-2',
                  'bg-gradient-to-r from-green-500 to-green-600'
                )}
                style={{ width: `${Math.min(publishedPercent, 100)}%` }}
              >
                {publishedPercent > 10 && (
                  <span className="text-xs font-semibold text-white">
                    {publishedPercent.toFixed(0)}%
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Overall Conversion */}
        <div className={cn(
          'mt-6 pt-4 border-t',
          isDark ? 'border-gray-700' : 'border-gray-200'
        )}>
          <div className="flex items-center justify-between">
            <span className={cn('text-sm font-medium', isDark ? 'text-gray-300' : 'text-gray-700')}>
              Overall Conversion Rate
            </span>
            <span className={cn(
              'text-lg font-bold',
              isDark ? 'text-green-400' : 'text-green-600'
            )}>
              {overallConversion.toFixed(1)}%
            </span>
          </div>
        </div>
      </div>

      {/* Platform Engagement */}
      <div className={cn(
        'p-6 rounded-lg border',
        isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
      )}>
        <h3 className={cn(
          'text-lg font-semibold mb-4',
          isDark ? 'text-white' : 'text-gray-900'
        )}>
          Engagement by Platform
        </h3>
        
        <div className="space-y-3">
          {platforms.map((platform) => {
            const engagement = data.engagement?.byPlatform?.[platform.id] || 0;
            const percent = totalEngagement > 0 ? (engagement / totalEngagement) * 100 : 0;

            return (
              <div key={platform.id}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{platform.icon}</span>
                    <span className={cn('text-sm font-medium', isDark ? 'text-gray-300' : 'text-gray-700')}>
                      {platform.name}
                    </span>
                  </div>
                  <span className={cn('text-sm', isDark ? 'text-gray-400' : 'text-gray-600')}>
                    {engagement.toLocaleString()} ({percent.toFixed(1)}%)
                  </span>
                </div>
                <div className={cn(
                  'h-6 rounded-lg transition-all',
                  isDark ? 'bg-gray-700' : 'bg-gray-200'
                )}>
                  <div
                    className={cn(
                      'h-full rounded-lg flex items-center justify-end pr-2',
                      platform.color
                    )}
                    style={{ width: `${Math.min(percent, 100)}%` }}
                  >
                    {percent > 5 && (
                      <span className="text-xs font-semibold text-white">
                        {percent.toFixed(0)}%
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default AnalyticsDashboard;


