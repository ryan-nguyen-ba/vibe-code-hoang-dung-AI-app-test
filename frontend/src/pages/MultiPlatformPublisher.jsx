import React, { useState, useEffect } from 'react';
import { useDarkMode } from '../context/DarkModeContext';
import { cn } from '../lib/utils';
import DerivativeTabs from '../components/DerivativeTabs';
import ComparePreviews from '../components/ComparePreviews';
import ResponsivePreview from '../components/ResponsivePreview';
import ExportOptions from '../components/ExportOptions';
import AnalyticsDashboard from '../components/AnalyticsDashboard';
import TwitterPreview from '../components/TwitterPreview';
import LinkedInPreview from '../components/LinkedInPreview';
import FacebookPreview from '../components/FacebookPreview';
import InstagramPreview from '../components/InstagramPreview';
import TikTokPreview from '../components/TikTokPreview';
import { packAPI, aiAPI } from '../services/api';
import { toast } from 'sonner';
import { Loader2, RefreshCw, Package, Eye, BarChart3, Smartphone, Sparkles } from 'lucide-react';
import GenerateContentModal from '../components/GenerateContentModal';
import { Button } from '../components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';

const MultiPlatformPublisher = () => {
  const { isDark } = useDarkMode();
  const [activeTab, setActiveTab] = useState('twitter');
  const [packs, setPacks] = useState([]);
  const [selectedPackId, setSelectedPackId] = useState(null);
  const [derivatives, setDerivatives] = useState({});
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [loadingPacks, setLoadingPacks] = useState(true);
  const [viewMode, setViewMode] = useState('preview'); // 'preview', 'compare', 'responsive', 'analytics'
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [authorInfo, setAuthorInfo] = useState({
    name: 'Content Creator',
    handle: '@creator',
    title: 'Content Strategist',
    company: 'Company',
    avatar: null,
  });

  // Fetch packs on mount
  useEffect(() => {
    fetchPacks();
  }, []);

  // Fetch derivatives when pack is selected
  useEffect(() => {
    if (selectedPackId) {
      fetchPackDerivatives(selectedPackId);
    }
  }, [selectedPackId]);

  const fetchPacks = async () => {
    try {
      setLoadingPacks(true);
      const response = await packAPI.getAll();
      if (response.success && response.data) {
        const packsList = Array.isArray(response.data) ? response.data : [];
        setPacks(packsList);
        // Auto-select first pack if available
        if (packsList.length > 0 && !selectedPackId) {
          setSelectedPackId(packsList[0].pack_id);
        }
      }
    } catch (error) {
      console.error('Error fetching packs:', error);
      toast.error('Không thể tải danh sách packs');
    } finally {
      setLoadingPacks(false);
    }
  };

  const fetchPackDerivatives = async (packId) => {
    try {
      setLoading(true);
      const response = await packAPI.getById(packId);
      if (response.success && response.data) {
        const pack = response.data;
        // Extract derivatives from pack
        if (pack.derivatives) {
          const formattedDerivatives = {};
          Object.keys(pack.derivatives).forEach((platform) => {
            formattedDerivatives[platform] = {
              content: pack.derivatives[platform].content || pack.derivatives[platform],
              title: pack.brief_id?.title || `Content for ${platform}`,
              platform: platform,
              createdAt: pack.createdAt,
            };
          });
          setDerivatives(formattedDerivatives);
        } else {
          // If no derivatives, show draft_content as fallback
          setDerivatives({
            twitter: {
              content: pack.draft_content?.substring(0, 280) || '',
              title: pack.brief_id?.title || 'Twitter Content',
              platform: 'twitter',
            },
            linkedin: {
              content: pack.draft_content || '',
              title: pack.brief_id?.title || 'LinkedIn Content',
              platform: 'linkedin',
            },
            facebook: {
              content: pack.draft_content || '',
              title: pack.brief_id?.title || 'Facebook Content',
              platform: 'facebook',
            },
            instagram: {
              content: pack.draft_content?.substring(0, 2200) || '',
              title: pack.brief_id?.title || 'Instagram Content',
              platform: 'instagram',
            },
            tiktok: {
              content: pack.draft_content?.substring(0, 2200) || '',
              title: pack.brief_id?.title || 'TikTok Content',
              platform: 'tiktok',
            },
          });
        }
      }
    } catch (error) {
      console.error('Error fetching pack derivatives:', error);
      toast.error('Không thể tải derivatives');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateDerivatives = async () => {
    if (!selectedPackId) {
      toast.error('Vui lòng chọn một pack');
      return;
    }

    try {
      setGenerating(true);
      const platforms = ['twitter', 'linkedin', 'facebook', 'instagram', 'tiktok'];
      const response = await packAPI.generateDerivatives(selectedPackId, {
        platforms,
      });

      if (response.success && response.data) {
        const newDerivatives = {};
        Object.keys(response.data.derivatives).forEach((platform) => {
          newDerivatives[platform] = {
            content: response.data.derivatives[platform].content || response.data.derivatives[platform],
            title: `Generated content for ${platform}`,
            platform: platform,
            createdAt: new Date().toISOString(),
          };
        });
        setDerivatives(newDerivatives);
        toast.success(`Đã tạo ${Object.keys(newDerivatives).length} derivatives thành công!`);
        // Switch to first available platform
        const firstPlatform = Object.keys(newDerivatives)[0];
        if (firstPlatform) {
          setActiveTab(firstPlatform);
        }
      }
    } catch (error) {
      console.error('Error generating derivatives:', error);
      toast.error(error.message || 'Không thể tạo derivatives');
    } finally {
      setGenerating(false);
    }
  };

  const handleGenerateContent = async ({ platforms, style, sourceContent }) => {
    if (!sourceContent || !sourceContent.trim()) {
      toast.error('Vui lòng nhập nội dung nguồn');
      return;
    }

    if (platforms.length === 0) {
      toast.error('Vui lòng chọn ít nhất một nền tảng');
      return;
    }

    try {
      setGenerating(true);
      const newDerivatives = { ...derivatives };

      // Generate content for each platform
      for (const platform of platforms) {
        try {
          // Map style to tone
          const toneMap = {
            professional: 'professional',
            casual: 'casual',
            funny: 'funny',
            formal: 'formal',
            creative: 'casual',
            educational: 'professional',
          };
          const tone = toneMap[style] || 'professional';

          // Generate content for platform
          const response = await aiAPI.generateForPlatform(sourceContent, platform, tone, 'gemini');
          
          if (response.success && response.data) {
            newDerivatives[platform] = {
              content: response.data.content || response.data.tweet || response.data.text || '',
              title: `Generated ${platform} content`,
              platform: platform,
              createdAt: new Date().toISOString(),
            };
          }
        } catch (error) {
          console.error(`Error generating content for ${platform}:`, error);
          toast.error(`Không thể generate content cho ${platform}`);
        }
      }

      setDerivatives(newDerivatives);
      toast.success(`Đã generate content cho ${platforms.length} nền tảng thành công!`);
      
      // Switch to first generated platform
      if (platforms.length > 0) {
        setActiveTab(platforms[0]);
      }
    } catch (error) {
      console.error('Error generating content:', error);
      toast.error(error.message || 'Không thể generate content');
    } finally {
      setGenerating(false);
    }
  };

  // Get source content from selected pack
  const getSourceContent = () => {
    if (selectedPack) {
      return selectedPack.draft_content || selectedPack.brief_id?.content || '';
    }
    return '';
  };

  const selectedPack = packs.find((p) => p.pack_id === selectedPackId);

  // Prepare derivatives array for ExportOptions
  const derivativesArray = Object.keys(derivatives).map((platform) => ({
    ...derivatives[platform],
    platform,
  }));

  // Prepare analytics data
  const analyticsData = {
    drafts: selectedPack?.status === 'draft' ? 1 : 0,
    scheduled: selectedPack?.status === 'scheduled' ? 1 : 0,
    published: selectedPack?.status === 'published' ? 1 : 0,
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
  };

  const renderPreview = (platform) => {
    const content = derivatives[platform]?.content || '';
    const previewProps = {
      content,
      author: authorInfo.name,
      authorName: authorInfo.name,
      authorHandle: authorInfo.handle,
      username: authorInfo.handle?.replace('@', '') || 'creator',
      authorTitle: authorInfo.title,
      company: authorInfo.company,
      timestamp: 'now',
      avatar: authorInfo.avatar,
    };

    switch (platform) {
      case 'twitter':
        return <TwitterPreview {...previewProps} />;
      case 'linkedin':
        return <LinkedInPreview {...previewProps} />;
      case 'facebook':
        return <FacebookPreview {...previewProps} />;
      case 'instagram':
        return <InstagramPreview {...previewProps} author={authorInfo.handle?.replace('@', '') || 'creator'} />;
      case 'tiktok':
        return <TikTokPreview {...previewProps} author={authorInfo.handle?.replace('@', '') || 'creator'} />;
      default:
        return null;
    }
  };

  return (
    <div
      className={cn(
        'flex flex-col h-full overflow-hidden transition-colors',
        isDark ? 'bg-gray-900' : 'bg-gray-50'
      )}
    >
      <div className="flex-1 overflow-y-auto max-w-7xl mx-auto w-full px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1
            className={cn(
              'text-3xl font-bold mb-2',
              isDark ? 'text-white' : 'text-gray-900'
            )}
          >
            Multi-platform Publisher
          </h1>
          <p className={cn('text-sm', isDark ? 'text-gray-400' : 'text-gray-600')}>
            Create, preview, and publish content across multiple platforms
          </p>
        </div>

        {/* Pack Selection */}
        <div className="mb-6">
          <div
            className={cn(
              'p-4 rounded-lg border',
              isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
            )}
          >
            <div className="flex items-center gap-4 flex-wrap">
              <div className="flex-1 min-w-[200px]">
                <label
                  className={cn(
                    'block text-sm font-medium mb-2',
                    isDark ? 'text-gray-300' : 'text-gray-700'
                  )}
                >
                  Select Content Pack
                </label>
                {loadingPacks ? (
                  <div className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span className={cn('text-sm', isDark ? 'text-gray-400' : 'text-gray-600')}>
                      Loading packs...
                    </span>
                  </div>
                ) : (
                  <select
                    value={selectedPackId || ''}
                    onChange={(e) => setSelectedPackId(e.target.value)}
                    className={cn(
                      'w-full h-10 px-3 py-2 rounded-md border text-sm',
                      isDark
                        ? 'bg-gray-700 border-gray-600 text-gray-100 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20'
                        : 'bg-white border-gray-300 text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20'
                    )}
                  >
                    <option value="">Select a pack</option>
                    {packs.length === 0 ? (
                      <option value="" disabled>
                        No packs available
                      </option>
                    ) : (
                      packs.map((pack) => (
                        <option key={pack.pack_id} value={pack.pack_id}>
                          {pack.brief_id?.title || `Pack ${pack.pack_id.substring(0, 8)}`} ({pack.status})
                        </option>
                      ))
                    )}
                  </select>
                )}
              </div>
              <div className="flex items-end gap-2">
                <Button
                  onClick={() => setShowGenerateModal(true)}
                  disabled={generating}
                  className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                >
                  <Sparkles className="w-4 h-4" />
                  Generate with AI
                </Button>
                <Button
                  onClick={handleGenerateDerivatives}
                  disabled={!selectedPackId || generating}
                  variant="outline"
                  className="flex items-center gap-2"
                >
                  {generating ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <RefreshCw className="w-4 h-4" />
                      Generate from Pack
                    </>
                  )}
                </Button>
                <Button
                  onClick={fetchPacks}
                  variant="outline"
                  disabled={loadingPacks}
                  className="flex items-center gap-2"
                >
                  <Package className="w-4 h-4" />
                  Refresh
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* View Mode Toggle */}
        <div className="mb-6">
          <Tabs value={viewMode} onValueChange={setViewMode} className="w-full">
            <TabsList
              className={cn(
                'grid w-full grid-cols-4 mb-6',
                isDark ? 'bg-gray-800' : 'bg-white'
              )}
            >
              <TabsTrigger value="preview" className="flex items-center gap-2">
                <Eye className="w-4 h-4" />
                Preview
              </TabsTrigger>
              <TabsTrigger value="compare" className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4" />
                Compare
              </TabsTrigger>
              <TabsTrigger value="responsive" className="flex items-center gap-2">
                <Smartphone className="w-4 h-4" />
                Responsive
              </TabsTrigger>
              <TabsTrigger value="analytics" className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4" />
                Analytics
              </TabsTrigger>
            </TabsList>

            {/* Preview View */}
            <TabsContent value="preview" className="space-y-4">
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
                </div>
              ) : selectedPackId ? (
                <>
                  <DerivativeTabs
                    derivatives={derivatives}
                    activeTab={activeTab}
                    onTabChange={setActiveTab}
                    className="mb-6"
                  />
                  <div
                    className={cn(
                      'p-6 rounded-xl border',
                      isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
                    )}
                  >
                    {renderPreview(activeTab)}
                  </div>
                </>
              ) : (
                <div
                  className={cn(
                    'p-8 rounded-lg border text-center',
                    isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
                  )}
                >
                  <Package className={cn('w-12 h-12 mx-auto mb-4', isDark ? 'text-gray-600' : 'text-gray-400')} />
                  <p className={cn('text-sm', isDark ? 'text-gray-400' : 'text-gray-600')}>
                    {packs.length === 0
                      ? 'No content plans available. Create a Content Generation and generate a plan first.'
                      : 'Please select a content plan to view and generate derivatives.'}
                  </p>
                </div>
              )}
            </TabsContent>

            {/* Compare View */}
            <TabsContent value="compare" className="space-y-4">
              <ComparePreviews
                derivatives={Object.keys(derivatives).reduce((acc, platform) => {
                  acc[platform] = derivatives[platform]?.content || '';
                  return acc;
                }, {})}
                authorName={authorInfo.name}
                authorHandle={authorInfo.handle}
                authorTitle={authorInfo.title}
                avatar={authorInfo.avatar}
              />
            </TabsContent>

            {/* Responsive View */}
            <TabsContent value="responsive" className="space-y-4">
              {selectedPackId ? (
                <>
                  <DerivativeTabs
                    derivatives={derivatives}
                    activeTab={activeTab}
                    onTabChange={setActiveTab}
                    className="mb-6"
                  />
                  <ResponsivePreview
                    platform={activeTab}
                    content={derivatives[activeTab]?.content || ''}
                    authorInfo={authorInfo}
                  />
                </>
              ) : (
                <div
                  className={cn(
                    'p-8 rounded-lg border text-center',
                    isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
                  )}
                >
                  <Smartphone className={cn('w-12 h-12 mx-auto mb-4', isDark ? 'text-gray-600' : 'text-gray-400')} />
                  <p className={cn('text-sm', isDark ? 'text-gray-400' : 'text-gray-600')}>
                    Please select a content plan to view responsive previews.
                  </p>
                </div>
              )}
            </TabsContent>

            {/* Analytics View */}
            <TabsContent value="analytics" className="space-y-4">
              <AnalyticsDashboard data={analyticsData} />
            </TabsContent>
          </Tabs>
        </div>

        {/* Export Options */}
        {derivativesArray.length > 0 && (
          <div className="mt-6">
            <ExportOptions
              derivatives={derivativesArray}
              onExport={(data) => {
                toast.success(`Exported ${data.count} items as ${data.type.toUpperCase()}`);
              }}
            />
          </div>
        )}
      </div>

      {/* Generate Content Modal */}
      <GenerateContentModal
        open={showGenerateModal}
        onOpenChange={setShowGenerateModal}
        onGenerate={handleGenerateContent}
        sourceContent={getSourceContent()}
      />
    </div>
  );
};

export default MultiPlatformPublisher;
