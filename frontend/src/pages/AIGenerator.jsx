import React, { useState, useEffect } from 'react';
import { FiRefreshCw, FiSave, FiCopy, FiCalendar, FiCheck } from 'react-icons/fi';
import { Loader2 } from 'lucide-react';
import { ideaAPI, scheduleAPI } from '../services/api';
import ScheduleModal from '../components/ScheduleModal';
import { useDarkMode } from '../context/DarkModeContext';
import ErrorMessage from '../components/ErrorMessage';
import SuccessMessage from '../components/SuccessMessage';

const AIGenerator = () => {
  const { isDark } = useDarkMode();
  const [ideas, setIdeas] = useState([]);
  const [selectedIdeaId, setSelectedIdeaId] = useState('');
  const [selectedTone, setSelectedTone] = useState('casual');
  const [selectedPlatform, setSelectedPlatform] = useState('twitter');
  const [generatedContent, setGeneratedContent] = useState('');
  const [generatedTweet, setGeneratedTweet] = useState(''); // Keep for backward compatibility
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [copied, setCopied] = useState(false);
  const [showScheduleModal, setShowScheduleModal] = useState(false);

  const tones = [
    { value: 'formal', label: 'Chuyên nghiệp', description: 'Trang trọng, lịch sự' },
    { value: 'casual', label: 'Thân mật', description: 'Gần gũi, dễ hiểu' },
    { value: 'funny', label: 'Hài hước', description: 'Vui vẻ, thu hút' },
    { value: 'professional', label: 'Nghiêm túc', description: 'Chuyên sâu, uy tín' },
  ];

  const platforms = [
    { value: 'twitter', label: 'X/Twitter', icon: '🐦', maxChars: 280, description: '280 ký tự' },
    { value: 'facebook', label: 'Facebook', icon: '📘', maxChars: 5000, description: 'Tối đa 5000 ký tự' },
    { value: 'linkedin', label: 'LinkedIn', icon: '💼', maxChars: 3000, description: 'Tối đa 3000 ký tự' },
    { value: 'seo', label: 'SEO', icon: '🔍', maxChars: null, description: 'Meta tags + Outline' },
  ];

  // Fetch ideas on mount
  useEffect(() => {
    fetchIdeas();
  }, []);

  const fetchIdeas = async () => {
    try {
      const response = await ideaAPI.getAll({ limit: 100 });
      setIdeas(response.data || []);
    } catch (err) {
      console.error('Error fetching ideas:', err);
    }
  };

  const handleGenerate = async () => {
    if (!selectedIdeaId) {
      setError('Vui lòng chọn một ý tưởng');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');
    setGeneratedContent('');
    setGeneratedTweet('');

    try {
      const response = await fetch(
        `http://localhost:5001/api/ideas/${selectedIdeaId}/generate-tweet`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ 
            tone: selectedTone,
            platform: selectedPlatform,
            provider: 'gemini'  // Use Gemini
          }),
        }
      );

      const data = await response.json();

      if (data.success) {
        // Handle different platform formats
        if (selectedPlatform === 'seo') {
          // SEO returns object with metaTitle, metaDescription, outline
          setGeneratedContent(data.data.content);
        } else {
          // Other platforms return string content
          const content = data.data.content || data.data.tweet || '';
          setGeneratedContent(content);
          setGeneratedTweet(content); // Keep for backward compatibility
        }
        setSuccess(`✨ ${platforms.find(p => p.value === selectedPlatform)?.label} content đã được tạo thành công!`);
      } else {
        setError(data.error || 'Không thể tạo content');
      }
    } catch (err) {
      console.error('Generate error:', err);
      setError('Có lỗi xảy ra khi tạo content. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    const contentToSave = selectedPlatform === 'seo' 
      ? JSON.stringify(generatedContent) 
      : (generatedContent || generatedTweet);
    
    if (!contentToSave) {
      setError('Chưa có content để lưu');
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:5001/api/ideas/${selectedIdeaId}/save-tweet`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ 
            content: contentToSave,
            tweet: contentToSave, // Backward compatible
            tone: selectedTone,
            platform: selectedPlatform
          }),
        }
      );

      const data = await response.json();

      if (data.success) {
        setSuccess(`💾 ${platforms.find(p => p.value === selectedPlatform)?.label} content đã được lưu vào ý tưởng!`);
      } else {
        setError(data.error || 'Không thể lưu content');
      }
    } catch (err) {
      console.error('Save error:', err);
      setError('Có lỗi xảy ra khi lưu content');
    }
  };

  const handleCopy = () => {
    let textToCopy = '';
    if (selectedPlatform === 'seo') {
      const seo = generatedContent;
      textToCopy = `Meta Title: ${seo?.metaTitle || ''}\n\nMeta Description: ${seo?.metaDescription || ''}\n\nOutline:\n${(seo?.outline || []).map((item, i) => `${i + 1}. ${item}`).join('\n')}`;
    } else {
      textToCopy = generatedContent || generatedTweet || '';
    }
    
    if (!textToCopy) return;

    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const selectedIdea = ideas.find((idea) => idea._id === selectedIdeaId);
  const currentPlatform = platforms.find(p => p.value === selectedPlatform);
  const characterCount = selectedPlatform === 'seo' 
    ? 0 
    : (generatedContent || generatedTweet || '').length;
  const maxChars = currentPlatform?.maxChars || 0;
  const isOverLimit = maxChars > 0 && characterCount > maxChars;

  return (
    <div className={`flex flex-col h-full overflow-hidden transition-colors ${
      isDark ? 'bg-gray-900' : 'bg-gray-50'
    }`}>
      <div className="flex-1 overflow-y-auto py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className={`text-4xl font-bold mb-2 bg-gradient-to-r ${
            isDark
              ? 'from-blue-400 to-purple-400 text-transparent bg-clip-text'
              : 'from-blue-600 to-indigo-600 text-transparent bg-clip-text'
          }`}>
            🤖 AI Content Generator
          </h1>
          <p className={isDark ? 'text-gray-400' : 'text-gray-600'}>
            Tạo nội dung chuyên nghiệp cho X/Twitter, Facebook, LinkedIn, và SEO
          </p>
        </div>

        {/* Main Card */}
        <div className={`rounded-2xl shadow-2xl p-8 transition-all ${
          isDark
            ? 'bg-gray-800 border border-gray-700'
            : 'bg-white border border-gray-200'
        }`}>
          {/* Idea Selector */}
          <div className="mb-6">
            <label className={`block text-sm font-medium mb-2 ${
              isDark ? 'text-gray-300' : 'text-gray-700'
            }`}>
              Chọn ý tưởng
            </label>
            <select
              value={selectedIdeaId}
              onChange={(e) => setSelectedIdeaId(e.target.value)}
              className={`w-full px-4 py-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                isDark
                  ? 'bg-gray-700 border border-gray-600 text-gray-100'
                  : 'bg-white border border-gray-300 text-gray-900'
              }`}
            >
              <option value="">-- Chọn một ý tưởng --</option>
              {ideas.map((idea) => (
                <option key={idea._id} value={idea._id}>
                  {idea.title}
                </option>
              ))}
            </select>

            {/* Show selected idea preview */}
            {selectedIdea && (
              <div className={`mt-3 p-4 rounded-lg ${
                isDark ? 'bg-gray-700' : 'bg-gray-50'
              }`}>
                <p className={`text-sm font-medium mb-1 ${
                  isDark ? 'text-gray-400' : 'text-gray-600'
                }`}>
                  Nội dung ý tưởng:
                </p>
                <p className={`text-sm ${
                  isDark ? 'text-gray-200' : 'text-gray-800'
                }`}>{selectedIdea.content}</p>
              </div>
            )}
          </div>

          {/* Platform Selector */}
          <div className="mb-6">
            <label className={`block text-sm font-medium mb-3 ${
              isDark ? 'text-gray-300' : 'text-gray-700'
            }`}>
              Chọn platform
            </label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {platforms.map((platform) => (
                <label
                  key={platform.value}
                  className={`
                    relative flex flex-col items-center p-4 border-2 rounded-xl cursor-pointer transition-all
                    ${
                      selectedPlatform === platform.value
                        ? isDark
                          ? 'border-blue-500 bg-blue-900/50'
                          : 'border-blue-500 bg-blue-50'
                        : isDark
                          ? 'border-gray-700 bg-gray-700 hover:border-gray-600'
                          : 'border-gray-200 hover:border-gray-300'
                    }
                  `}
                >
                  <input
                    type="radio"
                    name="platform"
                    value={platform.value}
                    checked={selectedPlatform === platform.value}
                    onChange={(e) => setSelectedPlatform(e.target.value)}
                    className="sr-only"
                  />
                  <span className="text-2xl mb-2">{platform.icon}</span>
                  <p className={`font-medium text-sm ${
                    isDark ? 'text-gray-100' : 'text-gray-900'
                  }`}>{platform.label}</p>
                  <p className={`text-xs mt-1 ${
                    isDark ? 'text-gray-400' : 'text-gray-500'
                  }`}>{platform.description}</p>
                  {selectedPlatform === platform.value && (
                    <div className="absolute top-2 right-2">
                      <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                    </div>
                  )}
                </label>
              ))}
            </div>
          </div>

          {/* Tone Selector */}
          <div className="mb-6">
            <label className={`block text-sm font-medium mb-3 ${
              isDark ? 'text-gray-300' : 'text-gray-700'
            }`}>
              Chọn phong cách
            </label>
            <div className="grid grid-cols-2 gap-3">
              {tones.map((tone) => (
                <label
                  key={tone.value}
                  className={`
                    relative flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all
                    ${
                      selectedTone === tone.value
                        ? isDark
                          ? 'border-blue-500 bg-blue-900'
                          : 'border-blue-500 bg-blue-50'
                        : isDark
                          ? 'border-gray-700 bg-gray-700 hover:border-gray-600'
                          : 'border-gray-200 hover:border-gray-300'
                    }
                  `}
                >
                  <input
                    type="radio"
                    name="tone"
                    value={tone.value}
                    checked={selectedTone === tone.value}
                    onChange={(e) => setSelectedTone(e.target.value)}
                    className="sr-only"
                  />
                  <div className="flex-1">
                    <p className={`font-medium ${
                      isDark ? 'text-gray-100' : 'text-gray-900'
                    }`}>{tone.label}</p>
                    <p className={`text-sm ${
                      isDark ? 'text-gray-400' : 'text-gray-500'
                    }`}>{tone.description}</p>
                  </div>
                  {selectedTone === tone.value && (
                    <FiCheck className="text-blue-500 w-5 h-5" />
                  )}
                </label>
              ))}
            </div>
          </div>

          {/* Generate Button */}
          <button
            onClick={handleGenerate}
            disabled={loading || !selectedIdeaId}
            className={`
              w-full py-4 px-6 rounded-xl font-medium text-white text-lg
              transition-all flex items-center justify-center gap-2 shadow-lg
              ${
                loading || !selectedIdeaId
                  ? 'bg-gray-500 cursor-not-allowed'
                  : isDark
                    ? 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 active:scale-95'
                    : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 active:scale-95'
              }
            `}
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin w-5 h-5" />
                Generating...
              </>
            ) : (
              <>
                <FiRefreshCw className="w-5 h-5" />
                Generate Content
              </>
            )}
          </button>

          {/* Error Message */}
          {error && (
            <ErrorMessage
              message={error}
              onRetry={handleGenerate}
              className="mt-4"
            />
          )}

          {/* Success Message */}
          {success && (
            <SuccessMessage
              message={success}
              onDismiss={() => setSuccess('')}
              className="mt-4"
            />
          )}

          {/* Generated Content Display */}
          {(generatedContent || generatedTweet) && (
            <div className="mt-6">
              <div className="flex items-center justify-between mb-3">
                <h3 className={`text-lg font-semibold ${
                  isDark ? 'text-gray-100' : 'text-gray-900'
                }`}>
                  {selectedPlatform === 'seo' ? 'SEO Meta Tags' : `${currentPlatform?.label} Content`} đã tạo
                </h3>
                {selectedPlatform !== 'seo' && maxChars > 0 && (
                  <div
                    className={`text-sm font-medium ${
                      isOverLimit
                        ? isDark ? 'text-red-400' : 'text-red-600'
                        : characterCount > maxChars * 0.9
                        ? isDark ? 'text-yellow-400' : 'text-yellow-600'
                        : isDark ? 'text-gray-400' : 'text-gray-500'
                    }`}
                  >
                    {characterCount}/{maxChars}
                  </div>
                )}
              </div>

              {/* Platform-specific preview */}
              {selectedPlatform === 'seo' ? (
                <div className={`border-2 rounded-xl p-6 mb-4 ${
                  isDark
                    ? 'border-gray-700 bg-gray-700'
                    : 'border-gray-200 bg-white'
                }`}>
                  <div className="space-y-4">
                    <div>
                      <label className={`text-xs font-medium mb-1 block ${
                        isDark ? 'text-gray-400' : 'text-gray-600'
                      }`}>
                        Meta Title ({generatedContent?.metaTitle?.length || 0}/60)
                      </label>
                      <p className={`text-base font-semibold ${
                        isDark ? 'text-gray-100' : 'text-gray-900'
                      }`}>
                        {generatedContent?.metaTitle || ''}
                      </p>
                    </div>
                    <div>
                      <label className={`text-xs font-medium mb-1 block ${
                        isDark ? 'text-gray-400' : 'text-gray-600'
                      }`}>
                        Meta Description ({(generatedContent?.metaDescription || '').length}/160)
                      </label>
                      <p className={`text-sm ${
                        isDark ? 'text-gray-200' : 'text-gray-800'
                      }`}>
                        {generatedContent?.metaDescription || ''}
                      </p>
                    </div>
                    <div>
                      <label className={`text-xs font-medium mb-2 block ${
                        isDark ? 'text-gray-400' : 'text-gray-600'
                      }`}>
                        Content Outline
                      </label>
                      <ul className="list-decimal list-inside space-y-1">
                        {(generatedContent?.outline || []).map((item, index) => (
                          <li key={index} className={`text-sm ${
                            isDark ? 'text-gray-200' : 'text-gray-800'
                          }`}>
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              ) : selectedPlatform === 'facebook' ? (
                <div className={`border-2 rounded-xl p-6 mb-4 ${
                  isDark
                    ? 'border-blue-700 bg-gray-700'
                    : 'border-blue-200 bg-white'
                }`}>
                  <div className="flex items-start gap-3">
                    <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold">
                      FB
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className={`font-bold ${
                          isDark ? 'text-gray-100' : 'text-gray-900'
                        }`}>AI Generator</span>
                        <span className={isDark ? 'text-gray-400' : 'text-gray-500'}>· Bây giờ</span>
                      </div>
                      <p className={isDark ? 'text-gray-200' : 'text-gray-900'} style={{ whiteSpace: 'pre-wrap' }}>
                        {generatedContent || generatedTweet}
                      </p>
                    </div>
                  </div>
                </div>
              ) : selectedPlatform === 'linkedin' ? (
                <div className={`border-2 rounded-xl p-6 mb-4 ${
                  isDark
                    ? 'border-blue-700 bg-gray-700'
                    : 'border-blue-200 bg-white'
                }`}>
                  <div className="flex items-start gap-3">
                    <div className="w-12 h-12 bg-blue-700 rounded-full flex items-center justify-center text-white font-bold">
                      in
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className={`font-bold ${
                          isDark ? 'text-gray-100' : 'text-gray-900'
                        }`}>AI Generator</span>
                        <span className={isDark ? 'text-gray-400' : 'text-gray-500'}>· 1 phút trước</span>
                      </div>
                      <p className={isDark ? 'text-gray-200' : 'text-gray-900'} style={{ whiteSpace: 'pre-wrap' }}>
                        {generatedContent || generatedTweet}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className={`border-2 rounded-xl p-6 mb-4 ${
                  isDark
                    ? 'border-gray-700 bg-gray-700'
                    : 'border-gray-200 bg-white'
                }`}>
                  <div className="flex items-start gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center text-white font-bold">
                      X
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className={`font-bold ${
                          isDark ? 'text-gray-100' : 'text-gray-900'
                        }`}>AI Generator</span>
                        <span className={isDark ? 'text-gray-400' : 'text-gray-500'}>@ai_generator</span>
                        <span className={isDark ? 'text-gray-400' : 'text-gray-500'}>· ngay bây giờ</span>
                      </div>
                      <p className={isDark ? 'text-gray-200' : 'text-gray-900'} style={{ whiteSpace: 'pre-wrap' }}>
                        {generatedContent || generatedTweet}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={handleCopy}
                  className={`flex-1 py-3 px-4 border-2 rounded-xl font-medium transition-all flex items-center justify-center gap-2 ${
                    isDark
                      ? 'border-gray-600 text-gray-300 hover:bg-gray-700'
                      : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {copied ? (
                    <>
                      <FiCheck className={`w-5 h-5 ${
                        isDark ? 'text-green-400' : 'text-green-600'
                      }`} />
                      Đã sao chép!
                    </>
                  ) : (
                    <>
                      <FiCopy className="w-5 h-5" />
                      Sao chép
                    </>
                  )}
                </button>

                <button
                  onClick={handleSave}
                  className="flex-1 py-3 px-4 bg-green-600 hover:bg-green-700 rounded-xl font-medium text-white transition-all flex items-center justify-center gap-2 shadow-md"
                >
                  <FiSave className="w-5 h-5" />
                  Lưu Content
                </button>

                <button
                  onClick={handleGenerate}
                  disabled={loading}
                  className={`flex-1 py-3 px-4 rounded-xl font-medium text-white transition-all flex items-center justify-center gap-2 shadow-md disabled:bg-gray-500 disabled:cursor-not-allowed ${
                    isDark
                      ? 'bg-blue-600 hover:bg-blue-500'
                      : 'bg-blue-600 hover:bg-blue-700'
                  }`}
                >
                  {loading ? (
                    <>
                      <Loader2 className="animate-spin w-5 h-5" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <FiRefreshCw className="w-5 h-5" />
                      Regenerate
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setShowScheduleModal(true)}
                  className="flex-1 py-3 px-4 bg-purple-600 hover:bg-purple-700 rounded-xl font-medium text-white transition-all flex items-center justify-center gap-2 shadow-md"
                >
                  <FiCalendar className="w-5 h-5" />
                  Lên lịch đăng
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Info Note */}
        <div className={`mt-6 p-4 rounded-xl ${
          isDark
            ? 'bg-blue-900 border border-blue-700'
            : 'bg-blue-50 border border-blue-200'
        }`}>
          <p className={`text-sm ${
            isDark ? 'text-blue-300' : 'text-blue-800'
          }`}>
            <strong>💡 Lưu ý:</strong> Tính năng này sử dụng Google Gemini AI.
            Key đã được cấu hình và sẵn sàng sử dụng! 🚀
          </p>
        </div>
      </div>
      {/* Schedule Modal */}
      <ScheduleModal
        isOpen={showScheduleModal && !!(generatedContent || generatedTweet) && !!selectedIdea}
        onClose={() => setShowScheduleModal(false)}
        idea={selectedIdea}
        tweetContent={selectedPlatform === 'seo' ? JSON.stringify(generatedContent) : (generatedContent || generatedTweet)}
        defaultTone={selectedTone}
        scheduleAPI={scheduleAPI}
        onScheduled={() => {
          setSuccess('✅ Content đã được lên lịch đăng thành công!');
        }}
      />
      </div>
    </div>
  );
};

export default AIGenerator;


