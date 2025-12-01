import React, { useState, useEffect, useRef } from 'react';
import { useDarkMode } from '../context/DarkModeContext';

const StreamingDisplay = ({ 
  text = '', 
  speed = 30, // milliseconds per character
  className = '',
  maxHeight = '400px',
  onComplete = null
}) => {
  const { isDark } = useDarkMode();
  const [displayedText, setDisplayedText] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const containerRef = useRef(null);
  const previousTextRef = useRef('');
  const displayedTextRef = useRef('');
  const intervalRef = useRef(null);

  // Update displayedTextRef when displayedText changes
  useEffect(() => {
    displayedTextRef.current = displayedText;
  }, [displayedText]);

  // Streaming animation effect
  useEffect(() => {
    // Clear any existing interval
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    // If no text, clear display
    if (!text) {
      setDisplayedText('');
      setIsStreaming(false);
      previousTextRef.current = '';
      displayedTextRef.current = '';
      return;
    }

    // If text hasn't changed, don't restart
    if (text === previousTextRef.current) {
      return;
    }

    // If text is completely new or shorter, reset
    if (!text.startsWith(previousTextRef.current) || text.length < previousTextRef.current.length) {
      setDisplayedText('');
      displayedTextRef.current = '';
      previousTextRef.current = '';
    }

    // Start streaming from current position
    setIsStreaming(true);
    let currentIndex = displayedTextRef.current.length;
    const targetText = text;

    intervalRef.current = setInterval(() => {
      if (currentIndex < targetText.length) {
        currentIndex++;
        const newText = targetText.substring(0, currentIndex);
        setDisplayedText(newText);
        displayedTextRef.current = newText;
      } else {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
        setIsStreaming(false);
        previousTextRef.current = text;
        if (onComplete) {
          onComplete();
        }
      }
    }, speed);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [text, speed, onComplete]);

  // Auto-scroll to bottom when content changes
  useEffect(() => {
    if (containerRef.current) {
      const container = containerRef.current;
      // Use requestAnimationFrame for smooth scrolling
      requestAnimationFrame(() => {
        container.scrollTop = container.scrollHeight;
      });
    }
  }, [displayedText]);

  return (
    <div
      ref={containerRef}
      className={`
        relative
        overflow-y-auto
        rounded-lg
        p-4
        font-mono
        text-sm
        leading-relaxed
        whitespace-pre-wrap
        break-words
        transition-colors
        streaming-display-container
        ${isDark 
          ? 'bg-gray-800 text-gray-100 border border-gray-700' 
          : 'bg-gray-50 text-gray-900 border border-gray-200'
        }
        ${className}
      `}
      style={{ maxHeight }}
    >
      {/* Displayed text */}
      <span>{displayedText}</span>
      
      {/* Blinking cursor */}
      {isStreaming && (
        <span
          className={`
            inline-block
            w-0.5
            h-4
            ml-1
            align-middle
            streaming-cursor
            ${isDark ? 'bg-blue-400' : 'bg-blue-600'}
          `}
        />
      )}
    </div>
  );
};

export default StreamingDisplay;

