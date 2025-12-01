import React, { useState, useEffect, useRef } from 'react';
import { useDarkMode } from '../context/DarkModeContext';
import { FiFileText, FiClock, FiCheckCircle, FiEdit, FiAlertCircle } from 'react-icons/fi';

const ContentStats = ({ 
  content = '', 
  status = 'draft',
  className = '',
  wordsPerMinute = 200 // Average reading speed
}) => {
  const { isDark } = useDarkMode();
  const [animatedWordCount, setAnimatedWordCount] = useState(0);
  const previousWordCountRef = useRef(0);

  // Calculate word count from content
  const wordCount = content.trim() 
    ? content.trim().split(/\s+/).filter(word => word.length > 0).length 
    : 0;

  // Calculate reading time (in minutes)
  const readingTime = Math.ceil(wordCount / wordsPerMinute) || 0;

  // Animated counter effect
  useEffect(() => {
    // Initialize on first render
    if (previousWordCountRef.current === 0 && wordCount > 0) {
      setAnimatedWordCount(wordCount);
      previousWordCountRef.current = wordCount;
      return;
    }

    // Skip if no change
    if (wordCount === previousWordCountRef.current) {
      return;
    }

    const targetCount = wordCount;
    const startCount = previousWordCountRef.current || animatedWordCount;
    const difference = targetCount - startCount;
    
    // If difference is 0, no need to animate
    if (difference === 0) {
      return;
    }
    
    // If difference is small, animate quickly
    // If difference is large, animate with more steps
    const absDifference = Math.abs(difference);
    const duration = Math.min(800, Math.max(300, absDifference * 10)); // 10ms per word, max 800ms
    const steps = Math.min(60, Math.max(20, absDifference)); // More steps for larger differences
    const stepDuration = duration / steps;
    const increment = difference / steps;

    let currentStep = 0;
    const animationInterval = setInterval(() => {
      currentStep++;
      const newCount = Math.round(startCount + (increment * currentStep));
      
      // Ensure we don't overshoot
      if (difference > 0 && newCount >= targetCount) {
        setAnimatedWordCount(targetCount);
        previousWordCountRef.current = targetCount;
        clearInterval(animationInterval);
      } else if (difference < 0 && newCount <= targetCount) {
        setAnimatedWordCount(targetCount);
        previousWordCountRef.current = targetCount;
        clearInterval(animationInterval);
      } else if (currentStep >= steps) {
        setAnimatedWordCount(targetCount);
        previousWordCountRef.current = targetCount;
        clearInterval(animationInterval);
      } else {
        setAnimatedWordCount(newCount);
      }
    }, stepDuration);

    return () => {
      clearInterval(animationInterval);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wordCount]);

  // Status configuration
  const statusConfig = {
    draft: {
      label: 'Bản nháp',
      color: isDark ? 'bg-yellow-900/30 text-yellow-400 border-yellow-700' : 'bg-yellow-50 text-yellow-700 border-yellow-200',
      icon: FiEdit,
    },
    published: {
      label: 'Đã xuất bản',
      color: isDark ? 'bg-green-900/30 text-green-400 border-green-700' : 'bg-green-50 text-green-700 border-green-200',
      icon: FiCheckCircle,
    },
    pending_review: {
      label: 'Chờ duyệt',
      color: isDark ? 'bg-blue-900/30 text-blue-400 border-blue-700' : 'bg-blue-50 text-blue-700 border-blue-200',
      icon: FiAlertCircle,
    },
    approved: {
      label: 'Đã duyệt',
      color: isDark ? 'bg-green-900/30 text-green-400 border-green-700' : 'bg-green-50 text-green-700 border-green-200',
      icon: FiCheckCircle,
    },
    rejected: {
      label: 'Đã từ chối',
      color: isDark ? 'bg-red-900/30 text-red-400 border-red-700' : 'bg-red-50 text-red-700 border-red-200',
      icon: FiAlertCircle,
    },
  };

  const currentStatus = statusConfig[status] || statusConfig.draft;
  const StatusIcon = currentStatus.icon;

  return (
    <div
      className={`
        sticky
        top-0
        z-30
        flex
        items-center
        gap-3
        p-4
        rounded-lg
        border
        transition-all
        duration-300
        backdrop-blur-sm
        ${isDark 
          ? 'bg-gray-800/95 border-gray-700 shadow-lg' 
          : 'bg-white/95 border-gray-200 shadow-md'
        }
        ${className}
      `}
    >
      {/* Word Count Badge */}
      <div
        className={`
          flex
          items-center
          gap-2
          px-3
          py-1.5
          rounded-lg
          border
          transition-all
          duration-200
          ${isDark 
            ? 'bg-gray-700/50 border-gray-600 text-gray-200' 
            : 'bg-gray-50 border-gray-200 text-gray-700'
          }
        `}
      >
        <FiFileText className="w-4 h-4 flex-shrink-0" />
        <span className="text-xs font-medium">Từ:</span>
        <span 
          className={`
            font-bold
            text-sm
            transition-all
            duration-200
            inline-block
            ${isDark ? 'text-blue-400' : 'text-blue-600'}
          `}
          style={{
            transform: wordCount !== previousWordCountRef.current ? 'scale(1.15)' : 'scale(1)',
            transition: 'transform 0.2s ease-out',
          }}
        >
          {animatedWordCount.toLocaleString()}
        </span>
      </div>

      {/* Reading Time Badge */}
      <div
        className={`
          flex
          items-center
          gap-2
          px-3
          py-1.5
          rounded-lg
          border
          transition-colors
          ${isDark 
            ? 'bg-gray-700/50 border-gray-600 text-gray-200' 
            : 'bg-gray-50 border-gray-200 text-gray-700'
          }
        `}
      >
        <FiClock className="w-4 h-4 flex-shrink-0" />
        <span className="text-xs font-medium">Đọc:</span>
        <span className={`font-semibold text-sm ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
          {readingTime} {readingTime === 1 ? 'phút' : 'phút'}
        </span>
      </div>

      {/* Status Badge */}
      <div
        className={`
          flex
          items-center
          gap-2
          px-3
          py-1.5
          rounded-lg
          border
          transition-all
          duration-200
          ${currentStatus.color}
        `}
      >
        <StatusIcon className="w-4 h-4 flex-shrink-0" />
        <span className="text-xs font-semibold">
          {currentStatus.label}
        </span>
      </div>
    </div>
  );
};

export default ContentStats;

