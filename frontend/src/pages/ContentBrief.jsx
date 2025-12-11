import React, { useState, useEffect } from 'react';
import { PlusCircle, Trash2, X, ChevronDown, Loader2, FileText, Search, ArrowLeft } from 'lucide-react';
import { useDarkMode } from '../context/DarkModeContext';
import { briefAPI, contentPlanAPI } from '../services/api';
import Toast from '../components/Toast';
import ErrorMessage from '../components/ErrorMessage';
import SuccessMessage from '../components/SuccessMessage';

const ContentBrief = ({ onBack, onCreated }) => {
  const { isDark } = useDarkMode();
  
  // Form state
  const [formData, setFormData] = useState({
    title: '',
    objective: '',
    targetAudience: [],
    toneOfVoice: 'professional',
    contentStructure: [],
    keywords: [],
    seoMetaTitle: '',
    seoMetaDescription: '',
    template: 'custom',
    status: 'draft',
    contentPlan: null,
  });
  
  const [audienceInput, setAudienceInput] = useState('');
  const [keywordInput, setKeywordInput] = useState('');
  const [structureInput, setStructureInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [toast, setToast] = useState(null);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [activeTab, setActiveTab] = useState('Templates');
  
  // Content Plans state
  const [contentPlans, setContentPlans] = useState([]);
  const [loadingPlans, setLoadingPlans] = useState(false);
  const [selectedPlanId, setSelectedPlanId] = useState('');
  const [planSearchQuery, setPlanSearchQuery] = useState('');
  const [showPlanSelector, setShowPlanSelector] = useState(false);

  // Note: Auto-selection is now handled in the useEffect that depends on contentPlans

  // Tone mapping
  const toneOptions = {
    'professional': 'Professional & Informative',
    'casual': 'Casual & Friendly',
    'witty': 'Witty & Humorous',
    'informative': 'Professional & Informative'
  };

  const templates = [
    { id: 'seo-blog', title: 'SEO Blog Post', desc: 'Optimized for search engines with keyword fields.' },
    { id: 'press-release', title: 'Press Release', desc: 'Standard format for company announcements.' },
    { id: 'social-media', title: 'Social Media Post', desc: 'Short, engaging content for social platforms.' },
    { id: 'email-newsletter', title: 'Email Newsletter', desc: 'Structure for maximum engagement and clicks.' }
  ];

  // Fetch Content Plans
  useEffect(() => {
    fetchContentPlans();
  }, []);

  const fetchContentPlans = async () => {
    try {
      setLoadingPlans(true);
      // Lấy tất cả content plans, không filter theo status
      const response = await contentPlanAPI.getAll();
      if (response.success) {
        setContentPlans(response.data || []);
      }
    } catch (err) {
      console.error('Error fetching content plans:', err);
    } finally {
      setLoadingPlans(false);
    }
  };

  // Auto-fill from idea data in sessionStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedIdeaData = sessionStorage.getItem('selectedIdeaForBrief');
      if (savedIdeaData) {
        try {
          const ideaData = JSON.parse(savedIdeaData);
          console.log('🔗 Auto-filling Content Generation from idea:', ideaData);
          
          // Auto-fill form with idea data
          setFormData(prev => ({
            ...prev,
            title: ideaData.title || prev.title,
            objective: ideaData.content || ideaData.description || prev.objective,
            targetAudience: ideaData.persona ? [ideaData.persona] : prev.targetAudience,
            keywords: ideaData.tags || prev.keywords,
          }));
          
          // Clear sessionStorage after using
          sessionStorage.removeItem('selectedIdeaForBrief');
        } catch (error) {
          console.error('Error parsing idea data:', error);
        }
      }
    }
  }, []); // Run once on mount

  // Auto-select plan from sessionStorage after plans are loaded
  useEffect(() => {
    if (contentPlans.length > 0 && typeof window !== 'undefined') {
      const savedPlanId = sessionStorage.getItem('selectedContentPlanId');
      if (savedPlanId && !selectedPlanId) {
        // Check if plan exists in the fetched plans
        const planExists = contentPlans.find(p => 
          (p._id && p._id.toString() === savedPlanId.toString()) || 
          (p.id && p.id.toString() === savedPlanId.toString())
        );
        
        if (planExists) {
          console.log('🔗 Auto-selecting content plan:', planExists._id || planExists.id);
          console.log('📋 Plan content:', planExists.content);
          // Auto-select and fill data
          handleSelectContentPlan(planExists._id || planExists.id);
          // Clear sessionStorage after using
          sessionStorage.removeItem('selectedContentPlanId');
        } else {
          console.warn('⚠️ Content plan not found in list:', savedPlanId);
          console.log('Available plans:', contentPlans.map(p => p._id || p.id));
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contentPlans, selectedPlanId]); // Run when contentPlans change or selectedPlanId is set

  // Handle select Content Plan
  const handleSelectContentPlan = (planId) => {
    const selectedPlan = contentPlans.find(p => p._id === planId);
    if (!selectedPlan) {
      console.warn('Content plan not found:', planId);
      return;
    }

    setSelectedPlanId(planId);
    
    // Auto-fill from content plan - luôn điền để đảm bảo data được link
    setFormData(prev => {
      const updates = {
        ...prev,
        contentPlan: planId,
      };

      // Auto-fill objective from plan content - luôn điền nếu plan có content
      // ContentPlan.content maps to Content Generation objective
      if (selectedPlan.content && selectedPlan.content.trim()) {
        updates.objective = selectedPlan.content.trim();
        console.log('✅ Auto-filled objective from content plan:', selectedPlan.content.substring(0, 50) + '...');
      } else {
        console.warn('⚠️ Content plan has no content field:', selectedPlan);
      }

      // Auto-fill targetAudience - luôn điền nếu plan có targetAudience
      if (selectedPlan.targetAudience) {
        // Nếu targetAudience là string, convert thành array
        if (typeof selectedPlan.targetAudience === 'string') {
          updates.targetAudience = [selectedPlan.targetAudience];
        } else if (Array.isArray(selectedPlan.targetAudience)) {
          updates.targetAudience = [...selectedPlan.targetAudience];
        } else {
          updates.targetAudience = [selectedPlan.targetAudience];
        }
      }

      // Auto-fill contentStructure từ keyPoints - luôn điền nếu có
      if (selectedPlan.keyPoints && selectedPlan.keyPoints.length > 0) {
        updates.contentStructure = [...selectedPlan.keyPoints];
      }

      // Suggest title từ idea - luôn điền nếu có
      if (selectedPlan.idea?.title) {
        updates.title = selectedPlan.idea.title;
      } else if (selectedPlan.idea && typeof selectedPlan.idea === 'string') {
        // Handle case where idea might be just an ID string
        const ideaObj = contentPlans.find(p => p.idea?._id === selectedPlan.idea)?.idea;
        if (ideaObj?.title) {
          updates.title = ideaObj.title;
        }
      }

      return updates;
    });

    setToast({ 
      message: `Đã chọn Content Plan: ${selectedPlan.idea?.title || selectedPlan.idea || 'N/A'}. Thông tin đã được tự động điền!`, 
      type: 'success' 
    });
    setShowPlanSelector(false);
  };

  // Filter content plans by search
  const filteredPlans = contentPlans.filter(plan => {
    if (!planSearchQuery) return true;
    const searchLower = planSearchQuery.toLowerCase();
    const ideaTitle = plan.idea?.title || '';
    const content = plan.content || '';
    return ideaTitle.toLowerCase().includes(searchLower) || 
           content.toLowerCase().includes(searchLower);
  });

  // Handlers
  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleAddAudience = () => {
    if (audienceInput.trim() && !formData.targetAudience.includes(audienceInput.trim())) {
      setFormData(prev => ({
        ...prev,
        targetAudience: [...prev.targetAudience, audienceInput.trim()]
      }));
      setAudienceInput('');
    }
  };

  const handleRemoveAudience = (index) => {
    setFormData(prev => ({
      ...prev,
      targetAudience: prev.targetAudience.filter((_, i) => i !== index)
    }));
  };

  const handleAddKeyword = () => {
    if (keywordInput.trim() && !formData.keywords.includes(keywordInput.trim())) {
      setFormData(prev => ({
        ...prev,
        keywords: [...prev.keywords, keywordInput.trim()]
      }));
      setKeywordInput('');
    }
  };

  const handleRemoveKeyword = (index) => {
    setFormData(prev => ({
      ...prev,
      keywords: prev.keywords.filter((_, i) => i !== index)
    }));
  };

  const handleAddStructure = () => {
    if (structureInput.trim() && !formData.contentStructure.includes(structureInput.trim())) {
      setFormData(prev => ({
        ...prev,
        contentStructure: [...prev.contentStructure, structureInput.trim()]
      }));
      setStructureInput('');
    }
  };

  const handleRemoveStructure = (index) => {
    setFormData(prev => ({
      ...prev,
      contentStructure: prev.contentStructure.filter((_, i) => i !== index)
    }));
  };

  const handleApplyTemplate = (templateId) => {
    setFormData(prev => ({ ...prev, template: templateId }));
    setSelectedTemplate(templateId);
    setToast({ message: `Template "${templates.find(t => t.id === templateId)?.title}" applied!`, type: 'success' });
  };

  const handleSaveDraft = async () => {
    try {
      setSubmitting(true);
      setError('');
      setSuccess('');

      // Validation
      if (!formData.title.trim()) {
        setError('Vui lòng nhập tiêu đề');
        setSubmitting(false);
        return;
      }

      if (!formData.objective.trim()) {
        setError('Vui lòng nhập mục tiêu chính');
        setSubmitting(false);
        return;
      }

      const briefData = {
        ...formData,
        status: 'draft',
        contentPlan: selectedPlanId || null,
      };

      const response = await briefAPI.create(briefData);

      if (response.success) {
        setSuccess('Đã lưu draft thành công! 🎉');
        setToast({ message: 'Draft đã được lưu thành công!', type: 'success' });
        // Reset form sau 2 giây
        setTimeout(() => {
          setFormData({
            title: '',
            objective: '',
            targetAudience: [],
            toneOfVoice: 'professional',
            contentStructure: [],
            keywords: [],
            seoMetaTitle: '',
            seoMetaDescription: '',
            template: 'custom',
            status: 'draft',
            contentPlan: null,
          });
          setSelectedPlanId('');
          setSuccess('');
        }, 2000);
      }
    } catch (err) {
      console.error('Error saving draft:', err);
      setError(err.message || 'Không thể lưu draft. Vui lòng thử lại.');
      setToast({ message: err.message || 'Có lỗi xảy ra khi lưu draft', type: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateBrief = async () => {
    try {
      setSubmitting(true);
      setError('');
      setSuccess('');

      // Validation
      if (!formData.title.trim()) {
        setError('Vui lòng nhập tiêu đề');
        setSubmitting(false);
        return;
      }

      if (!formData.objective.trim()) {
        setError('Vui lòng nhập mục tiêu chính');
        setSubmitting(false);
        return;
      }

      const briefData = {
        ...formData,
        status: 'completed',
        contentPlan: selectedPlanId || null,
      };

      const response = await briefAPI.create(briefData);

      if (response.success) {
        setSuccess('Tạo Content Generation thành công! 🚀');
        setToast({ message: 'Content Generation đã được tạo thành công!', type: 'success' });
        // Redirect to list after 1.5 seconds
        setTimeout(() => {
          if (onCreated) {
            onCreated();
          } else if (onBack) {
            onBack();
          }
        }, 1500);
      }
    } catch (err) {
      console.error('Error creating brief:', err);
      setError(err.message || 'Không thể tạo Content Generation. Vui lòng thử lại.');
      setToast({ message: err.message || 'Có lỗi xảy ra khi tạo Content Generation', type: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <header className="p-6 lg:p-8 shrink-0">
        <div className="flex items-center gap-4">
          {onBack && (
            <button
              onClick={onBack}
              className={`p-2 rounded-lg transition-colors ${
                isDark
                  ? 'hover:bg-gray-800 text-gray-400 hover:text-white'
                  : 'hover:bg-gray-100 text-gray-600 hover:text-gray-900'
              }`}
            >
              <ArrowLeft size={24} />
            </button>
          )}
          <h1 className={`text-3xl font-black ${isDark ? 'text-white' : 'text-gray-900'}`}>Create a New Content Generation</h1>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden px-6 lg:px-8 pb-8 gap-8">
        {/* Main Form */}
        <div className="flex-1 overflow-y-auto space-y-8 pr-2">
          
          {/* Error/Success Messages */}
          {error && (
            <ErrorMessage
              message={error}
              onDismiss={() => setError('')}
            />
          )}
          
          {success && (
            <SuccessMessage
              message={success}
              onDismiss={() => setSuccess('')}
            />
          )}

          {/* Content Plan Selector */}
          <div className={`${isDark ? 'bg-gray-800' : 'bg-white'} rounded-xl border ${isDark ? 'border-white/10' : 'border-gray-200'} p-6 space-y-4`}>
            <div className="flex items-center justify-between">
              <h2 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                Chọn từ Content Plan
              </h2>
              <button
                onClick={() => setShowPlanSelector(!showPlanSelector)}
                type="button"
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  showPlanSelector
                    ? isDark
                      ? 'bg-blue-600 text-white'
                      : 'bg-blue-600 text-white'
                    : isDark
                      ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {showPlanSelector ? 'Ẩn' : 'Chọn Plan'}
              </button>
            </div>

            {selectedPlanId && (
              <div className={`p-4 rounded-lg ${isDark ? 'bg-blue-900/30 border border-blue-700' : 'bg-blue-50 border border-blue-200'}`}>
                <p className={`text-sm ${isDark ? 'text-blue-300' : 'text-blue-800'}`}>
                  <strong>✓ Đã chọn:</strong> {
                    contentPlans.find(p => p._id === selectedPlanId)?.idea?.title || 'Content Plan'
                  }
                </p>
                <button
                  onClick={() => {
                    setSelectedPlanId('');
                    setFormData(prev => ({ ...prev, contentPlan: null }));
                  }}
                  type="button"
                  className={`mt-2 text-xs ${isDark ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-700'}`}
                >
                  Bỏ chọn
                </button>
              </div>
            )}

            {showPlanSelector && (
              <div className={`mt-4 p-4 rounded-lg border ${isDark ? 'border-gray-700 bg-gray-900' : 'border-gray-200 bg-gray-50'} max-h-96 overflow-y-auto`}>
                {loadingPlans ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="animate-spin" size={24} />
                    <span className={`ml-2 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                      Đang tải Content Plans...
                    </span>
                  </div>
                ) : filteredPlans.length === 0 ? (
                  <div className={`text-center py-8 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                    <FileText className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>Không có Content Plan nào</p>
                    <p className="text-xs mt-1">
                      {planSearchQuery ? 'Thử tìm kiếm với từ khóa khác' : 'Tạo Content Plan trước'}
                    </p>
                  </div>
                ) : (
                  <>
                    {/* Search */}
                    <div className="relative mb-4">
                      <Search className={`absolute left-3 top-1/2 -translate-y-1/2 ${isDark ? 'text-gray-500' : 'text-gray-400'}`} size={18} />
                      <input
                        type="text"
                        placeholder="Tìm kiếm Content Plan..."
                        value={planSearchQuery}
                        onChange={(e) => setPlanSearchQuery(e.target.value)}
                        className={`w-full pl-10 pr-4 py-2 rounded-lg border ${
                          isDark
                            ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-500'
                            : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400'
                        } focus:outline-none focus:ring-2 focus:ring-blue-500`}
                      />
                    </div>

                    {/* Plans List */}
                    <div className="space-y-2">
                      {filteredPlans.map((plan) => (
                        <div
                          key={plan._id}
                          onClick={() => handleSelectContentPlan(plan._id)}
                          className={`p-4 rounded-lg border cursor-pointer transition-all ${
                            selectedPlanId === plan._id
                              ? isDark
                                ? 'border-blue-500 bg-blue-900/20'
                                : 'border-blue-500 bg-blue-50'
                              : isDark
                                ? 'border-gray-700 hover:border-gray-600 hover:bg-gray-800'
                                : 'border-gray-200 hover:border-gray-300 hover:bg-white'
                          }`}
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <h3 className={`font-semibold mb-1 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                                {plan.idea?.title || 'Content Plan'}
                              </h3>
                              <p className={`text-sm line-clamp-2 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                                {plan.content?.substring(0, 100) || plan.targetAudience || 'Không có mô tả'}
                              </p>
                              {plan.keyPoints && plan.keyPoints.length > 0 && (
                                <div className="mt-2 flex flex-wrap gap-1">
                                  {plan.keyPoints.slice(0, 3).map((point, idx) => (
                                    <span
                                      key={idx}
                                      className={`text-xs px-2 py-1 rounded ${
                                        isDark
                                          ? 'bg-gray-700 text-gray-300'
                                          : 'bg-gray-200 text-gray-700'
                                      }`}
                                    >
                                      {point.substring(0, 30)}
                                    </span>
                                  ))}
                                  {plan.keyPoints.length > 3 && (
                                    <span className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
                                      +{plan.keyPoints.length - 3}
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>
                            {selectedPlanId === plan._id && (
                              <div className={`ml-3 w-6 h-6 rounded-full flex items-center justify-center ${
                                isDark ? 'bg-blue-600' : 'bg-blue-600'
                              }`}>
                                <X size={16} className="text-white" />
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          <div className={`${isDark ? 'bg-gray-800' : 'bg-white'} rounded-xl border ${isDark ? 'border-white/10' : 'border-gray-200'} p-6 space-y-6`}>
            <h2 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>Basic Information</h2>
            <div className="space-y-6">
              <label className="block">
                <span className={`text-base font-medium ${isDark ? 'text-white' : 'text-gray-900'} mb-2 block`}>Article Title *</span>
                <input
                  type="text"
                  placeholder="Enter the title for your content"
                  value={formData.title}
                  onChange={(e) => handleInputChange('title', e.target.value)}
                  className={`w-full h-14 px-4 rounded-lg ${isDark ? 'bg-gray-900 border-white/10 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'} border text-base focus:outline-none focus:border-blue-500/50`}
                />
              </label>
              <label className="block">
                <span className={`text-base font-medium ${isDark ? 'text-white' : 'text-gray-900'} mb-2 block`}>
                  Main Objective * 
                  <span className={`text-sm ml-2 ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
                    (Tối đa 10,000 ký tự)
                  </span>
                </span>
                <textarea
                  placeholder="Describe the primary goal of this content..."
                  value={formData.objective}
                  onChange={(e) => {
                    if (e.target.value.length <= 10000) {
                      handleInputChange('objective', e.target.value);
                    }
                  }}
                  maxLength={10000}
                  className={`w-full h-32 px-4 py-3 rounded-lg ${isDark ? 'bg-gray-900 border-white/10 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'} border text-base resize-y focus:outline-none focus:border-blue-500/50`}
                />
                <div className={`text-xs mt-1 ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
                  {formData.objective.length}/10,000 ký tự
                </div>
              </label>
            </div>
          </div>

          <div className={`${isDark ? 'bg-gray-800' : 'bg-white'} rounded-xl border ${isDark ? 'border-white/10' : 'border-gray-200'} p-6 space-y-6`}>
            <h2 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>Audience & Style</h2>
            <div className="space-y-6">
              <div className="block">
                <span className={`text-base font-medium ${isDark ? 'text-white' : 'text-gray-900'} mb-2 block`}>Target Audience</span>
                <div className="flex flex-wrap gap-2 mb-3">
                  {formData.targetAudience.map((tag, index) => (
                    <div key={index} className={`h-8 px-3 rounded-lg ${isDark ? 'bg-white/5 border-white/5 text-white' : 'bg-gray-100 border-gray-300 text-gray-900'} border flex items-center gap-2 text-sm`}>
                      {tag}
                      <button
                        onClick={() => handleRemoveAudience(index)}
                        className={isDark ? 'hover:text-red-400' : 'hover:text-red-600'}
                        type="button"
                      >
                        <X size={14}/>
                      </button>
                    </div>
                  ))}
                  <input
                    type="text"
                    placeholder="Add another tag..."
                    value={audienceInput}
                    onChange={(e) => setAudienceInput(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddAudience();
                      }
                    }}
                    className={`bg-transparent text-sm ${isDark ? 'text-white placeholder-gray-500' : 'text-gray-900 placeholder-gray-400'} focus:outline-none h-8 px-2 min-w-[120px]`}
                  />
                </div>
              </div>
              
              <label className="block">
                <span className={`text-base font-medium ${isDark ? 'text-white' : 'text-gray-900'} mb-2 block`}>Tone of Voice</span>
                <div className="relative">
                  <select
                    value={formData.toneOfVoice}
                    onChange={(e) => handleInputChange('toneOfVoice', e.target.value)}
                    className={`w-full h-14 px-4 rounded-lg ${isDark ? 'bg-gray-900 border-white/10 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'} border appearance-none focus:outline-none focus:border-blue-500/50 cursor-pointer`}
                  >
                    <option value="professional">Professional & Informative</option>
                    <option value="casual">Casual & Friendly</option>
                    <option value="witty">Witty & Humorous</option>
                    <option value="informative">Informative</option>
                  </select>
                  <ChevronDown className={`absolute right-4 top-1/2 -translate-y-1/2 ${isDark ? 'text-gray-400' : 'text-gray-500'} pointer-events-none`} size={20} />
                </div>
              </label>
            </div>
          </div>

          <div className={`${isDark ? 'bg-gray-800' : 'bg-white'} rounded-xl border ${isDark ? 'border-white/10' : 'border-gray-200'} p-6 space-y-4`}>
             <div className="flex justify-between items-center mb-2">
               <h2 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>Content Structure</h2>
               <button
                 onClick={handleAddStructure}
                 type="button"
                 className={`flex items-center gap-1 text-sm font-bold ${isDark ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-700'}`}
               >
                 <PlusCircle size={16} /> Add Point
               </button>
             </div>
             {formData.contentStructure.map((item, index) => (
               <div key={index} className="flex gap-3">
                 <input
                   type="text"
                   value={item}
                   onChange={(e) => {
                     const newStructure = [...formData.contentStructure];
                     newStructure[index] = e.target.value;
                     setFormData(prev => ({ ...prev, contentStructure: newStructure }));
                   }}
                   placeholder="Enter a key talking point"
                   className={`flex-1 h-12 px-4 rounded-lg ${isDark ? 'bg-gray-900 border-white/10 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'} border focus:outline-none focus:border-blue-500/50`}
                 />
                 <button
                   onClick={() => handleRemoveStructure(index)}
                   type="button"
                   className={`${isDark ? 'text-gray-500 hover:text-red-400' : 'text-gray-500 hover:text-red-600'} p-2`}
                 >
                   <Trash2 size={20}/>
                 </button>
               </div>
             ))}
             {formData.contentStructure.length === 0 && (
               <input
                 type="text"
                 value={structureInput}
                 onChange={(e) => setStructureInput(e.target.value)}
                 onKeyPress={(e) => {
                   if (e.key === 'Enter') {
                     e.preventDefault();
                     handleAddStructure();
                   }
                 }}
                 placeholder="Enter a key talking point"
                 className={`w-full h-12 px-4 rounded-lg ${isDark ? 'bg-gray-900 border-white/10 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'} border focus:outline-none focus:border-blue-500/50`}
               />
             )}
          </div>

          <div className={`${isDark ? 'bg-gray-800' : 'bg-white'} rounded-xl border ${isDark ? 'border-white/10' : 'border-gray-200'} p-6 space-y-6`}>
            <h2 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>Keywords</h2>
            <div className="flex flex-wrap gap-2 mb-3">
              {formData.keywords.map((keyword, index) => (
                <div key={index} className={`h-8 px-3 rounded-lg ${isDark ? 'bg-white/5 border-white/5 text-white' : 'bg-gray-100 border-gray-300 text-gray-900'} border flex items-center gap-2 text-sm`}>
                  {keyword}
                  <button
                    onClick={() => handleRemoveKeyword(index)}
                    type="button"
                    className={isDark ? 'hover:text-red-400' : 'hover:text-red-600'}
                  >
                    <X size={14}/>
                  </button>
                </div>
              ))}
              <input
                type="text"
                placeholder="Add keyword..."
                value={keywordInput}
                onChange={(e) => setKeywordInput(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddKeyword();
                  }
                }}
                className={`bg-transparent text-sm ${isDark ? 'text-white placeholder-gray-500' : 'text-gray-900 placeholder-gray-400'} focus:outline-none h-8 px-2 min-w-[120px]`}
              />
            </div>
          </div>

        </div>

        {/* Right Sidebar */}
        <div className="w-80 shrink-0 hidden lg:flex flex-col gap-6 overflow-y-auto">
          <div className={`${isDark ? 'bg-gray-800' : 'bg-white'} rounded-xl border ${isDark ? 'border-white/10' : 'border-gray-200'} p-6`}>
             <div className={`flex border-b ${isDark ? 'border-white/10' : 'border-gray-200'} mb-6`}>
               <button
                 onClick={() => setActiveTab('Templates')}
                 type="button"
                 className={`px-4 py-3 ${activeTab === 'Templates' ? (isDark ? 'text-white' : 'text-gray-900') : (isDark ? 'text-gray-400' : 'text-gray-600')} font-semibold ${activeTab === 'Templates' ? 'border-b-2 border-blue-600 -mb-[1px]' : ''} transition-colors`}
               >
                 Templates
               </button>
               <button
                 onClick={() => setActiveTab('Content Plans')}
                 type="button"
                 className={`px-4 py-3 ${activeTab === 'Content Plans' ? (isDark ? 'text-white' : 'text-gray-900') : (isDark ? 'text-gray-400' : 'text-gray-600')} ${activeTab === 'Content Plans' ? 'border-b-2 border-blue-600 -mb-[1px]' : ''} transition-colors`}
               >
                 Content Plans
               </button>
             </div>
             
             {activeTab === 'Templates' && (
               <>
                 <div className="space-y-3">
                   {templates.map((t) => (
                     <div
                       key={t.id}
                       onClick={() => handleApplyTemplate(t.id)}
                       className={`p-4 rounded-lg ${selectedTemplate === t.id ? (isDark ? 'border-blue-500 bg-blue-900/20' : 'border-blue-500 bg-blue-50') : (isDark ? 'bg-gray-900 border-white/10' : 'bg-gray-50 border-gray-300')} ${isDark ? 'hover:border-blue-500/50' : 'hover:border-blue-500/50'} border cursor-pointer transition-colors group`}
                     >
                       <h3 className={`font-bold ${isDark ? 'text-white group-hover:text-blue-400' : 'text-gray-900 group-hover:text-blue-600'} transition-colors`}>{t.title}</h3>
                       <p className={`text-sm ${isDark ? 'text-gray-500' : 'text-gray-600'} mt-1`}>{t.desc}</p>
                     </div>
                   ))}
                 </div>
                 
                 {selectedTemplate && (
                   <button
                     onClick={() => handleApplyTemplate(selectedTemplate)}
                     type="button"
                     className={`w-full mt-6 h-10 ${isDark ? 'bg-blue-600/20 text-blue-400 hover:bg-blue-600/30' : 'bg-blue-100 text-blue-700 hover:bg-blue-200'} font-bold rounded-lg transition-colors`}
                   >
                     Apply Template
                   </button>
                 )}
               </>
             )}
             
             {activeTab === 'Content Plans' && (
               <div className="space-y-3 max-h-96 overflow-y-auto">
                 {loadingPlans ? (
                   <div className="flex items-center justify-center py-8">
                     <Loader2 className="animate-spin" size={20} />
                     <span className={`ml-2 text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                       Đang tải...
                     </span>
                   </div>
                 ) : filteredPlans.length === 0 ? (
                   <div className={`text-center py-8 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                     <FileText className="w-10 h-10 mx-auto mb-2 opacity-50" />
                     <p className="text-sm">Không có Content Plan</p>
                   </div>
                 ) : (
                   filteredPlans.map((plan) => (
                     <div
                       key={plan._id}
                       onClick={() => handleSelectContentPlan(plan._id)}
                       className={`p-4 rounded-lg border cursor-pointer transition-colors ${
                         selectedPlanId === plan._id
                           ? isDark
                             ? 'border-blue-500 bg-blue-900/20'
                             : 'border-blue-500 bg-blue-50'
                           : isDark
                             ? 'bg-gray-900 border-white/10 hover:border-blue-500/50'
                             : 'bg-gray-50 border-gray-300 hover:border-blue-500/50'
                       } group`}
                     >
                       <h3 className={`font-bold text-sm mb-1 ${isDark ? 'text-white group-hover:text-blue-400' : 'text-gray-900 group-hover:text-blue-600'} transition-colors`}>
                         {plan.idea?.title || 'Content Plan'}
                       </h3>
                       <p className={`text-xs line-clamp-2 ${isDark ? 'text-gray-500' : 'text-gray-600'}`}>
                         {plan.content?.substring(0, 60) || plan.targetAudience || 'Không có mô tả'}
                       </p>
                       {selectedPlanId === plan._id && (
                         <div className="mt-2 flex items-center gap-1 text-xs text-blue-500">
                           <X size={14} />
                           <span>Đã chọn</span>
                         </div>
                       )}
                     </div>
                   ))
                 )}
               </div>
             )}
          </div>
        </div>
      </div>
      
      {/* Footer */}
      <div className={`p-4 lg:px-8 border-t ${isDark ? 'border-white/10 bg-gray-800' : 'border-gray-200 bg-white'} flex justify-end gap-4 shrink-0`}>
         <button
           onClick={handleSaveDraft}
           disabled={submitting}
           className={`h-11 px-6 rounded-lg border ${isDark ? 'border-white/10 text-white hover:bg-white/5' : 'border-gray-300 text-gray-700 hover:bg-gray-50'} font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2`}
         >
           {submitting ? <Loader2 className="animate-spin" size={16} /> : null}
           Save Draft
         </button>
         <button
           onClick={handleCreateBrief}
           disabled={submitting}
           className={`h-11 px-6 rounded-lg ${isDark ? 'bg-blue-600 hover:bg-blue-700' : 'bg-blue-600 hover:bg-blue-700'} text-white font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2`}
         >
           {submitting ? <Loader2 className="animate-spin" size={16} /> : null}
           Create Content Generation
         </button>
      </div>
      
      {/* Toast Notification */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
};

export default ContentBrief;
