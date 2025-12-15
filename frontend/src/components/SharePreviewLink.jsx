import React, { useState, useEffect } from 'react';
import { Share2, Copy, Check, ExternalLink, Loader2 } from 'lucide-react';
import { useDarkMode } from '../context/DarkModeContext';
import { cn } from '../lib/utils';
import { Button } from './ui/button';
import { toast } from 'sonner';

/**
 * SharePreviewLink Component
 * 
 * Creates shareable preview links for team review
 * 
 * @param {Object} props
 * @param {string} props.contentId - ID of the content to share
 * @param {string} props.contentType - Type of content (brief, pack, derivative)
 * @param {Object} props.metadata - Additional metadata to include in link
 * @param {Function} props.onLinkGenerated - Callback when link is generated
 */
const SharePreviewLink = ({
  contentId,
  contentType = 'derivative',
  metadata = {},
  onLinkGenerated,
}) => {
  const { isDark } = useDarkMode();
  const [shareLink, setShareLink] = useState('');
  const [generating, setGenerating] = useState(false);
  const [copied, setCopied] = useState(false);

  // Generate share link
  const generateShareLink = async () => {
    if (!contentId) {
      toast.error('Không có content ID để tạo link');
      return;
    }

    setGenerating(true);
    try {
      // Create a share token (in production, this would be saved to backend)
      const shareToken = btoa(JSON.stringify({
        id: contentId,
        type: contentType,
        metadata: metadata,
        timestamp: Date.now(),
      })).replace(/[+/=]/g, (m) => ({ '+': '-', '/': '_', '=': '' }[m]));

      // Generate preview URL
      const baseUrl = window.location.origin;
      const previewUrl = `${baseUrl}/preview/${shareToken}`;
      
      setShareLink(previewUrl);

      // Optionally save to backend
      // await shareAPI.create({ contentId, contentType, token: shareToken });

      toast.success('Đã tạo link share thành công!');
      
      if (onLinkGenerated) {
        onLinkGenerated(previewUrl);
      }
    } catch (error) {
      console.error('Error generating share link:', error);
      toast.error('Có lỗi xảy ra khi tạo link share');
    } finally {
      setGenerating(false);
    }
  };

  // Copy link to clipboard
  const copyToClipboard = async () => {
    if (!shareLink) {
      toast.error('Chưa có link để copy');
      return;
    }

    try {
      await navigator.clipboard.writeText(shareLink);
      setCopied(true);
      toast.success('Đã copy link vào clipboard!');
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Error copying to clipboard:', error);
      toast.error('Không thể copy link');
    }
  };

  // Open preview in new tab
  const openPreview = () => {
    if (shareLink) {
      window.open(shareLink, '_blank');
    }
  };

  return (
    <div className={cn(
      'rounded-lg border p-4',
      isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
    )}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Share2 className={cn(
            'w-5 h-5',
            isDark ? 'text-gray-400' : 'text-gray-600'
          )} />
          <h3 className={cn(
            'text-lg font-semibold',
            isDark ? 'text-white' : 'text-gray-900'
          )}>
            Share Preview Link
          </h3>
        </div>
      </div>

      {!shareLink ? (
        <Button
          onClick={generateShareLink}
          disabled={generating || !contentId}
          className={cn(
            'w-full flex items-center justify-center gap-2',
            isDark
              ? 'bg-blue-600 hover:bg-blue-700 text-white'
              : 'bg-blue-600 hover:bg-blue-700 text-white'
          )}
        >
          {generating ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Đang tạo link...
            </>
          ) : (
            <>
              <Share2 className="w-4 h-4" />
              Tạo Share Link
            </>
          )}
        </Button>
      ) : (
        <div className="space-y-3">
          {/* Link Display */}
          <div className={cn(
            'p-3 rounded-lg border',
            isDark ? 'bg-gray-900 border-gray-600' : 'bg-gray-50 border-gray-300'
          )}>
            <div className={cn(
              'text-sm break-all',
              isDark ? 'text-gray-300' : 'text-gray-700'
            )}>
              {shareLink}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2">
            <Button
              onClick={copyToClipboard}
              variant="outline"
              className={cn(
                'flex-1 flex items-center justify-center gap-2',
                isDark
                  ? 'border-gray-600 hover:bg-gray-700 text-white'
                  : 'border-gray-300 hover:bg-gray-50 text-gray-900'
              )}
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4" />
                  Đã copy
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  Copy
                </>
              )}
            </Button>
            <Button
              onClick={openPreview}
              variant="outline"
              className={cn(
                'flex items-center justify-center gap-2',
                isDark
                  ? 'border-gray-600 hover:bg-gray-700 text-white'
                  : 'border-gray-300 hover:bg-gray-50 text-gray-900'
              )}
            >
              <ExternalLink className="w-4 h-4" />
            </Button>
            <Button
              onClick={() => setShareLink('')}
              variant="outline"
              className={cn(
                'flex items-center justify-center',
                isDark
                  ? 'border-gray-600 hover:bg-gray-700 text-white'
                  : 'border-gray-300 hover:bg-gray-50 text-gray-900'
              )}
            >
              Reset
            </Button>
          </div>
        </div>
      )}

      <div className={cn(
        'mt-4 pt-4 border-t text-xs',
        isDark ? 'border-gray-700 text-gray-400' : 'border-gray-200 text-gray-500'
      )}>
        <p>Link này cho phép team review content mà không cần đăng nhập</p>
      </div>
    </div>
  );
};

export default SharePreviewLink;


