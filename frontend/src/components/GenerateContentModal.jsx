import React, { useState } from 'react';
import { X, Sparkles, Loader2, CheckCircle2, FileText, Zap, Palette, TrendingUp } from 'lucide-react';
import { useDarkMode } from '../context/DarkModeContext';
import { cn } from '../lib/utils';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { toast } from 'sonner';

/**
 * GenerateContentModal Component
 * 
 * Modal để generate content cho các nền tảng với style tùy chọn
 * 
 * @param {Object} props
 * @param {boolean} props.open - Modal open state
 * @param {Function} props.onOpenChange - Callback khi modal state thay đổi
 * @param {Function} props.onGenerate - Callback khi generate thành công (platforms, style, sourceContent)
 * @param {string} props.sourceContent - Source content để generate từ (optional)
 */
const GenerateContentModal = ({
  open,
  onOpenChange,
  onGenerate,
  sourceContent = '',
}) => {
  const { isDark } = useDarkMode();
  const [selectedPlatforms, setSelectedPlatforms] = useState(['twitter', 'linkedin']);
  const [selectedStyle, setSelectedStyle] = useState('professional');
  const [customSourceContent, setCustomSourceContent] = useState(sourceContent);
  const [generating, setGenerating] = useState(false);
  const [generatedPlatforms, setGeneratedPlatforms] = useState([]);

  const platforms = [
    { 
      id: 'twitter', 
      name: 'Twitter/X', 
      icon: '𝕏', 
      gradient: 'from-black to-gray-800',
      bgGradient: 'from-blue-50 to-purple-50 dark:from-blue-950/20 dark:to-purple-950/20',
      borderColor: 'border-blue-500',
      selectedBorder: 'border-blue-500',
    },
    { 
      id: 'linkedin', 
      name: 'LinkedIn', 
      icon: 'in', 
      gradient: 'from-blue-600 to-blue-700',
      bgGradient: 'from-blue-50 to-cyan-50 dark:from-blue-950/20 dark:to-cyan-950/20',
      borderColor: 'border-blue-600',
      selectedBorder: 'border-blue-600',
    },
    { 
      id: 'facebook', 
      name: 'Facebook', 
      icon: 'f', 
      gradient: 'from-blue-500 to-blue-600',
      bgGradient: 'from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20',
      borderColor: 'border-blue-500',
      selectedBorder: 'border-blue-500',
    },
    { 
      id: 'instagram', 
      name: 'Instagram', 
      icon: '📷', 
      gradient: 'from-pink-500 via-purple-500 to-orange-500',
      bgGradient: 'from-pink-50 to-purple-50 dark:from-pink-950/20 dark:to-purple-950/20',
      borderColor: 'border-pink-500',
      selectedBorder: 'border-pink-500',
    },
    { 
      id: 'tiktok', 
      name: 'TikTok', 
      icon: '♪', 
      gradient: 'from-black to-gray-900',
      bgGradient: 'from-gray-50 to-slate-50 dark:from-gray-950/20 dark:to-slate-950/20',
      borderColor: 'border-gray-700',
      selectedBorder: 'border-gray-700',
    },
  ];

  const styles = [
    { 
      id: 'professional', 
      name: 'Professional', 
      description: 'Formal, business-oriented tone',
      icon: TrendingUp,
      color: 'text-blue-600 dark:text-blue-400',
      bgColor: 'bg-blue-50 dark:bg-blue-950/20',
      borderColor: 'border-blue-500',
    },
    { 
      id: 'casual', 
      name: 'Casual', 
      description: 'Friendly, conversational tone',
      icon: Zap,
      color: 'text-green-600 dark:text-green-400',
      bgColor: 'bg-green-50 dark:bg-green-950/20',
      borderColor: 'border-green-500',
    },
    { 
      id: 'funny', 
      name: 'Funny', 
      description: 'Humorous, entertaining tone',
      icon: Sparkles,
      color: 'text-yellow-600 dark:text-yellow-400',
      bgColor: 'bg-yellow-50 dark:bg-yellow-950/20',
      borderColor: 'border-yellow-500',
    },
    { 
      id: 'formal', 
      name: 'Formal', 
      description: 'Very formal, academic tone',
      icon: FileText,
      color: 'text-gray-600 dark:text-gray-400',
      bgColor: 'bg-gray-50 dark:bg-gray-950/20',
      borderColor: 'border-gray-500',
    },
    { 
      id: 'creative', 
      name: 'Creative', 
      description: 'Engaging, storytelling tone',
      icon: Palette,
      color: 'text-purple-600 dark:text-purple-400',
      bgColor: 'bg-purple-50 dark:bg-purple-950/20',
      borderColor: 'border-purple-500',
    },
    { 
      id: 'educational', 
      name: 'Educational', 
      description: 'Informative, teaching tone',
      icon: TrendingUp,
      color: 'text-indigo-600 dark:text-indigo-400',
      bgColor: 'bg-indigo-50 dark:bg-indigo-950/20',
      borderColor: 'border-indigo-500',
    },
  ];

  const togglePlatform = (platformId) => {
    setSelectedPlatforms((prev) =>
      prev.includes(platformId)
        ? prev.filter((id) => id !== platformId)
        : [...prev, platformId]
    );
  };

  const handleGenerate = async () => {
    if (selectedPlatforms.length === 0) {
      toast.error('Vui lòng chọn ít nhất một nền tảng');
      return;
    }

    const contentToUse = customSourceContent.trim() || sourceContent.trim();
    if (!contentToUse) {
      toast.error('Vui lòng nhập nội dung nguồn hoặc chọn pack có content');
      return;
    }

    setGenerating(true);
    setGeneratedPlatforms([]);

    try {
      // Call onGenerate callback với thông tin
      if (onGenerate) {
        await onGenerate({
          platforms: selectedPlatforms,
          style: selectedStyle,
          sourceContent: contentToUse,
        });
      }

      // Simulate generation progress
      for (let i = 0; i < selectedPlatforms.length; i++) {
        await new Promise((resolve) => setTimeout(resolve, 500));
        setGeneratedPlatforms((prev) => [...prev, selectedPlatforms[i]]);
      }

      // Close modal after a moment
      setTimeout(() => {
        onOpenChange(false);
        setGeneratedPlatforms([]);
      }, 1000);
    } catch (error) {
      console.error('Error generating content:', error);
    } finally {
      setGenerating(false);
    }
  };

  const handleClose = () => {
    if (!generating) {
      onOpenChange(false);
      setGeneratedPlatforms([]);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent
        className={cn(
          isDark 
            ? 'bg-gradient-to-br from-gray-800 via-gray-800 to-gray-900 border-gray-700 shadow-2xl' 
            : 'bg-gradient-to-br from-white via-gray-50 to-white border-gray-200 shadow-2xl',
          'max-w-4xl max-h-[92vh] overflow-y-auto p-0'
        )}
      >
        {/* Header with Gradient */}
        <div className={cn(
          'relative px-6 pt-6 pb-4 border-b',
          isDark 
            ? 'bg-gradient-to-r from-blue-900/30 via-purple-900/30 to-pink-900/30 border-gray-700' 
            : 'bg-gradient-to-r from-blue-50 via-purple-50 to-pink-50 border-gray-200'
        )}>
          <DialogHeader className="relative z-10">
            <div className="flex items-center gap-3 mb-2">
              <div className={cn(
                'p-2 rounded-xl',
                isDark 
                  ? 'bg-gradient-to-br from-blue-600 to-purple-600' 
                  : 'bg-gradient-to-br from-blue-500 to-purple-500'
              )}>
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <DialogTitle className={cn(
                'text-2xl font-bold bg-gradient-to-r bg-clip-text text-transparent',
                isDark 
                  ? 'from-blue-400 via-purple-400 to-pink-400' 
                  : 'from-blue-600 via-purple-600 to-pink-600'
              )}>
                Generate Multi-Platform Content
              </DialogTitle>
            </div>
            <DialogDescription className={cn(
              'text-sm mt-1',
              isDark ? 'text-gray-300' : 'text-gray-600'
            )}>
              Chọn nền tảng và style để AI tạo content phù hợp cho từng platform
            </DialogDescription>
          </DialogHeader>
        </div>

        <div className="px-6 py-6 space-y-8">
          {/* Source Content Section */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <FileText className={cn('w-5 h-5', isDark ? 'text-blue-400' : 'text-blue-600')} />
              <label className={cn(
                'text-sm font-semibold',
                isDark ? 'text-gray-200' : 'text-gray-800'
              )}>
                Source Content
              </label>
            </div>
            <div className="relative">
              <textarea
                value={customSourceContent || sourceContent}
                onChange={(e) => setCustomSourceContent(e.target.value)}
                placeholder="Nhập nội dung nguồn hoặc chọn pack có content để AI adapt cho từng nền tảng..."
                className={cn(
                  'w-full min-h-[140px] px-4 py-3 rounded-xl border-2 text-sm resize-none transition-all',
                  'focus:outline-none focus:ring-2 focus:ring-offset-2',
                  isDark
                    ? 'bg-gray-800/50 border-gray-600 text-gray-100 placeholder-gray-500 focus:border-blue-500 focus:ring-blue-500/30'
                    : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:ring-blue-500/20'
                )}
              />
              <div className={cn(
                'absolute bottom-3 right-3 text-xs px-2 py-1 rounded-md',
                isDark ? 'bg-gray-700/80 text-gray-400' : 'bg-gray-100 text-gray-500'
              )}>
                {(customSourceContent || sourceContent).length} characters
              </div>
            </div>
            <p className={cn(
              'text-xs flex items-center gap-1',
              isDark ? 'text-gray-500' : 'text-gray-500'
            )}>
              <Sparkles className="w-3 h-3" />
              AI sẽ tự động adapt nội dung này cho từng nền tảng với format và style phù hợp
            </p>
          </div>

          {/* Platform Selection Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className={cn(
                  'p-1.5 rounded-lg',
                  isDark ? 'bg-blue-900/30' : 'bg-blue-100'
                )}>
                  <Zap className={cn('w-4 h-4', isDark ? 'text-blue-400' : 'text-blue-600')} />
                </div>
                <label className={cn(
                  'text-sm font-semibold',
                  isDark ? 'text-gray-200' : 'text-gray-800'
                )}>
                  Chọn Nền Tảng
                </label>
              </div>
              <span className={cn(
                'text-xs font-medium px-3 py-1 rounded-full',
                isDark 
                  ? 'bg-blue-900/30 text-blue-300 border border-blue-700' 
                  : 'bg-blue-100 text-blue-700 border border-blue-200'
              )}>
                {selectedPlatforms.length} đã chọn
              </span>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              {platforms.map((platform) => {
                const isSelected = selectedPlatforms.includes(platform.id);
                const isGenerated = generatedPlatforms.includes(platform.id);
                return (
                  <button
                    key={platform.id}
                    onClick={() => !generating && togglePlatform(platform.id)}
                    disabled={generating}
                    className={cn(
                      'relative group p-4 rounded-xl border-2 transition-all duration-200',
                      'hover:scale-105 hover:shadow-lg',
                      isSelected
                        ? cn(
                            'shadow-lg ring-2 ring-offset-2',
                            platform.bgGradient,
                            platform.selectedBorder,
                            isDark ? 'ring-blue-500/50' : 'ring-blue-500/30'
                          )
                        : isDark
                          ? 'bg-gray-700/50 border-gray-600 hover:border-gray-500 hover:bg-gray-700'
                          : 'bg-white border-gray-300 hover:border-gray-400 hover:bg-gray-50',
                      generating && !isSelected && 'opacity-40 cursor-not-allowed'
                    )}
                  >
                    {isGenerated && (
                      <div className="absolute -top-2 -right-2 z-10">
                        <div className="relative">
                          <div className={cn(
                            'absolute inset-0 rounded-full animate-ping',
                            'bg-green-500 opacity-75'
                          )} />
                          <CheckCircle2 className="relative w-6 h-6 text-green-500 bg-white dark:bg-gray-800 rounded-full" />
                        </div>
                      </div>
                    )}
                    {isSelected && (
                      <div className={cn(
                        'absolute top-1 right-1 w-5 h-5 rounded-full flex items-center justify-center',
                        isDark ? 'bg-blue-500' : 'bg-blue-500'
                      )}>
                        <CheckCircle2 className="w-3 h-3 text-white" />
                      </div>
                    )}
                    <div className="text-center space-y-2">
                      <div className={cn(
                        'text-3xl font-bold mb-1 transition-transform group-hover:scale-110',
                        `bg-gradient-to-br ${platform.gradient} bg-clip-text text-transparent`
                      )}>
                        {platform.icon}
                      </div>
                      <div className={cn(
                        'text-xs font-semibold',
                        isDark ? 'text-gray-200' : 'text-gray-800'
                      )}>
                        {platform.name}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Style Selection Section */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className={cn(
                'p-1.5 rounded-lg',
                isDark ? 'bg-purple-900/30' : 'bg-purple-100'
              )}>
                <Palette className={cn('w-4 h-4', isDark ? 'text-purple-400' : 'text-purple-600')} />
              </div>
              <label className={cn(
                'text-sm font-semibold',
                isDark ? 'text-gray-200' : 'text-gray-800'
              )}>
                Chọn Style Viết
              </label>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {styles.map((style) => {
                const Icon = style.icon;
                const isSelected = selectedStyle === style.id;
                return (
                  <button
                    key={style.id}
                    onClick={() => !generating && setSelectedStyle(style.id)}
                    disabled={generating}
                    className={cn(
                      'relative group p-4 rounded-xl border-2 text-left transition-all duration-200',
                      'hover:scale-[1.02] hover:shadow-md',
                      isSelected
                        ? cn(
                            'shadow-lg ring-2 ring-offset-2',
                            style.bgColor,
                            style.borderColor,
                            isDark ? 'ring-purple-500/50' : 'ring-purple-500/30'
                          )
                        : isDark
                          ? 'bg-gray-700/50 border-gray-600 hover:border-gray-500 hover:bg-gray-700'
                          : 'bg-white border-gray-300 hover:border-gray-400 hover:bg-gray-50',
                      generating && 'opacity-50 cursor-not-allowed'
                    )}
                  >
                    {isSelected && (
                      <div className={cn(
                        'absolute top-2 right-2 w-5 h-5 rounded-full flex items-center justify-center',
                        style.bgColor
                      )}>
                        <CheckCircle2 className={cn('w-3 h-3', style.color)} />
                      </div>
                    )}
                    <div className="flex items-start gap-3">
                      <div className={cn(
                        'p-2 rounded-lg',
                        style.bgColor
                      )}>
                        <Icon className={cn('w-4 h-4', style.color)} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className={cn(
                          'font-semibold text-sm mb-1',
                          isDark ? 'text-white' : 'text-gray-900'
                        )}>
                          {style.name}
                        </div>
                        <div className={cn(
                          'text-xs leading-relaxed',
                          isDark ? 'text-gray-400' : 'text-gray-600'
                        )}>
                          {style.description}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Generation Progress */}
          {generating && (
            <div className={cn(
              'p-5 rounded-xl border-2',
              isDark 
                ? 'bg-gradient-to-br from-gray-800/80 to-gray-900/80 border-gray-700' 
                : 'bg-gradient-to-br from-blue-50 to-purple-50 border-blue-200'
            )}>
              <div className="flex items-center gap-2 mb-4">
                <Loader2 className={cn(
                  'w-5 h-5 animate-spin',
                  isDark ? 'text-blue-400' : 'text-blue-600'
                )} />
                <span className={cn(
                  'text-sm font-semibold',
                  isDark ? 'text-gray-200' : 'text-gray-800'
                )}>
                  Đang generate content...
                </span>
              </div>
              <div className="space-y-3">
                {selectedPlatforms.map((platformId, index) => {
                  const platform = platforms.find((p) => p.id === platformId);
                  const isGenerated = generatedPlatforms.includes(platformId);
                  const progress = ((generatedPlatforms.length / selectedPlatforms.length) * 100).toFixed(0);
                  
                  return (
                    <div 
                      key={platformId} 
                      className={cn(
                        'flex items-center gap-3 p-3 rounded-lg transition-all',
                        isDark ? 'bg-gray-700/50' : 'bg-white/80'
                      )}
                    >
                      <div className="relative">
                        {isGenerated ? (
                          <CheckCircle2 className="w-6 h-6 text-green-500" />
                        ) : (
                          <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
                        )}
                      </div>
                      <div className="flex-1">
                        <div className={cn(
                          'text-sm font-medium mb-1',
                          isDark ? 'text-gray-200' : 'text-gray-800'
                        )}>
                          {platform?.name}
                        </div>
                        <div className={cn(
                          'h-1.5 rounded-full overflow-hidden',
                          isDark ? 'bg-gray-600' : 'bg-gray-200'
                        )}>
                          <div
                            className={cn(
                              'h-full rounded-full transition-all duration-500',
                              isGenerated 
                                ? 'bg-gradient-to-r from-green-500 to-green-600' 
                                : 'bg-gradient-to-r from-blue-500 to-purple-500'
                            )}
                            style={{ width: isGenerated ? '100%' : '60%' }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className={cn(
                'mt-4 text-center text-xs font-medium',
                isDark ? 'text-gray-400' : 'text-gray-600'
              )}>
                Progress: {generatedPlatforms.length}/{selectedPlatforms.length} platforms
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className={cn(
            'flex items-center justify-end gap-3 pt-6 border-t',
            isDark ? 'border-gray-700' : 'border-gray-200'
          )}>
            <Button
              onClick={handleClose}
              variant="outline"
              disabled={generating}
              className={cn(
                'px-6',
                isDark
                  ? 'border-gray-600 hover:bg-gray-700 text-white'
                  : 'border-gray-300 hover:bg-gray-50 text-gray-900'
              )}
            >
              Cancel
            </Button>
            <Button
              onClick={handleGenerate}
              disabled={generating || selectedPlatforms.length === 0 || (!customSourceContent.trim() && !sourceContent.trim())}
              className={cn(
                'px-6 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 hover:from-blue-700 hover:via-purple-700 hover:to-pink-700 text-white shadow-lg hover:shadow-xl transition-all duration-200',
                'disabled:opacity-50 disabled:cursor-not-allowed'
              )}
            >
              {generating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" />
                  Generate Content
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default GenerateContentModal;
