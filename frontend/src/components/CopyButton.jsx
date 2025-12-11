import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { toast } from 'sonner';
import { useDarkMode } from '../context/DarkModeContext';
import { cn } from '../lib/utils';

const CopyButton = ({ 
  content = '', 
  label = 'Copy', 
  variant = 'default',
  size = 'default',
  className = '' 
}) => {
  const { isDark } = useDarkMode();
  const [isCopied, setIsCopied] = useState(false);

  const handleCopy = async () => {
    if (!content) {
      toast.error('No content to copy!');
      return;
    }

    try {
      await navigator.clipboard.writeText(content);
      setIsCopied(true);
      toast.success('Copied to clipboard!', {
        duration: 2000,
        icon: '✅',
      });

      // Reset icon after 2 seconds
      setTimeout(() => {
        setIsCopied(false);
      }, 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
      toast.error('Failed to copy. Please try again.');
    }
  };

  const sizeClasses = {
    sm: 'px-3 py-1.5 text-xs',
    default: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base',
  };

  const variantClasses = {
    default: isDark
      ? 'bg-blue-600 hover:bg-blue-700 text-white'
      : 'bg-blue-600 hover:bg-blue-700 text-white',
    outline: isDark
      ? 'border border-gray-600 hover:bg-gray-700 text-gray-200'
      : 'border border-gray-300 hover:bg-gray-50 text-gray-700',
    ghost: isDark
      ? 'hover:bg-gray-700 text-gray-300'
      : 'hover:bg-gray-100 text-gray-600',
  };

  return (
    <button
      onClick={handleCopy}
      disabled={!content}
      className={cn(
        'flex items-center gap-2 rounded-lg font-medium transition-all duration-200',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2',
        isDark && 'focus:ring-offset-gray-900',
        sizeClasses[size],
        variantClasses[variant],
        isCopied && 'scale-95',
        className
      )}
    >
      {isCopied ? (
        <>
          <Check 
            className={cn(
              'w-4 h-4 animate-in zoom-in-50 duration-200',
              'text-green-500'
            )} 
          />
          <span>Copied!</span>
        </>
      ) : (
        <>
          <Copy className="w-4 h-4" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
};

export default CopyButton;
