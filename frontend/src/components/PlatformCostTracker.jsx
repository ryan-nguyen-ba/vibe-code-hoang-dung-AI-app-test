import React, { useState, useEffect } from 'react';
import { DollarSign, TrendingUp, AlertCircle, Loader2 } from 'lucide-react';
import { useDarkMode } from '../context/DarkModeContext';
import { cn } from '../lib/utils';

/**
 * PlatformCostTracker Component
 * 
 * Tracks and displays API/LLM costs for derivatives
 * 
 * @param {Object} props
 * @param {Array} props.derivatives - Array of derivative objects with cost info
 * @param {Object} props.pricing - Pricing configuration per platform/provider
 */
const PlatformCostTracker = ({
  derivatives = [],
  pricing = {
    // Default pricing per 1K tokens (in USD)
    openai: { input: 0.001, output: 0.003 },
    gemini: { input: 0.00025, output: 0.0005 },
    anthropic: { input: 0.003, output: 0.015 },
    deepseek: { input: 0.00014, output: 0.00028 },
  },
}) => {
  const { isDark } = useDarkMode();
  const [costs, setCosts] = useState({
    total: 0,
    byPlatform: {},
    byProvider: {},
    breakdown: [],
  });

  // Calculate costs
  useEffect(() => {
    if (!derivatives || derivatives.length === 0) {
      setCosts({ total: 0, byPlatform: {}, byProvider: {}, breakdown: [] });
      return;
    }

    let totalCost = 0;
    const byPlatform = {};
    const byProvider = {};
    const breakdown = [];

    derivatives.forEach((derivative) => {
      const platform = derivative.platform || 'unknown';
      const provider = derivative.provider || 'gemini';
      const inputTokens = derivative.inputTokens || 0;
      const outputTokens = derivative.outputTokens || 0;
      
      // Get pricing for provider
      const providerPricing = pricing[provider] || pricing.gemini;
      
      // Calculate cost
      const inputCost = (inputTokens / 1000) * providerPricing.input;
      const outputCost = (outputTokens / 1000) * providerPricing.output;
      const derivativeCost = inputCost + outputCost;

      totalCost += derivativeCost;

      // Aggregate by platform
      byPlatform[platform] = (byPlatform[platform] || 0) + derivativeCost;

      // Aggregate by provider
      byProvider[provider] = (byProvider[provider] || 0) + derivativeCost;

      // Add to breakdown
      breakdown.push({
        id: derivative.id || derivative._id,
        platform,
        provider,
        inputTokens,
        outputTokens,
        cost: derivativeCost,
        title: derivative.title || 'Untitled',
      });
    });

    setCosts({
      total: totalCost,
      byPlatform,
      byProvider,
      breakdown: breakdown.sort((a, b) => b.cost - a.cost),
    });
  }, [derivatives, pricing]);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 4,
      maximumFractionDigits: 4,
    }).format(amount);
  };

  const platforms = Object.keys(costs.byPlatform).sort((a, b) => 
    costs.byPlatform[b] - costs.byPlatform[a]
  );

  const providers = Object.keys(costs.byProvider).sort((a, b) => 
    costs.byProvider[b] - costs.byProvider[a]
  );

  return (
    <div className={cn(
      'rounded-lg border p-6',
      isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
    )}>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <DollarSign className={cn(
            'w-5 h-5',
            isDark ? 'text-gray-400' : 'text-gray-600'
          )} />
          <h3 className={cn(
            'text-lg font-semibold',
            isDark ? 'text-white' : 'text-gray-900'
          )}>
            Cost Tracker
          </h3>
        </div>
        <div className={cn(
          'px-3 py-1 rounded-full text-sm font-bold',
          costs.total > 1
            ? isDark ? 'bg-red-900/30 text-red-400' : 'bg-red-100 text-red-700'
            : costs.total > 0.5
            ? isDark ? 'bg-yellow-900/30 text-yellow-400' : 'bg-yellow-100 text-yellow-700'
            : isDark ? 'bg-green-900/30 text-green-400' : 'bg-green-100 text-green-700'
        )}>
          {formatCurrency(costs.total)}
        </div>
      </div>

      {/* Total Cost */}
      <div className={cn(
        'p-4 rounded-lg border-2 mb-6',
        isDark ? 'bg-gray-900/50 border-blue-500' : 'bg-blue-50 border-blue-300'
      )}>
        <div className="flex items-center justify-between">
          <div>
            <p className={cn(
              'text-sm mb-1',
              isDark ? 'text-gray-400' : 'text-gray-600'
            )}>
              Total Cost
            </p>
            <p className={cn(
              'text-3xl font-bold',
              isDark ? 'text-white' : 'text-gray-900'
            )}>
              {formatCurrency(costs.total)}
            </p>
          </div>
          <div className="text-right">
            <p className={cn(
              'text-sm mb-1',
              isDark ? 'text-gray-400' : 'text-gray-600'
            )}>
              {derivatives.length} derivatives
            </p>
            <p className={cn(
              'text-lg font-semibold',
              isDark ? 'text-gray-300' : 'text-gray-700'
            )}>
              Avg: {formatCurrency(costs.total / (derivatives.length || 1))}
            </p>
          </div>
        </div>
      </div>

      {/* By Platform */}
      {platforms.length > 0 && (
        <div className="mb-6">
          <h4 className={cn(
            'text-sm font-semibold mb-3',
            isDark ? 'text-gray-300' : 'text-gray-700'
          )}>
            Cost by Platform
          </h4>
          <div className="space-y-2">
            {platforms.map((platform) => {
              const cost = costs.byPlatform[platform];
              const percent = (cost / costs.total) * 100;
              
              return (
                <div key={platform}>
                  <div className="flex items-center justify-between mb-1">
                    <span className={cn(
                      'text-sm capitalize',
                      isDark ? 'text-gray-300' : 'text-gray-700'
                    )}>
                      {platform}
                    </span>
                    <span className={cn(
                      'text-sm font-semibold',
                      isDark ? 'text-white' : 'text-gray-900'
                    )}>
                      {formatCurrency(cost)} ({percent.toFixed(1)}%)
                    </span>
                  </div>
                  <div className={cn(
                    'w-full h-2 rounded-full overflow-hidden',
                    isDark ? 'bg-gray-700' : 'bg-gray-200'
                  )}>
                    <div
                      className={cn(
                        'h-full transition-all',
                        isDark ? 'bg-blue-500' : 'bg-blue-600'
                      )}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* By Provider */}
      {providers.length > 0 && (
        <div className="mb-6">
          <h4 className={cn(
            'text-sm font-semibold mb-3',
            isDark ? 'text-gray-300' : 'text-gray-700'
          )}>
            Cost by Provider
          </h4>
          <div className="grid grid-cols-2 gap-3">
            {providers.map((provider) => {
              const cost = costs.byProvider[provider];
              const percent = (cost / costs.total) * 100;
              
              return (
                <div
                  key={provider}
                  className={cn(
                    'p-3 rounded-lg border',
                    isDark ? 'bg-gray-900/50 border-gray-700' : 'bg-gray-50 border-gray-200'
                  )}
                >
                  <p className={cn(
                    'text-xs mb-1 capitalize',
                    isDark ? 'text-gray-400' : 'text-gray-600'
                  )}>
                    {provider}
                  </p>
                  <p className={cn(
                    'text-lg font-bold',
                    isDark ? 'text-white' : 'text-gray-900'
                  )}>
                    {formatCurrency(cost)}
                  </p>
                  <p className={cn(
                    'text-xs',
                    isDark ? 'text-gray-500' : 'text-gray-500'
                  )}>
                    {percent.toFixed(1)}% of total
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Top Cost Items */}
      {costs.breakdown.length > 0 && (
        <div>
          <h4 className={cn(
            'text-sm font-semibold mb-3',
            isDark ? 'text-gray-300' : 'text-gray-700'
          )}>
            Top Cost Items
          </h4>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {costs.breakdown.slice(0, 5).map((item) => (
              <div
                key={item.id}
                className={cn(
                  'flex items-center justify-between p-2 rounded border',
                  isDark ? 'bg-gray-900/50 border-gray-700' : 'bg-gray-50 border-gray-200'
                )}
              >
                <div className="flex-1 min-w-0">
                  <p className={cn(
                    'text-sm truncate',
                    isDark ? 'text-gray-300' : 'text-gray-700'
                  )}>
                    {item.title}
                  </p>
                  <p className={cn(
                    'text-xs',
                    isDark ? 'text-gray-500' : 'text-gray-500'
                  )}>
                    {item.platform} • {item.provider}
                  </p>
                </div>
                <div className="text-right ml-2">
                  <p className={cn(
                    'text-sm font-semibold',
                    isDark ? 'text-white' : 'text-gray-900'
                  )}>
                    {formatCurrency(item.cost)}
                  </p>
                  <p className={cn(
                    'text-xs',
                    isDark ? 'text-gray-500' : 'text-gray-500'
                  )}>
                    {item.inputTokens + item.outputTokens} tokens
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {derivatives.length === 0 && (
        <div className={cn(
          'text-center py-8',
          isDark ? 'text-gray-400' : 'text-gray-500'
        )}>
          <AlertCircle className="w-12 h-12 mx-auto mb-2 opacity-50" />
          <p className="text-sm">Chưa có dữ liệu chi phí</p>
        </div>
      )}
    </div>
  );
};

export default PlatformCostTracker;


