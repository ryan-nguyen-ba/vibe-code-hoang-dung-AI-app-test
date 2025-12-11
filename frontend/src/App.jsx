import React, { useState } from 'react';
import { IdeaProvider, useIdeas } from './context/IdeaContext';
import { DarkModeProvider, useDarkMode } from './context/DarkModeContext';
import ContentGeniusLayout from './components/ContentGeniusLayout';
import Dashboard from './components/Dashboard';
import FilterBar from './components/FilterBar';
import IdeaList from './components/IdeaList';
import IdeaTable from './components/IdeaTable';
import IdeaForm from './components/IdeaForm';
import Toast from './components/Toast';
import IdeaMarquee from './components/IdeaMarquee';
import BulkIdeaGenerator from './pages/BulkIdeaGenerator';
import AnalyticsDashboard from './pages/AnalyticsDashboard';
import ContentBrief from './pages/ContentBrief';
import BriefsList from './pages/BriefsList';
import ContentPlans from './pages/ContentPlans';
import DocumentsManagement from './pages/DocumentsManagement';
import DerivativesShowcase from './pages/DerivativesShowcase';
import MultiPlatformPublisher from './pages/MultiPlatformPublisher';
import ContentManagement from './pages/ContentManagement';
import Welcome from './pages/Welcome';
import Settings from './pages/Settings';
import { ideaAPI, contentAPI } from './services/api';

