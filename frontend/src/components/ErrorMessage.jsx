import React from 'react';
import { AlertCircle } from 'lucide-react';
import { useDarkMode } from '../context/DarkModeContext';

const ErrorMessage = ({ message, onDismiss, onRetry, className = '' }) => {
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
        <div className="flex items-start justify-between gap-2">
          <p
            className={`text-sm flex-1 ${
              isDark ? 'text-red-300' : 'text-red-700'
            }`}
          >
            {message}
          </p>
          {onDismiss && (
            <button
              onClick={onDismiss}
              className={`flex-shrink-0 p-1 rounded transition-colors ${
                isDark
                  ? 'hover:bg-red-800/50 text-red-300'
                  : 'hover:bg-red-100 text-red-700'
              }`}
              aria-label="Dismiss"
            >
              ✕
            </button>
          )}
        </div>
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







