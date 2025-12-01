import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Globe, 
  Lightbulb, 
  Gavel, 
  FileText, 
  FileBox, 
  PenTool, 
  Settings, 
  LogOut,
  Users,
  Send,
  HelpCircle
} from 'lucide-react';

const Sidebar: React.FC = () => {
  const navItems = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/dashboard', disabled: true },
    { name: 'Web Sources', icon: Globe, path: '/web-sources' },
    { name: 'Idea Bank', icon: Lightbulb, path: '/idea-bank' },
    { name: 'Rules', icon: Gavel, path: '/rules' },
    { name: 'Content Briefs', icon: FileText, path: '/briefs' },
    { name: 'Drafts', icon: FileBox, path: '/drafts' },
    { name: 'Editor', icon: PenTool, path: '/editor' },
    { name: 'CRM Integration', icon: Users, path: '/crm', disabled: true },
  ];

  return (
    <aside className="w-64 flex flex-col bg-surface-darker border-r border-white/10 p-4 h-full shrink-0">
      <div className="flex items-center gap-3 mb-8 px-2">
        <div 
          className="w-10 h-10 rounded-full bg-cover bg-center border-2 border-white/5"
          style={{ backgroundImage: 'url("https://picsum.photos/id/40/200/200")' }}
        />
        <div className="flex flex-col">
          <h1 className="text-white text-base font-bold leading-tight">ContentGenius</h1>
          <p className="text-text-secondary text-xs">Pro Workspace</p>
        </div>
      </div>

      <nav className="flex flex-col gap-1.5 flex-1">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.disabled ? '#' : item.path}
            className={({ isActive }) => `
              flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all
              ${isActive && !item.disabled
                ? 'bg-primary text-white shadow-lg shadow-primary/20' 
                : 'text-gray-400 hover:bg-white/5 hover:text-white'}
              ${item.disabled ? 'opacity-50 cursor-not-allowed' : ''}
            `}
            onClick={(e) => item.disabled && e.preventDefault()}
          >
            <item.icon size={20} strokeWidth={2} />
            {item.name}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto flex flex-col gap-1.5 pt-4 border-t border-white/10">
        <button className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-400 hover:bg-white/5 hover:text-white transition-colors text-left w-full">
          <Settings size={20} strokeWidth={2} />
          Settings
        </button>
        <button className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-400 hover:bg-white/5 hover:text-white transition-colors text-left w-full">
          <HelpCircle size={20} strokeWidth={2} />
          Help & Support
        </button>
        <button className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-400 hover:bg-red-500/10 transition-colors text-left w-full">
          <LogOut size={20} strokeWidth={2} />
          Log out
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;