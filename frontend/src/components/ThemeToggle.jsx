import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useDarkMode } from '../context/DarkModeContext';
import { Button } from './ui/button';
import { cn } from '../lib/utils';

/**
 * ThemeToggle Component
 * 
 * Toggle button for switching between dark and light mode
 * 
 * @param {Object} props
 * @param {string} props.variant - Button variant (default: "outline")
 * @param {string} props.size - Button size (default: "default")
 * @param {string} props.className - Additional CSS classes
 */
const ThemeToggle = ({
  variant = 'outline',
  size = 'default',
  className,
}) => {
  const { isDark, toggleDarkMode } = useDarkMode();

  return (
    <Button
      variant={variant}
      size={size}
      onClick={toggleDarkMode}
      className={cn('relative', className)}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      <div className="relative w-5 h-5">
        <Sun
          className={cn(
            'absolute inset-0 w-5 h-5 transition-all duration-300',
            isDark
              ? 'rotate-90 scale-0 opacity-0'
              : 'rotate-0 scale-100 opacity-100'
          )}
        />
        <Moon
          className={cn(
            'absolute inset-0 w-5 h-5 transition-all duration-300',
            isDark
              ? 'rotate-0 scale-100 opacity-100'
              : '-rotate-90 scale-0 opacity-0'
          )}
        />
      </div>
      <span className="ml-2 hidden sm:inline">
        {isDark ? 'Light' : 'Dark'}
      </span>
    </Button>
  );
};

export default ThemeToggle;
