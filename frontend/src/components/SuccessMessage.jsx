import React, { useState, useEffect } from 'react';
import { CheckCircle } from 'lucide-react';
import { useDarkMode } from '../context/DarkModeContext';

const SuccessMessage = ({ message, onDismiss, autoDismiss = true, dismissAfter = 5000, className = '' }) => {
  const { isDark } = useDarkMode();
  const [isVisible, setIsVisible] = useState(true);
  const [isFading, setIsFading] = useState(false);

  useEffect(() => {
    if (autoDismiss && message) {
      const timer = setTimeout(() => {
        setIsFading(true);
        setTimeout(() => {
          setIsVisible(false);
          if (onDismiss) {
            onDismiss();
          }
        }, 300); // Fade-out duration
      }, dismissAfter);

      return () => clearTimeout(timer);
    }
  }, [message, autoDismiss, dismissAfter, onDismiss]);

  if (!message || !isVisible) return null;

  return (
    <div
      className={`border-l-4 p-4 rounded-r-lg flex items-start gap-3 transition-opacity duration-300 ${
        isFading ? 'opacity-0' : 'opacity-100'
      } ${
        isDark
          ? 'bg-green-900/30 border-green-500'
          : 'bg-green-50 border-green-500'
      } ${className}`}
    >
      <CheckCircle
        className={`flex-shrink-0 mt-0.5 ${
          isDark ? 'text-green-400' : 'text-green-600'
        }`}
        size={20}
      />
      <div className="flex-1 min-w-0">
        <p
          className={`text-sm ${
            isDark ? 'text-green-300' : 'text-green-700'
          }`}
        >
          {message}
        </p>
      </div>
      {onDismiss && (
        <button
          onClick={() => {
            setIsFading(true);
            setTimeout(() => {
              setIsVisible(false);
              onDismiss();
            }, 300);
          }}
          className={`ml-2 flex-shrink-0 text-sm font-medium transition-colors ${
            isDark
              ? 'text-green-400 hover:text-green-300'
              : 'text-green-600 hover:text-green-700'
          }`}
        >
          ✕
        </button>
      )}
    </div>
  );
};

export default SuccessMessage;








