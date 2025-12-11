import React, { useState } from 'react';
import { CheckCircle2, XCircle, Send, Loader2, CheckSquare, Square } from 'lucide-react';
import { useDarkMode } from '../context/DarkModeContext';
import { cn } from '../lib/utils';
import { Button } from './ui/button';
import { toast } from 'sonner';
import { publishEventAPI } from '../services/api';

/**
 * MultiPublishQueue Component
 * 
 * Allows selecting multiple derivatives to publish and logs events
 * 
 * @param {Object} props
 * @param {Array} props.derivatives - Array of derivative objects { platformId, content, ... }
 * @param {Function} props.onPublish - Callback when publishing (receives selected derivatives)
 * @param {Function} props.onPublishEvent - Callback to log publish events
 */
const MultiPublishQueue = ({
  derivatives = {},
  onPublish,
  onPublishEvent,
}) => {
  const { isDark } = useDarkMode();
  const [selectedPlatforms, setSelectedPlatforms] = useState([]);
  const [publishing, setPublishing] = useState(false);
  const [publishedPlatforms, setPublishedPlatforms] = useState([]);

  const platforms = [
    { id: 'twitter', name: 'Twitter', icon: '🐦' },
    { id: 'linkedin', name: 'LinkedIn', icon: '💼' },
    { id: 'facebook', name: 'Facebook', icon: '👥' },
    { id: 'instagram', name: 'Instagram', icon: '📷' },
    { id: 'tiktok', name: 'TikTok', icon: '🎵' },
  ];

  const togglePlatform = (platformId) => {
    setSelectedPlatforms(prev => {
      if (prev.includes(platformId)) {
        return prev.filter(id => id !== platformId);
      } else {
        return [...prev, platformId];
      }
    });
  };

  const handlePublish = async () => {
    if (selectedPlatforms.length === 0) {
      toast.error('Vui lòng chọn ít nhất một platform để publish');
      return;
    }

    setPublishing(true);
    setPublishedPlatforms([]);

    try {
      const publishPromises = selectedPlatforms.map(async (platformId) => {
        const derivative = {
          platformId,
          content: derivatives[platformId] || '',
          publishedAt: new Date().toISOString(),
        };

        // Log publish event
        try {
          await publishEventAPI.log({
            event_type: 'derivative.published',
            platform: platformId,
            content: derivative.content,
            status: 'success',
          });
        } catch (error) {
          console.error('Error logging publish event:', error);
          // Don't fail the publish if logging fails
        }

        // Also call callback if provided
        if (onPublishEvent) {
          await onPublishEvent({
            type: 'derivative.published',
            platform: platformId,
            content: derivative.content,
            timestamp: derivative.publishedAt,
          });
        }

        // Simulate publish delay
        await new Promise(resolve => setTimeout(resolve, 500));

        return platformId;
      });

      const published = await Promise.all(publishPromises);
      setPublishedPlatforms(published);

      // Call onPublish callback
      if (onPublish) {
        const selectedDerivatives = selectedPlatforms.map(platformId => ({
          platformId,
          content: derivatives[platformId] || '',
        }));
        await onPublish(selectedDerivatives);
      }

      toast.success(`Đã publish ${published.length} derivative(s) thành công!`);
      
      // Clear selection after a delay
      setTimeout(() => {
        setSelectedPlatforms([]);
        setPublishedPlatforms([]);
      }, 2000);
    } catch (error) {
      console.error('Error publishing:', error);
      toast.error('Có lỗi xảy ra khi publish');
    } finally {
      setPublishing(false);
    }
  };

  const selectAll = () => {
    const availablePlatforms = platforms
      .filter(p => derivatives[p.id] && derivatives[p.id].trim().length > 0)
      .map(p => p.id);
    setSelectedPlatforms(availablePlatforms);
  };

  const deselectAll = () => {
    setSelectedPlatforms([]);
  };

  const availablePlatforms = platforms.filter(p => 
    derivatives[p.id] && derivatives[p.id].trim().length > 0
  );

  return (
    <div className={cn(
      'rounded-lg border p-4',
      isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
    )}>
      <div className="flex items-center justify-between mb-4">
        <h3 className={cn(
          'text-lg font-semibold',
          isDark ? 'text-white' : 'text-gray-900'
        )}>
          Publish Queue
        </h3>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={selectAll}
            disabled={availablePlatforms.length === 0}
          >
            Chọn tất cả
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={deselectAll}
            disabled={selectedPlatforms.length === 0}
          >
            Bỏ chọn
          </Button>
        </div>
      </div>

      {availablePlatforms.length === 0 ? (
        <div className={cn(
          'text-center py-8',
          isDark ? 'text-gray-400' : 'text-gray-500'
        )}>
          <p className="text-sm">Chưa có derivative nào để publish</p>
        </div>
      ) : (
        <>
          <div className="space-y-2 mb-4">
            {platforms.map((platform) => {
              const hasContent = derivatives[platform.id] && derivatives[platform.id].trim().length > 0;
              const isSelected = selectedPlatforms.includes(platform.id);
              const isPublished = publishedPlatforms.includes(platform.id);

              if (!hasContent) return null;

              return (
                <div
                  key={platform.id}
                  onClick={() => !isPublished && togglePlatform(platform.id)}
                  className={cn(
                    'flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all',
                    isPublished
                      ? isDark
                        ? 'bg-green-900/20 border-green-800 cursor-default'
                        : 'bg-green-50 border-green-200 cursor-default'
                      : isSelected
                      ? isDark
                        ? 'bg-blue-900/20 border-blue-800'
                        : 'bg-blue-50 border-blue-200'
                      : isDark
                        ? 'bg-gray-700 border-gray-600 hover:border-gray-500'
                        : 'bg-gray-50 border-gray-200 hover:border-gray-300'
                  )}
                >
                  {isPublished ? (
                    <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />
                  ) : isSelected ? (
                    <CheckSquare className="w-5 h-5 text-blue-500 flex-shrink-0" />
                  ) : (
                    <Square className={cn(
                      'w-5 h-5 flex-shrink-0',
                      isDark ? 'text-gray-400' : 'text-gray-500'
                    )} />
                  )}
                  
                  <span className="text-xl">{platform.icon}</span>
                  
                  <div className="flex-1 min-w-0">
                    <div className={cn(
                      'font-medium text-sm',
                      isDark ? 'text-white' : 'text-gray-900'
                    )}>
                      {platform.name}
                    </div>
                    <div className={cn(
                      'text-xs truncate',
                      isDark ? 'text-gray-400' : 'text-gray-500'
                    )}>
                      {derivatives[platform.id]?.substring(0, 50)}...
                    </div>
                  </div>

                  {isPublished && (
                    <span className={cn(
                      'text-xs px-2 py-1 rounded',
                      isDark ? 'bg-green-900/30 text-green-300' : 'bg-green-100 text-green-700'
                    )}>
                      Đã publish
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
            <div className={cn(
              'text-sm',
              isDark ? 'text-gray-400' : 'text-gray-600'
            )}>
              Đã chọn: {selectedPlatforms.length} / {availablePlatforms.length}
            </div>
            <Button
              onClick={handlePublish}
              disabled={publishing || selectedPlatforms.length === 0}
              className="flex items-center gap-2"
            >
              {publishing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Đang publish...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  Publish ({selectedPlatforms.length})
                </>
              )}
            </Button>
          </div>
        </>
      )}
    </div>
  );
};

export default MultiPublishQueue;

