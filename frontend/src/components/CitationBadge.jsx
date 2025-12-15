import React from 'react';
import { Badge } from './ui/badge';
import Tooltip from './ui/tooltip';
import { useDarkMode } from '../context/DarkModeContext';

/**
 * CitationBadge Component
 * 
 * Hiển thị citation badge [1], [2] với tooltip và click handler
 * 
 * @param {Object} props
 * @param {number} props.number - Citation number
 * @param {string} props.snippet - Source snippet to show in tooltip
 * @param {Function} props.onClick - Callback when clicked (scroll to footnote)
 */
const CitationBadge = ({ number, snippet, onClick }) => {
  const { isDark } = useDarkMode();

  const handleClick = (e) => {
    e.preventDefault();
    if (onClick) {
      onClick(number);
    }
  };

  return (
    <Tooltip content={snippet || `Citation ${number}`}>
      <Badge
        variant="outline"
        onClick={handleClick}
        className={`
          cursor-pointer hover:scale-110 transition-transform
          ${isDark
            ? 'border-blue-600 text-blue-400 hover:bg-blue-900/30'
            : 'border-blue-600 text-blue-600 hover:bg-blue-50'
          }
        `}
      >
        [{number}]
      </Badge>
    </Tooltip>
  );
};

export default CitationBadge;




