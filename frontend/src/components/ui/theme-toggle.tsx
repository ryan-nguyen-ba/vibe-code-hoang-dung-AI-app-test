import React, { useEffect } from 'react';
import { Sun, Moon } from 'lucide-react';
import { Button } from './button';
import { useDarkMode } from '../../context/DarkModeContext';
import { cn } from '@/lib/utils';

export interface ThemeToggleProps {
  className?: string;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ className }) => {
  const { isDark, toggleDarkMode } = useDarkMode();

  // Sync with localStorage (already handled in DarkModeContext, but ensure it)
  useEffect(() => {
    const stored = localStorage.getItem('darkMode');
    if (stored === 'true' && !isDark) {
      toggleDarkMode();
    } else if (stored === 'false' && isDark) {
      toggleDarkMode();
    }
  }, []);

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleDarkMode}
      className={cn("relative", className)}
      aria-label="Toggle theme"
    >
      <Sun
        className={cn(
          "h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0",
          isDark ? "hidden" : "block"
        )}
      />
      <Moon
        className={cn(
          "h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100 absolute",
          isDark ? "block" : "hidden"
        )}
      />
      <span className="sr-only">Toggle theme</span>
    </Button>
  );
};

export default ThemeToggle;








