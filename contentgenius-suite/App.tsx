import React, { useState } from 'react';
import { HashRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import WebSources from './pages/WebSources';
import IdeaBank from './pages/IdeaBank';
import Rules from './pages/Rules';
import ContentBrief from './pages/ContentBrief';
import Drafts from './pages/Drafts';
import Editor from './pages/Editor';

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="flex h-screen w-full bg-background-dark text-white font-display overflow-hidden">
      <Sidebar />
      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        {children}
      </main>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <HashRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Navigate to="/web-sources" replace />} />
          <Route path="/web-sources" element={<WebSources />} />
          <Route path="/idea-bank" element={<IdeaBank />} />
          <Route path="/rules" element={<Rules />} />
          <Route path="/briefs" element={<ContentBrief />} />
          <Route path="/drafts" element={<Drafts />} />
          <Route path="/editor" element={<Editor />} />
        </Routes>
      </Layout>
    </HashRouter>
  );
};

export default App;