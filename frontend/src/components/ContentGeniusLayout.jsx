import React from 'react';
import ContentGeniusSidebar from './ContentGeniusSidebar';
import { useDarkMode } from '../context/DarkModeContext';

const ContentGeniusLayout = ({ children, currentPage, onPageChange }) => {
  const { isDark } = useDarkMode();

  return (
    <div className={`flex h-screen w-full overflow-hidden ${
      isDark 
        ? 'bg-gray-900 text-white' 
        : 'bg-white text-gray-900'
    }`}>
      <ContentGeniusSidebar currentPage={currentPage} onPageChange={onPageChange} />
      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        {children}
      </main>
    </div>
  );
};

export default ContentGeniusLayout;







