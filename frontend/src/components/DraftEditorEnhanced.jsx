import React, { useEffect, useRef, useState, useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import { useDarkMode } from '../context/DarkModeContext';
import { Loader2 } from 'lucide-react';
import CitationBadge from './CitationBadge';
import FootnotesSection from './FootnotesSection';

/**
 * DraftEditorEnhanced Component
 * 
 * Enhanced DraftEditor với inline citations và footnotes support
 * 
 * @param {Object} props
 * @param {string} props.content - Nội dung Markdown
 * @param {boolean} props.isStreaming - Trạng thái đang streaming
 * @param {Array} props.footnotes - Array of footnotes [{ number, title, url, snippet }]
 */
const DraftEditorEnhanced = ({ content = '', isStreaming = false, footnotes = [] }) => {
  const { isDark } = useDarkMode();
  const containerRef = useRef(null);
  const [displayedContent, setDisplayedContent] = useState('');
  const previousContentRef = useRef('');

  // Create footnote map for quick lookup
  const footnoteMap = useMemo(() => {
    const map = {};
    if (Array.isArray(footnotes)) {
      footnotes.forEach((fn) => {
        map[fn.number] = fn;
      });
    }
    return map;
  }, [footnotes]);

  // Process content to replace citations with HTML that we can customize
  const processedContent = useMemo(() => {
    if (!displayedContent) return '';

    // Replace citation patterns [1], [2] with HTML spans that we can style
    return displayedContent.replace(/\[(\d+)\]/g, (match, number) => {
      const num = parseInt(number, 10);
      const footnote = footnoteMap[num];
      const snippet = footnote?.snippet || `Citation ${number}`;
      return `<span class="citation-badge-wrapper" data-citation="${num}" data-snippet="${snippet.replace(/"/g, '&quot;')}">${match}</span>`;
    });
  }, [displayedContent, footnoteMap]);

  // Handle content updates and line-by-line streaming
  useEffect(() => {
    if (!content) {
      setDisplayedContent('');
      previousContentRef.current = '';
      return;
    }

    const allLines = content.split('\n');
    const previousLines = previousContentRef.current.split('\n');
    const isNewContent = !content.startsWith(previousContentRef.current);
    
    if (isStreaming) {
      if (isNewContent) {
        setDisplayedContent('');
        previousContentRef.current = '';
      }
      
      // When streaming, display content line by line with delay
      const newLines = allLines.slice(previousLines.length);
      if (newLines.length > 0) {
        let currentIndex = 0;
        const streamInterval = setInterval(() => {
          if (currentIndex < newLines.length) {
            setDisplayedContent((prev) => {
              const newContent = prev ? prev + '\n' + newLines[currentIndex] : newLines[currentIndex];
              return newContent;
            });
            currentIndex++;
          } else {
            clearInterval(streamInterval);
          }
        }, 150);
        
        return () => clearInterval(streamInterval);
      }
    } else {
      setDisplayedContent(content);
    }

    previousContentRef.current = content;
  }, [content, isStreaming]);

  // Auto-scroll and attach citation click handlers
  useEffect(() => {
    if (containerRef.current) {
      // Auto-scroll during streaming
      if (isStreaming) {
        requestAnimationFrame(() => {
          containerRef.current.scrollTop = containerRef.current.scrollHeight;
        });
      }

      // Attach click handlers to citation badges
      const citationBadges = containerRef.current.querySelectorAll('.citation-badge-wrapper');
      citationBadges.forEach((badge) => {
        badge.style.cursor = 'pointer';
        badge.addEventListener('click', (e) => {
          e.preventDefault();
          const citationNum = badge.getAttribute('data-citation');
          const footnoteElement = document.getElementById(`footnote-${citationNum}`);
          if (footnoteElement) {
            footnoteElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        });
      });
    }
  }, [processedContent, isStreaming]);

  return (
    <div className="relative w-full h-full flex flex-col">
      {/* Container for markdown content */}
      <div
        ref={containerRef}
        className={`
          flex-1
          overflow-y-auto
          rounded-lg
          p-6
          prose
          prose-sm
          md:prose-base
          lg:prose-lg
          max-w-none
          transition-colors
          duration-200
          scroll-smooth
          ${isDark 
            ? 'bg-gray-800 border border-gray-700 prose-invert' 
            : 'bg-white border border-gray-200'
          }
        `}
      >
        {/* Render Markdown */}
        {processedContent ? (
          <>
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              rehypePlugins={[rehypeRaw]}
              className={`
                markdown-content
                ${isDark ? 'text-gray-100' : 'text-gray-900'}
              `}
              components={{
                // Custom styles for markdown elements
                h1: ({ node, ...props }) => (
                  <h1 className={`text-3xl font-bold mt-6 mb-4 ${isDark ? 'text-gray-100' : 'text-gray-900'}`} {...props} />
                ),
                h2: ({ node, ...props }) => (
                  <h2 className={`text-2xl font-semibold mt-5 mb-3 ${isDark ? 'text-gray-100' : 'text-gray-900'}`} {...props} />
                ),
                h3: ({ node, ...props }) => (
                  <h3 className={`text-xl font-semibold mt-4 mb-2 ${isDark ? 'text-gray-100' : 'text-gray-900'}`} {...props} />
                ),
                h4: ({ node, ...props }) => (
                  <h4 className={`text-lg font-semibold mt-3 mb-2 ${isDark ? 'text-gray-200' : 'text-gray-800'}`} {...props} />
                ),
                p: ({ node, children, ...props }) => (
                  <p className={`mb-4 leading-relaxed ${isDark ? 'text-gray-300' : 'text-gray-700'}`} {...props}>
                    {children}
                  </p>
                ),
                code: ({ node, inline, ...props }) => {
                  if (inline) {
                    return (
                      <code className={`px-1.5 py-0.5 rounded text-sm font-mono ${
                        isDark ? 'bg-gray-700 text-blue-300' : 'bg-gray-100 text-blue-600'
                      }`} {...props} />
                    );
                  }
                  return (
                    <code className={`block p-4 rounded-lg overflow-x-auto my-4 font-mono text-sm ${
                      isDark ? 'bg-gray-900 text-gray-100 border border-gray-700' : 'bg-gray-50 text-gray-900 border border-gray-200'
                    }`} {...props} />
                  );
                },
                pre: ({ node, ...props }) => (
                  <pre className={`mb-4 overflow-x-auto ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`} {...props} />
                ),
                blockquote: ({ node, ...props }) => (
                  <blockquote className={`border-l-4 pl-4 italic my-4 ${
                    isDark ? 'border-gray-600 text-gray-400' : 'border-gray-300 text-gray-600'
                  }`} {...props} />
                ),
                ul: ({ node, ...props }) => (
                  <ul className={`list-disc list-inside mb-4 space-y-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`} {...props} />
                ),
                ol: ({ node, ...props }) => (
                  <ol className={`list-decimal list-inside mb-4 space-y-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`} {...props} />
                ),
                li: ({ node, ...props }) => (
                  <li className={isDark ? 'text-gray-300' : 'text-gray-700'} {...props} />
                ),
                a: ({ node, ...props }) => (
                  <a className={`underline transition-colors ${
                    isDark ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-700'
                  }`} {...props} />
                ),
                strong: ({ node, ...props }) => (
                  <strong className={isDark ? 'text-gray-100 font-bold' : 'text-gray-900 font-bold'} {...props} />
                ),
                em: ({ node, ...props }) => (
                  <em className={isDark ? 'text-gray-300' : 'text-gray-700'} {...props} />
                ),
              }}
            >
              {processedContent}
            </ReactMarkdown>

            {/* Replace citation spans with CitationBadge components */}
            <style>{`
              .citation-badge-wrapper {
                display: inline-flex;
                margin: 0 2px;
              }
            `}</style>
          </>
        ) : (
          !isStreaming && (
            <div className={`flex flex-col items-center justify-center text-center py-12 ${
              isDark ? 'text-gray-400' : 'text-gray-500'
            }`}>
              <p>Chưa có nội dung</p>
            </div>
          )
        )}

        {/* Streaming cursor indicator */}
        {isStreaming && displayedContent && (
          <div className={`flex items-center gap-2 mt-4 pt-4 border-t animate-pulse ${
            isDark ? 'border-gray-700' : 'border-gray-300'
          }`}>
            <Loader2 className={`w-4 h-4 animate-spin ${isDark ? 'text-blue-400' : 'text-blue-600'}`} />
            <span className={`text-sm font-medium ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
              Đang tạo nội dung...
            </span>
          </div>
        )}

        {/* Footnotes Section */}
        {footnotes && footnotes.length > 0 && (
          <div className="mt-8">
            <FootnotesSection footnotes={footnotes} />
          </div>
        )}
      </div>

      {/* Loading overlay */}
      {isStreaming && !displayedContent && (
        <div className={`absolute inset-0 flex items-center justify-center rounded-lg backdrop-blur-sm z-10 ${
          isDark ? 'bg-gray-800/90' : 'bg-white/90'
        }`}>
          <div className="flex flex-col items-center gap-3">
            <Loader2 className={`w-8 h-8 animate-spin ${isDark ? 'text-blue-400' : 'text-blue-600'}`} />
            <p className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
              Đang khởi tạo nội dung...
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default DraftEditorEnhanced;




