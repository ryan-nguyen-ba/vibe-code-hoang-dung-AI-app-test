import React, { useState } from 'react';
import { cn } from '../../lib/utils';

const Tooltip = ({ children, content, delay = 0 }) => {
  const [isVisible, setIsVisible] = useState(false);
  const timeoutRef = React.useRef(null);

  const showTooltip = () => {
    timeoutRef.current = setTimeout(() => {
      setIsVisible(true);
    }, delay);
  };

  const hideTooltip = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setIsVisible(false);
  };

  React.useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return (
    <div
      className="relative inline-block"
      onMouseEnter={showTooltip}
      onMouseLeave={hideTooltip}
    >
      {children}
      {isVisible && content && (
        <div
          className={cn(
            'absolute z-50 px-3 py-1.5 text-sm rounded-md shadow-md',
            'bg-gray-900 text-white dark:bg-gray-100 dark:text-gray-900',
            'pointer-events-none whitespace-nowrap',
            'bottom-full left-1/2 transform -translate-x-1/2 mb-2'
          )}
        >
          {content}
          <div
            className={cn(
              'absolute top-full left-1/2 transform -translate-x-1/2 -mt-1',
              'border-4 border-transparent border-t-gray-900 dark:border-t-gray-100'
            )}
          />
        </div>
      )}
    </div>
  );
};

export default Tooltip;