const AppContent = () => {
  // Default to 'welcome' page per spec
  const [currentPage, setCurrentPage] = useState('welcome');
  const [showForm, setShowForm] = useState(false);
  const [editingIdea, setEditingIdea] = useState(null);
  const [toast, setToast] = useState(null);
  const { createIdea, updateIdea, deleteIdea, viewMode, setViewMode } = useIdeas();
  const { isDark } = useDarkMode();

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  const handleOpenForm = () => {
    setEditingIdea(null);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingIdea(null);
  };

  const handleSubmit = async (formData) => {
    try {
      if (editingIdea) {
        await updateIdea(editingIdea._id, formData);
        showToast('Cập nhật ý tưởng thành công! 🎉');
      } else {
        await createIdea(formData);
        showToast('Tạo ý tưởng mới thành công! 🚀');
      }
      handleCloseForm();
    } catch (error) {
      showToast(error.message, 'error');
    }
  };

  const handleEdit = (idea) => {
    setEditingIdea(idea);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa ý tưởng này?')) {
      try {
        await deleteIdea(id);
        showToast('Xóa ý tưởng thành công!');
      } catch (error) {
        showToast(error.message, 'error');
      }
    }
  };

  const handleConvertToBrief = async (idea) => {
    try {
      const response = await ideaAPI.convertToBrief(idea._id);
      if (response.success) {
        // Navigate to briefs page with brief_id
        if (typeof window !== 'undefined') {
          const briefId = response.data._id || response.data.brief_id || response.data.id;
          if (briefId) {
            sessionStorage.setItem('selectedBriefId', briefId);
          }
        }
        setCurrentPage('briefs');
        showToast('Đã chuyển đổi ý tưởng thành Content Generation! Chuyển đến trang Content Generation...', 'success');
      }
    } catch (error) {
      showToast(error.message || 'Không thể chuyển đổi ý tưởng', 'error');
    }
  };

  // Link idea to brief - navigate to create-brief with idea data
  const handleLinkIdeaToBrief = (idea) => {
    try {
      // Save idea data to sessionStorage for ContentBrief to use
      if (typeof window !== 'undefined') {
        sessionStorage.setItem('selectedIdeaForBrief', JSON.stringify({
          _id: idea._id,
          title: idea.title,
          description: idea.description,
          content: idea.content,
          persona: idea.persona,
          industry: idea.industry,
          tags: idea.tags || [],
        }));
      }
      // Navigate to create-brief page
      setCurrentPage('create-brief');
      showToast('Đã liên kết ý tưởng với Content Generation. Bắt đầu tạo Content Generation...', 'success');
    } catch (error) {
      showToast(error.message || 'Không thể liên kết ý tưởng', 'error');
    }
  };

  return (
    <ContentGeniusLayout currentPage={currentPage} onPageChange={setCurrentPage}>
      {/* Main Content */}
      {currentPage === 'home' && (
        <div className="flex flex-col h-full overflow-hidden">
          <IdeaMarquee />
          <div className={`flex-1 overflow-y-auto max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 transition-colors ${
            isDark ? 'text-gray-100' : 'text-gray-900'
          }`}>
            <Dashboard onPageChange={setCurrentPage} />
            <FilterBar />
            
            {/* View Toggle */}
            <div className="flex justify-end mb-4">
              <div className={`inline-flex rounded-lg border ${isDark ? 'border-gray-700' : 'border-gray-300'} p-1`}>
                <button
                  onClick={() => setViewMode('grid')}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                    viewMode === 'grid'
                      ? isDark 
                        ? 'bg-blue-600 text-white' 
                        : 'bg-blue-600 text-white'
                      : isDark
                        ? 'text-gray-400 hover:text-gray-200'
                        : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Grid
                </button>
                <button
                  onClick={() => setViewMode('table')}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                    viewMode === 'table'
                      ? isDark 
                        ? 'bg-blue-600 text-white' 
                        : 'bg-blue-600 text-white'
                      : isDark
                        ? 'text-gray-400 hover:text-gray-200'
                        : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Table
                </button>
              </div>
            </div>

            {/* Render Grid or Table View */}
            {viewMode === 'grid' ? (
              <IdeaList onEdit={handleEdit} onDelete={handleDelete} onConvertToBrief={handleConvertToBrief} onLinkToBrief={handleLinkIdeaToBrief} />
            ) : (
              <IdeaTable onEdit={handleEdit} onDelete={handleDelete} onConvertToBrief={handleConvertToBrief} onLinkToBrief={handleLinkIdeaToBrief} />
            )}
          </div>
        </div>
      )}
      {currentPage === 'bulk-generator' && <BulkIdeaGenerator handleOpenForm={handleOpenForm} onNavigate={setCurrentPage} />}
      {currentPage === 'analytics' && <AnalyticsDashboard />}
      {currentPage === 'content-plans' && (
        <ContentPlans onNavigateToBrief={(planId) => {
          if (typeof window !== 'undefined') {
            sessionStorage.setItem('selectedContentPlanId', planId);
          }
          setCurrentPage('create-brief');
        }} />
      )}
      {currentPage === 'briefs' && (
        <BriefsList onCreateNew={() => setCurrentPage('create-brief')} />
      )}
      {currentPage === 'create-brief' && (
        <ContentBrief 
          onBack={() => setCurrentPage('briefs')}
          onCreated={() => setCurrentPage('briefs')}
        />
      )}
      {currentPage === 'documents' && <DocumentsManagement />}
      {currentPage === 'content-management' && <ContentManagement onNavigate={setCurrentPage} />}
      {currentPage === 'derivatives' && <DerivativesShowcase />}
      {currentPage === 'multi-platform-publisher' && <MultiPlatformPublisher />}
      {currentPage === 'welcome' && (
        <div className="h-full overflow-y-auto">
          <Welcome onNavigate={setCurrentPage} />
        </div>
      )}
      {currentPage === 'settings' && <Settings />}

      {/* Form Modal */}
      {showForm && (
        <IdeaForm
          idea={editingIdea}
          onSubmit={handleSubmit}
          onClose={handleCloseForm}
        />
      )}

      {/* Toast Notification */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </ContentGeniusLayout>
  );
};

const App = () => {
  return (
    <DarkModeProvider>
      <IdeaProvider>
        <AppContent />
      </IdeaProvider>
    </DarkModeProvider>
  );
};

export default App;

