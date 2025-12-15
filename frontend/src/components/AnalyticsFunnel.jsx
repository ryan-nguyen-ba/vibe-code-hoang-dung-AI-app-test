import React, { useState, useEffect } from 'react';
import { TrendingUp, FileText, Package, Send, ArrowDown } from 'lucide-react';
import { useDarkMode } from '../context/DarkModeContext';
import { cn } from '../lib/utils';

/**
 * AnalyticsFunnel Component
 * 
 * Displays funnel chart from draft → derivatives → publish
 * 
 * @param {Object} props
 * @param {Object} props.data - Funnel data { drafts, derivatives, published }
 * @param {Function} props.onRefresh - Callback to refresh data
 */
const AnalyticsFunnel = ({
  data = { drafts: 0, derivatives: 0, published: 0 },
  onRefresh,
}) => {
  const { isDark } = useDarkMode();

  // Calculate percentages
  const total = data.drafts || 0;
  const derivativesCount = data.derivatives || 0;
  const publishedCount = data.published || 0;

  const derivativesPercent = total > 0 ? (derivativesCount / total) * 100 : 0;
  const publishedPercent = total > 0 ? (publishedCount / total) * 100 : 0;
  const conversionRate = derivativesCount > 0 ? (publishedCount / derivativesCount) * 100 : 0;

  const stages = [
    {
      label: 'Drafts',
      count: total,
      percent: 100,
      icon: FileText,
      color: isDark ? 'bg-blue-500/20 text-blue-400' : 'bg-blue-100 text-blue-700',
      borderColor: isDark ? 'border-blue-500' : 'border-blue-300',
    },
    {
      label: 'Derivatives',
      count: derivativesCount,
      percent: derivativesPercent,
      icon: Package,
      color: isDark ? 'bg-purple-500/20 text-purple-400' : 'bg-purple-100 text-purple-700',
      borderColor: isDark ? 'border-purple-500' : 'border-purple-300',
    },
    {
      label: 'Published',
      count: publishedCount,
      percent: publishedPercent,
      icon: Send,
      color: isDark ? 'bg-green-500/20 text-green-400' : 'bg-green-100 text-green-700',
      borderColor: isDark ? 'border-green-500' : 'border-green-300',
    },
  ];

  return (
    <div className={cn(
      'rounded-lg border p-6',
      isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
    )}>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <TrendingUp className={cn(
            'w-5 h-5',
            isDark ? 'text-gray-400' : 'text-gray-600'
          )} />
          <h3 className={cn(
            'text-lg font-semibold',
            isDark ? 'text-white' : 'text-gray-900'
          )}>
            Content Funnel
          </h3>
        </div>
      </div>

      {/* Funnel Visualization */}
      <div className="space-y-4">
        {stages.map((stage, index) => {
          const Icon = stage.icon;
          const isLast = index === stages.length - 1;
          
          return (
            <div key={stage.label} className="relative">
              {/* Stage Card */}
              <div className={cn(
                'p-4 rounded-lg border-2 transition-all',
                stage.borderColor,
                isDark ? 'bg-gray-900/50' : 'bg-gray-50'
              )}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      'p-2 rounded-lg',
                      stage.color
                    )}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className={cn(
                        'font-semibold',
                        isDark ? 'text-white' : 'text-gray-900'
                      )}>
                        {stage.label}
                      </h4>
                      <p className={cn(
                        'text-sm',
                        isDark ? 'text-gray-400' : 'text-gray-600'
                      )}>
                        {stage.count.toLocaleString()} items
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={cn(
                      'text-2xl font-bold',
                      isDark ? 'text-white' : 'text-gray-900'
                    )}>
                      {stage.percent.toFixed(1)}%
                    </p>
                    {!isLast && (
                      <p className={cn(
                        'text-xs',
                        isDark ? 'text-gray-500' : 'text-gray-500'
                      )}>
                        of {stages[index - 1]?.count || total}
                      </p>
                    )}
                  </div>
                </div>

                {/* Progress Bar */}
                <div className={cn(
                  'w-full h-3 rounded-full overflow-hidden mt-3',
                  isDark ? 'bg-gray-700' : 'bg-gray-200'
                )}>
                  <div
                    className={cn(
                      'h-full transition-all duration-500',
                      index === 0 ? (isDark ? 'bg-blue-500' : 'bg-blue-600') :
                      index === 1 ? (isDark ? 'bg-purple-500' : 'bg-purple-600') :
                      (isDark ? 'bg-green-500' : 'bg-green-600')
                    )}
                    style={{ width: `${stage.percent}%` }}
                  />
                </div>
              </div>

              {/* Arrow between stages */}
              {!isLast && (
                <div className="flex justify-center my-2">
                  <ArrowDown className={cn(
                    'w-6 h-6',
                    isDark ? 'text-gray-600' : 'text-gray-400'
                  )} />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Conversion Stats */}
      <div className={cn(
        'mt-6 pt-6 border-t grid grid-cols-2 gap-4',
        isDark ? 'border-gray-700' : 'border-gray-200'
      )}>
        <div>
          <p className={cn(
            'text-sm mb-1',
            isDark ? 'text-gray-400' : 'text-gray-600'
          )}>
            Draft → Derivative
          </p>
          <p className={cn(
            'text-xl font-bold',
            isDark ? 'text-white' : 'text-gray-900'
          )}>
            {derivativesPercent.toFixed(1)}%
          </p>
        </div>
        <div>
          <p className={cn(
            'text-sm mb-1',
            isDark ? 'text-gray-400' : 'text-gray-600'
          )}>
            Derivative → Published
          </p>
          <p className={cn(
            'text-xl font-bold',
            isDark ? 'text-white' : 'text-gray-900'
          )}>
            {conversionRate.toFixed(1)}%
          </p>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsFunnel;


