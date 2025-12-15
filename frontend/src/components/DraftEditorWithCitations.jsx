import React, { useEffect, useRef, useState, useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useDarkMode } from '../context/DarkModeContext';
import { Loader2 } from 'lucide-react';
import CitationBadge from './CitationBadge';
import FootnotesSection from './FootnotesSection';

/**
 * DraftEditorWithCitations Component
 * 
 * Enhanced DraftEditor với inline citations và footnotes support
 * 
 * @param {Object} props
 * @param {string} props.content - Nội dung Markdown
 * @param {boolean} props.isStreaming - Trạng thái đang streaming
 * @param {Array} props.footnotes - Array of footnotes [{ number, title, url, snippet }]
 */
const DraftEditorWithCitations = ({ content = '', isStreaming = false, footnotes = [] }) => {
  const { isDark } = useDarkMode();
  const containerRef = useRef(null);
  const [displayedContent, setDisplayedContent] = useState('');
  const previousContentRef = useRef('');
  const streamIntervalRef = useRef(null);
  const pendingLinesRef = useRef([]);
  const footnotesRef = useRef(null);

  // Parse citations from content and create footnote map
  const footnoteMap = useMemo(() => {
    const map = {};
    if (Array.isArray(footnotes)) {
      footnotes.forEach((fn) => {
        map[fn.number] = fn;
      });
    }
    return map;
  }, [footnotes]);

  // Handle content updates and line-by-line streaming
  useEffect(() => {
    if (!content) {
      setDisplayedContent('');
      previousContentRef.current = '';
      pendingLinesRef.current = [];
      return;
    }

    const allLines = content.split('\n');
    const previousLines = previousContentRef.current.split('\n');
    const isNewContent = !content.startsWith(previousContentRef.current);
    
    if (isStreaming) {
      if (isNewContent) {
        setDisplayedContent('');
        previousContentRef.current = '';
        pendingLinesRef.current = allLines;
      } else {
        const newLines = allLines.slice(previousLines.length);
        if (newLines.length > 0) {
          pendingLinesRef.current = [...pendingLinesRef.current, ...newLines];
        }
      }

      if (pendingLinesRef.current.length > 0 && !streamIntervalRef.current) {
        let currentDisplayedLines = displayedContent ? displayedContent.split('\n') : [];
        
        streamIntervalRef.current = setInterval(() => {
          if (pendingLinesRef.current.length > 0) {
            const nextLine = pendingLinesRef.current.shift();
            currentDisplayedLines.push(nextLine);
            setDisplayedContent(currentDisplayedLines.join('\n'));
            
            if (containerRef.current) {
              requestAnimationFrame(() => {
                containerRef.current.scrollTop = containerRef.current.scrollHeight;
              });
            }
          } else {
            if (streamIntervalRef.current) {
              clearInterval(streamIntervalRef.current);
              streamIntervalRef.current = null;
            }
          }
        }, 150);
      }
    } else {
      clearInterval(streamIntervalRef.current);
      streamIntervalRef.current = null;
      setDisplayedContent(content);
      pendingLinesRef.current = [];
    }

    previousContentRef.current = content;

    return () => {
      if (streamIntervalRef.current) {
        clearInterval(streamIntervalRef.current);
        streamIntervalRef.current = null;
      }
    };
  }, [content, isStreaming, displayedContent]);

  // Auto-scroll to bottom when content changes during streaming
  useEffect(() => {
    if (containerRef.current && isStreaming && displayedContent) {
      const container = containerRef.current;
      requestAnimationFrame(() => {
        container.scrollTop = container.scrollHeight;
      });
    }
  }, [displayedContent, isStreaming]);

  // Parse content to replace citation markers with CitationBadge components
  const parseCitations = (text) => {
    // Match citation patterns like [1], [2], [10]
    const citationRegex = /\[(\d+)\]/g;
    const parts = [];
    let lastIndex = 0;
    let match;

    while ((match = citationRegex.exec(text)) !== null) {
      // Add text before citation
      if (match.index > lastIndex) {
        parts.push({ type: 'text', content: text.substring(lastIndex, match.index) });
      }

      // Add citation badge
      const citationNumber = parseInt(match[1], 10);
      const footnote = footnoteMap[citationNumber];
      parts.push({
        type: 'citation',
        number: citationNumber,
        snippet: footnote?.snippet || `Citation ${citationNumber}`,
      });

      lastIndex = match.index + match[0].length;
    }

    // Add remaining text
    if (lastIndex < text.length) {
      parts.push({ type: 'text', content: text.substring(lastIndex) });
    }

    return parts.length > 0 ? parts : [{ type: 'text', content: text }];
  };

  // Render text with inline citations
  const renderTextWithCitations = (text) => {
    const parts = parseCitations(text);
    return (
      <>
        {parts.map((part, index) => {
          if (part.type === 'citation') {
            return (
              <CitationBadge
                key={`citation-${part.number}-${index}`}
                number={part.number}
                snippet={part.snippet}
                onClick={() => {
                  const element = document.getElementById(`footnote-${part.number}`);
                  if (element) {
                    element.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  }
                }}
              />
            );
          }
          return <span key={`text-${index}`}>{part.content}</span>;
        })}
      </>
    );
  };

  // Scroll to footnote handler
  const scrollToFootnote = (number) => {
    const element = document.getElementById(`footnote-${number}`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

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
        {/* Render Markdown with citations */}
        {displayedContent ? (
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            className={`
              markdown-content
              ${isDark ? 'text-gray-100' : 'text-gray-900'}
            `}
            components={{
              p: ({ node, children, ...props }) => {
                // Check if paragraph contains text (not just citations)
                const text = React.Children.toArray(children).join('');
                
                // If contains citation pattern, parse it
                if (/\d+/.test(text) && /\[/.test(text)) {
                  return (
                    <p 
                      className={`
                        mb-4 leading-relaxed inline-flex flex-wrap items-center gap-1
                        ${isDark ? 'text-gray-300' : 'text-gray-700'}
                      `}
                      {...props}
                    >
                      {renderTextWithCitations(text)}
                    </p>
                  );
                }
                
                return (
                  <p 
                    className={`
                      mb-4 leading-relaxed 
                      ${isDark ? 'text-gray-300' : 'text-gray-700'}
                    `} 
                    {...props}
                  >
                    {children}
                  </p>
                );
              },
              h1: ({ node, ...props }) => (
                <h1 
                  className={`
                    text-3xl font-bold mt-6 mb-4 
                    ${isDark ? 'text-gray-100' : 'text-gray-900'}
                  `} 
                  {...props} 
                />
              ),
              h2: ({ node, ...props }) => (
                <h2 
                  className={`
                    text-2xl font-semibold mt-5 mb-3 
                    ${isDark ? 'text-gray-100' : 'text-gray-900'}
                  `} 
                  {...props} 
                />
              ),
              h3: ({ node, ...props }) => (
                <h3 
                  className={`
                    text-xl font-semibold mt-4 mb-2 
                    ${isDark ? 'text-gray-100' : 'text-gray-900'}
                  `} 
                  {...props} 
                />
              ),
              h4: ({ node, ...props }) => (
                <h4 
                  className={`
                    text-lg font-semibold mt-3 mb-2 
                    ${isDark ? 'text-gray-200' : 'text-gray-800'}
                  `} 
                  {...props} 
                />
              ),
              code: ({ node, inline, ...props }) => {
                if (inline) {
                  return (
                    <code 
                      className={`
                        px-1.5 py-0.5 rounded text-sm font-mono
                        ${isDark 
                          ? 'bg-gray-700 text-blue-300' 
                          : 'bg-gray-100 text-blue-600'
                        }
                      `} 
                      {...props} 
                    />
                  );
                }
                return (
                  <code 
                    className={`
                      block p-4 rounded-lg overflow-x-auto my-4 font-mono text-sm
                      ${isDark 
                        ? 'bg-gray-900 text-gray-100 border border-gray-700' 
                        : 'bg-gray-50 text-gray-900 border border-gray-200'
                      }
                    `} 
                    {...props} 
                  />
                );
              },
              pre: ({ node, ...props }) => (
                <pre 
                  className={`
                    mb-4 overflow-x-auto
                    ${isDark ? 'bg-gray-900' : 'bg-gray-50'}
                  `} 
                  {...props} 
                />
              ),
              blockquote: ({ node, ...props }) => (
                <blockquote 
                  className={`
                    border-l-4 pl-4 italic my-4
                    ${isDark 
                      ? 'border-gray-600 text-gray-400' 
                      : 'border-gray-300 text-gray-600'
                    }
                  `} 
                  {...props} 
                />
              ),
              ul: ({ node, ...props }) => (
                <ul 
                  className={`
                    list-disc list-inside mb-4 space-y-2
                    ${isDark ? 'text-gray-300' : 'text-gray-700'}
                  `} 
                  {...props} 
                />
              ),
              ol: ({ node, ...props }) => (
                <ol 
                  className={`
                    list-decimal list-inside mb-4 space-y-2
                    ${isDark ? 'text-gray-300' : 'text-gray-700'}
                  `} 
                  {...props} 
                />
              ),
              li: ({ node, ...props }) => (
                <li 
                  className={isDark ? 'text-gray-300' : 'text-gray-700'} 
                  {...props} 
                />
              ),
              a: ({ node, ...props }) => (
                <a 
                  className={`
                    underline transition-colors
                    ${isDark 
                      ? 'text-blue-400 hover:text-blue-300' 
                      : 'text-blue-600 hover:text-blue-700'
                    }
                  `} 
                  {...props} 
                />
              ),
              table: ({ node, ...props }) => (
                <div className="overflow-x-auto my-4">
                  <table 
                    className={`
                      min-w-full border-collapse
                      ${isDark ? 'border-gray-700' : 'border-gray-300'}
                    `} 
                    {...props} 
                  />
                </div>
              ),
              th: ({ node, ...props }) => (
                <th 
                  className={`
                    px-4 py-2 border text-left font-semibold
                    ${isDark 
                      ? 'bg-gray-700 border-gray-600 text-gray-100' 
                      : 'bg-gray-100 border-gray-300 text-gray-900'
                    }
                  `} 
                  {...props} 
                />
              ),
              td: ({ node, ...props }) => (
                <td 
                  className={`
                    px-4 py-2 border
                    ${isDark 
                      ? 'border-gray-700 text-gray-300' 
                      : 'border-gray-300 text-gray-700'
                    }
                  `} 
                  {...props} 
                />
              ),
              hr: ({ node, ...props }) => (
                <hr 
                  className={`
                    my-6
                    ${isDark ? 'border-gray-700' : 'border-gray-300'}
                  `} 
                  {...props} 
                />
              ),
              img: ({ node, ...props }) => (
                <img 
                  className="rounded-lg my-4 max-w-full h-auto" 
                  {...props} 
                />
              ),
              strong: ({ node, ...props }) => (
                <strong 
                  className={isDark ? 'text-gray-100 font-bold' : 'text-gray-900 font-bold'} 
                  {...props} 
                />
              ),
              em: ({ node, ...props }) => (
                <em className={isDark ? 'text-gray-300' : 'text-gray-700'} {...props} />
              ),
            }}
          >
            {displayedContent}
          </ReactMarkdown>
        ) : (
          !isStreaming && (
            <div className={`
              flex flex-col items-center justify-center
              text-center py-12
              ${isDark ? 'text-gray-400' : 'text-gray-500'}
            `}>
              <p>Chưa có nội dung</p>
            </div>
          )
        )}

        {/* Streaming cursor indicator */}
        {isStreaming && displayedContent && (
          <div 
            className={`
              flex items-center gap-2 mt-4 pt-4 
              border-t animate-pulse
              ${isDark ? 'border-gray-700' : 'border-gray-300'}
            `}
          >
            <Loader2 
              className={`
                w-4 h-4 animate-spin
                ${isDark ? 'text-blue-400' : 'text-blue-600'}
              `} 
            />
            <span className={`
              text-sm font-medium
              ${isDark ? 'text-gray-400' : 'text-gray-500'}
            `}>
              Đang tạo nội dung...
            </span>
          </div>
        )}

        {/* Footnotes Section */}
        {footnotes && footnotes.length > 0 && (
          <div ref={footnotesRef}>
            <FootnotesSection footnotes={footnotes} />
          </div>
        )}
      </div>

      {/* Loading overlay */}
      {isStreaming && !displayedContent && (
        <div 
          className={`
            absolute inset-0
            flex items-center justify-center
            rounded-lg
            backdrop-blur-sm z-10
            ${isDark ? 'bg-gray-800/90' : 'bg-white/90'}
          `}
        >
          <div className="flex flex-col items-center gap-3">
            <Loader2 
              className={`
                w-8 h-8 animate-spin
                ${isDark ? 'text-blue-400' : 'text-blue-600'}
              `} 
            />
            <p className={`
              text-sm font-medium
              ${isDark ? 'text-gray-300' : 'text-gray-600'}
            `}>
              Đang khởi tạo nội dung...
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default DraftEditorWithCitations;




