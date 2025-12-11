import React, { useState, useEffect } from 'react';
import { useDarkMode } from '../context/DarkModeContext';
import { cn } from '../lib/utils';
import PlatformDisplay from '../components/PlatformDisplay';
import CopyButton from '../components/CopyButton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { packAPI } from '../services/api';
import { toast } from 'sonner';
import { Loader2, RefreshCw, Package } from 'lucide-react';
import { Button } from '../components/ui/button';

const DerivativesShowcase = () => {
  const { isDark } = useDarkMode();
  const [activeTab, setActiveTab] = useState('twitter');
  const [packs, setPacks] = useState([]);
  const [selectedPackId, setSelectedPackId] = useState(null);
  const [derivatives, setDerivatives] = useState({});
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [loadingPacks, setLoadingPacks] = useState(true);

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
            formattedDerivatives[platform] = pack.derivatives[platform].content || pack.derivatives[platform];
          });
          setDerivatives(formattedDerivatives);
        } else {
          // If no derivatives, show draft_content as fallback
          setDerivatives({
            twitter: pack.draft_content?.substring(0, 280) || '',
            linkedin: pack.draft_content || '',
            newsletter: pack.draft_content || '',
            blog: pack.draft_content || '',
            seo: pack.draft_content || '',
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
      const platforms = ['twitter', 'linkedin', 'newsletter', 'blog', 'seo'];
      const response = await packAPI.generateDerivatives(selectedPackId, {
        platforms,
      });

      if (response.success && response.data) {
        const newDerivatives = {};
        Object.keys(response.data.derivatives).forEach((platform) => {
          newDerivatives[platform] = response.data.derivatives[platform].content;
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

  const selectedPack = packs.find((p) => p.pack_id === selectedPackId);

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
            Platform-Specific Derivatives
          </h1>
          <p className={cn('text-sm', isDark ? 'text-gray-400' : 'text-gray-600')}>
            Content automatically formatted for each platform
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
                  onClick={handleGenerateDerivatives}
                  disabled={!selectedPackId || generating}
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
                      Generate Derivatives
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
            {selectedPack && (
              <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <span className={cn(isDark ? 'text-gray-400' : 'text-gray-600')}>Status:</span>
                    <span className={cn('ml-2 font-medium', isDark ? 'text-white' : 'text-gray-900')}>
                      {selectedPack.status}
                    </span>
                  </div>
                  <div>
                    <span className={cn(isDark ? 'text-gray-400' : 'text-gray-600')}>Word Count:</span>
                    <span className={cn('ml-2 font-medium', isDark ? 'text-white' : 'text-gray-900')}>
                      {selectedPack.word_count || 0}
                    </span>
                  </div>
                  <div>
                    <span className={cn(isDark ? 'text-gray-400' : 'text-gray-600')}>Provider:</span>
                    <span className={cn('ml-2 font-medium', isDark ? 'text-white' : 'text-gray-900')}>
                      {selectedPack.provider || 'N/A'}
                    </span>
                  </div>
                  <div>
                    <span className={cn(isDark ? 'text-gray-400' : 'text-gray-600')}>Created:</span>
                    <span className={cn('ml-2 font-medium', isDark ? 'text-white' : 'text-gray-900')}>
                      {selectedPack.createdAt
                        ? new Date(selectedPack.createdAt).toLocaleDateString()
                        : 'N/A'}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Platform Tabs */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
          </div>
        ) : selectedPackId ? (
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList
              className={cn(
                'grid w-full grid-cols-5 mb-6',
                isDark ? 'bg-gray-800' : 'bg-white'
              )}
            >
              <TabsTrigger value="twitter">Twitter</TabsTrigger>
              <TabsTrigger value="linkedin">LinkedIn</TabsTrigger>
              <TabsTrigger value="newsletter">Newsletter</TabsTrigger>
              <TabsTrigger value="blog">Blog</TabsTrigger>
              <TabsTrigger value="seo">SEO Meta</TabsTrigger>
            </TabsList>

            {/* Twitter Content */}
            <TabsContent value="twitter" className="space-y-4">
              <div
                className={cn(
                  'p-6 rounded-xl border',
                  isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
                )}
              >
                <PlatformDisplay platform="twitter" content={derivatives.twitter || ''} />
                {derivatives.twitter && (
                  <div className="mt-6 flex justify-end">
                    <CopyButton content={derivatives.twitter} label="Copy Thread" />
                  </div>
                )}
              </div>
            </TabsContent>

            {/* LinkedIn Content */}
            <TabsContent value="linkedin" className="space-y-4">
              <div
                className={cn(
                  'p-6 rounded-xl border',
                  isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
                )}
              >
                <PlatformDisplay platform="linkedin" content={derivatives.linkedin || ''} />
                {derivatives.linkedin && (
                  <div className="mt-6 flex justify-end">
                    <CopyButton content={derivatives.linkedin} label="Copy Post" />
                  </div>
                )}
              </div>
            </TabsContent>

            {/* Newsletter Content */}
            <TabsContent value="newsletter" className="space-y-4">
              <div
                className={cn(
                  'p-6 rounded-xl border',
                  isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
                )}
              >
                <PlatformDisplay platform="newsletter" content={derivatives.newsletter || ''} />
                {derivatives.newsletter && (
                  <div className="mt-6 flex justify-end">
                    <CopyButton content={derivatives.newsletter} label="Copy Newsletter" />
                  </div>
                )}
              </div>
            </TabsContent>

            {/* Blog Content */}
            <TabsContent value="blog" className="space-y-4">
              <div
                className={cn(
                  'p-6 rounded-xl border',
                  isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
                )}
              >
                <PlatformDisplay platform="blog" content={derivatives.blog || ''} />
                {derivatives.blog && (
                  <div className="mt-6 flex justify-end">
                    <CopyButton content={derivatives.blog} label="Copy Summary" />
                  </div>
                )}
              </div>
            </TabsContent>

            {/* SEO Content */}
            <TabsContent value="seo" className="space-y-4">
              <div
                className={cn(
                  'p-6 rounded-xl border',
                  isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
                )}
              >
                <PlatformDisplay platform="seo" content={derivatives.seo || ''} />
                {derivatives.seo && (
                  <div className="mt-6 flex justify-end">
                    <CopyButton content={derivatives.seo} label="Copy Meta Tags" />
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>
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
      </div>
    </div>
  );
};

export default DerivativesShowcase;
