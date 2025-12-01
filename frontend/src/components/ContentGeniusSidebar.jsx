import React from 'react';
import { 
  LayoutDashboard, 
  Globe, 
  Lightbulb, 
  FileText, 
  FileBox, 
  PenTool, 
  Settings, 
  LogOut,
  HelpCircle,
  Cpu,
  Calendar,
  BarChart2
} from 'lucide-react';
import { useDarkMode } from '../context/DarkModeContext';

const ContentGeniusSidebar = ({ currentPage, onPageChange }) => {
  const { isDark } = useDarkMode();

  const navItems = [
    { name: 'Home', icon: LayoutDashboard, pageId: 'home' },
    { name: 'Idea Generator', icon: Lightbulb, pageId: 'bulk-generator' },
    { name: 'Content Generator', icon: Cpu, pageId: 'ai-generator' },
    { name: 'Content Plans', icon: FileText, pageId: 'content-plans' },
    { name: 'Web Sources', icon: Globe, pageId: 'web-sources' },
    { name: 'Rules', icon: Settings, pageId: 'rules' },
    { name: 'Content Briefs', icon: FileText, pageId: 'briefs' },
    { name: 'Drafts', icon: FileBox, pageId: 'drafts' },
    { name: 'Calendar', icon: Calendar, pageId: 'calendar' },
    { name: 'Analytics', icon: BarChart2, pageId: 'analytics' },
    { name: 'Editor', icon: PenTool, pageId: 'editor' },
  ];

  const handleNavClick = (pageId) => {
    if (onPageChange) {
      onPageChange(pageId);
    }
  };

  return (
    <aside className={`w-64 flex flex-col border-r p-4 h-full shrink-0 ${
      isDark 
        ? 'bg-gray-800 border-gray-700' 
        : 'bg-gray-50 border-gray-200'
    }`}>
      {/* Logo/Header */}
      <div className="flex items-center gap-3 mb-8 px-2">
        <div 
          className={`w-10 h-10 rounded-full bg-cover bg-center border-2 ${
            isDark ? 'border-gray-600' : 'border-gray-300'
          }`}
          style={{ backgroundImage: 'url("https://picsum.photos/id/40/200/200")' }}
        />
        <div className="flex flex-col">
          <h1 className={`text-base font-bold leading-tight ${
            isDark ? 'text-white' : 'text-gray-900'
          }`}>
            ContentGenius
          </h1>
          <p className={`text-xs ${
            isDark ? 'text-gray-400' : 'text-gray-600'
          }`}>
            Pro Workspace
          </p>
        </div>
      </div>

      {/* Navigation Items */}
      <nav className="flex flex-col gap-1.5 flex-1">
        {navItems.map((item) => {
          const isActive = currentPage === item.pageId;
          const Icon = item.icon;
          
          return (
            <button
              key={item.pageId}
              onClick={() => handleNavClick(item.pageId)}
              className={`
                flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all
                ${isActive
                  ? isDark
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20'
                    : 'bg-blue-600 text-white shadow-lg shadow-blue-600/20'
                  : isDark
                    ? 'text-gray-400 hover:bg-white/5 hover:text-white'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }
              `}
            >
              <Icon size={20} strokeWidth={2} />
              {item.name}
            </button>
          );
        })}
      </nav>

      {/* Footer */}
      <div className={`mt-auto flex flex-col gap-1.5 pt-4 border-t ${
        isDark ? 'border-gray-700' : 'border-gray-200'
      }`}>
        <button className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-left w-full ${
          isDark
            ? 'text-gray-400 hover:bg-white/5 hover:text-white'
            : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
        }`}>
          <Settings size={20} strokeWidth={2} />
          Settings
        </button>
        <button className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-left w-full ${
          isDark
            ? 'text-gray-400 hover:bg-white/5 hover:text-white'
            : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
        }`}>
          <HelpCircle size={20} strokeWidth={2} />
          Help & Support
        </button>
        <button className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-left w-full ${
          isDark
            ? 'text-red-400 hover:bg-red-500/10'
            : 'text-red-600 hover:bg-red-50'
        }`}>
          <LogOut size={20} strokeWidth={2} />
          Log out
        </button>
      </div>
    </aside>
  );
};

export default ContentGeniusSidebar;




