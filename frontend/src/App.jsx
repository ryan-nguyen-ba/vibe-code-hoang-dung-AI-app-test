import React, { useState } from 'react';
import { IdeaProvider, useIdeas } from './context/IdeaContext';
import { DarkModeProvider, useDarkMode } from './context/DarkModeContext';
import ContentGeniusLayout from './components/ContentGeniusLayout';
import Dashboard from './components/Dashboard';
import FilterBar from './components/FilterBar';
import IdeaList from './components/IdeaList';
import IdeaForm from './components/IdeaForm';
import Toast from './components/Toast';
import IdeaMarquee from './components/IdeaMarquee';
import AIGenerator from './pages/AIGenerator';
import BulkIdeaGenerator from './pages/BulkIdeaGenerator';
import ContentCalendar from './pages/ContentCalendar';
import AnalyticsDashboard from './pages/AnalyticsDashboard';
import WebSources from './pages/WebSources';
import Rules from './pages/Rules';
import ContentBrief from './pages/ContentBrief';
import Drafts from './pages/Drafts';
import Editor from './pages/Editor';
import ContentPlans from './pages/ContentPlans';

const AppContent = () => {
  const [currentPage, setCurrentPage] = useState('home');
  const [showForm, setShowForm] = useState(false);
  const [editingIdea, setEditingIdea] = useState(null);
  const [toast, setToast] = useState(null);
  const { createIdea, updateIdea, deleteIdea } = useIdeas();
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

  return (
    <ContentGeniusLayout currentPage={currentPage} onPageChange={setCurrentPage}>
      {/* Main Content */}
      {currentPage === 'home' && (
        <div className="flex flex-col h-full overflow-hidden">
          <IdeaMarquee />
          <div className={`flex-1 overflow-y-auto max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 transition-colors ${
            isDark ? 'text-gray-100' : 'text-gray-900'
          }`}>
            <Dashboard />
            <FilterBar />
            <IdeaList onEdit={handleEdit} onDelete={handleDelete} />
          </div>
        </div>
      )}
      {currentPage === 'bulk-generator' && <BulkIdeaGenerator handleOpenForm={handleOpenForm} />}
      {currentPage === 'ai-generator' && <AIGenerator />}
      {currentPage === 'calendar' && <ContentCalendar />}
      {currentPage === 'analytics' && <AnalyticsDashboard />}
      {currentPage === 'web-sources' && <WebSources />}
      {currentPage === 'rules' && <Rules />}
      {currentPage === 'content-plans' && <ContentPlans />}
      {currentPage === 'briefs' && <ContentBrief />}
      {currentPage === 'drafts' && <Drafts />}
      {currentPage === 'editor' && <Editor />}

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

