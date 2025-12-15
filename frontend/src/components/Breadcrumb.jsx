import React from 'react';
import { ChevronRight } from 'lucide-react';
import { useDarkMode } from '../context/DarkModeContext';

const Breadcrumb = ({ items, className = '' }) => {
  const { isDark } = useDarkMode();

  if (!items || items.length === 0) return null;

  return (
    <nav className={`flex items-center gap-2 ${className}`} aria-label="Breadcrumb">
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        const isLink = item.href && !isLast;

        return (
          <React.Fragment key={index}>
            {isLink ? (
              <a
                href={item.href}
                onClick={(e) => {
                  if (item.onClick) {
                    e.preventDefault();
                    item.onClick();
                  }
                }}
                className={`text-sm transition-colors ${
                  isDark
                    ? 'text-gray-400 hover:text-blue-400'
                    : 'text-gray-600 hover:text-blue-600'
                }`}
              >
                {item.label}
              </a>
            ) : (
              <span
                className={`text-sm ${
                  isLast
                    ? `font-bold ${
                        isDark ? 'text-gray-100' : 'text-gray-900'
                      }`
                    : isDark
                    ? 'text-gray-400'
                    : 'text-gray-600'
                }`}
              >
                {item.label}
              </span>
            )}
            {!isLast && (
              <ChevronRight
                className={`w-4 h-4 ${
                  isDark ? 'text-gray-600' : 'text-gray-400'
                }`}
              />
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};

export default Breadcrumb;








