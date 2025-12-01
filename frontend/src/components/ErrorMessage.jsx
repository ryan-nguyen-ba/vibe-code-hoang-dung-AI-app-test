import React from 'react';
import { AlertCircle } from 'lucide-react';
import { useDarkMode } from '../context/DarkModeContext';

const ErrorMessage = ({ message, onRetry, className = '' }) => {
  const { isDark } = useDarkMode();

  if (!message) return null;

  return (
    <div
      className={`border-l-4 p-4 rounded-r-lg flex items-start gap-3 ${
        isDark
          ? 'bg-red-900/30 border-red-500'
          : 'bg-red-50 border-red-500'
      } ${className}`}
    >
      <AlertCircle
        className={`flex-shrink-0 mt-0.5 ${
          isDark ? 'text-red-400' : 'text-red-600'
        }`}
        size={20}
      />
      <div className="flex-1 min-w-0">
        <p
          className={`text-sm ${
            isDark ? 'text-red-300' : 'text-red-700'
          }`}
        >
          {message}
        </p>
        {onRetry && (
          <button
            onClick={onRetry}
            className={`mt-3 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              isDark
                ? 'bg-red-800 text-red-100 hover:bg-red-700'
                : 'bg-red-600 text-white hover:bg-red-700'
            }`}
          >
            Thử lại
          </button>
        )}
      </div>
    </div>
  );
};

export default ErrorMessage;





