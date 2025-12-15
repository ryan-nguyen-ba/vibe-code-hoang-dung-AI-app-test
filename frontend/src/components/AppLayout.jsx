import React, { useState } from 'react';
import { Button } from './ui/button';
import { 
  LayoutDashboard, 
  Home, 
  Zap, 
  Cpu, 
  Calendar, 
  BarChart2,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { useDarkMode } from '../context/DarkModeContext';
import { cn } from '@/lib/utils';

const AppLayout = ({ children, currentPage, setCurrentPage }) => {
  const { isDark } = useDarkMode();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'bulk-generator', label: 'Idea Generator', icon: Zap },
    { id: 'ai-generator', label: 'Content Generator', icon: Cpu },
    { id: 'calendar', label: 'Calendar', icon: Calendar },
    { id: 'analytics', label: 'Analytics', icon: BarChart2 },
  ];

  const handleNavigation = (pageId) => {
    setCurrentPage(pageId);
  };

  return (
    <div className={cn(
      "flex h-screen overflow-hidden",
      isDark ? "bg-gray-900" : "bg-gray-50"
    )}>
      {/* Sidebar */}
      <aside
        className={cn(
          "flex flex-col border-r transition-all duration-300 ease-in-out",
          isDark 
            ? "bg-background border-gray-800" 
            : "bg-background border-gray-200",
          isCollapsed ? "w-16" : "w-60"
        )}
      >
        {/* Sidebar Header */}
        <div className={cn(
          "flex items-center justify-between p-4 border-b",
          isDark ? "border-gray-800" : "border-gray-200"
        )}>
          {!isCollapsed && (
            <div className="flex items-center gap-2">
              <LayoutDashboard className={cn(
                "w-6 h-6",
                isDark ? "text-blue-400" : "text-blue-600"
              )} />
              <span className={cn(
                "text-lg font-bold",
                isDark ? "text-gray-100" : "text-gray-900"
              )}>
                Content Manager
              </span>
            </div>
          )}
          {isCollapsed && (
            <LayoutDashboard className={cn(
              "w-6 h-6 mx-auto",
              isDark ? "text-blue-400" : "text-blue-600"
            )} />
          )}
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 p-2 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            
            return (
              <Button
                key={item.id}
                variant="ghost"
                className={cn(
                  "w-full justify-start gap-3 transition-all duration-200",
                  isCollapsed && "justify-center px-0",
                  isActive
                    ? isDark
                      ? "bg-accent text-accent-foreground"
                      : "bg-accent text-accent-foreground"
                    : isDark
                      ? "text-gray-300 hover:bg-accent hover:text-accent-foreground"
                      : "text-gray-700 hover:bg-accent hover:text-accent-foreground"
                )}
                onClick={() => handleNavigation(item.id)}
                title={isCollapsed ? item.label : undefined}
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                {!isCollapsed && (
                  <span className="text-sm font-medium">{item.label}</span>
                )}
              </Button>
            );
          })}
        </nav>

        {/* Collapse Button */}
        <div className={cn(
          "p-2 border-t",
          isDark ? "border-gray-800" : "border-gray-200"
        )}>
          <Button
            variant="ghost"
            size="icon"
            className={cn(
              "w-full transition-all duration-200",
              isDark
                ? "text-gray-300 hover:bg-accent hover:text-accent-foreground"
                : "text-gray-700 hover:bg-accent hover:text-accent-foreground"
            )}
            onClick={() => setIsCollapsed(!isCollapsed)}
            title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {isCollapsed ? (
              <ChevronRight className="w-5 h-5" />
            ) : (
              <ChevronLeft className="w-5 h-5" />
            )}
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  );
};

export default AppLayout;








