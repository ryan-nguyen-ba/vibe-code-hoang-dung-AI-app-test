import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from './ui/accordion';
import { useDarkMode } from '../context/DarkModeContext';

/**
 * FootnotesSection Component
 * 
 * Hiển thị footnotes với Accordion và copy button
 * 
 * @param {Object} props
 * @param {Array} props.footnotes - Array of footnote objects [{ number, title, url, snippet }]
 */
const FootnotesSection = ({ footnotes = [] }) => {
  const { isDark } = useDarkMode();
  const [copiedId, setCopiedId] = useState(null);

  const handleCopyUrl = async (url, footnoteId) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(footnoteId);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (error) {
      console.error('Failed to copy URL:', error);
    }
  };

  const scrollToCitation = (number) => {
    // This will be handled by parent component
    const element = document.getElementById(`citation-${number}`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  if (!footnotes || footnotes.length === 0) {
    return null;
  }

  return (
    <div className={`mt-8 ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
      <h2 className={`text-2xl font-bold mb-4 ${isDark ? 'text-white' : 'text-gray-900'}`}>
        Footnotes
      </h2>
      <Accordion type="multiple" className="space-y-2">
        {footnotes.map((footnote) => (
          <AccordionItem
            key={footnote.number}
            value={`footnote-${footnote.number}`}
            className={`
              border rounded-lg
              ${isDark ? 'border-gray-700' : 'border-gray-200'}
            `}
          >
            <AccordionTrigger
              className={`
                px-4 hover:no-underline
                ${isDark ? 'text-gray-100' : 'text-gray-900'}
              `}
            >
              <span className="font-semibold">
                [{footnote.number}] {footnote.title || 'Citation ' + footnote.number}
              </span>
            </AccordionTrigger>
            <AccordionContent className={`px-4 pb-4 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
              <div className="space-y-3">
                {/* URL */}
                <div className="flex items-center justify-between gap-2">
                  <a
                    href={footnote.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`
                      text-sm truncate hover:underline flex-1
                      ${isDark ? 'text-blue-400' : 'text-blue-600'}
                    `}
                  >
                    {footnote.url}
                  </a>
                  <button
                    onClick={() => handleCopyUrl(footnote.url, footnote.number)}
                    className={`
                      p-2 rounded-lg transition-colors
                      ${isDark
                        ? 'hover:bg-gray-700 text-gray-300'
                        : 'hover:bg-gray-100 text-gray-600'
                      }
                    `}
                    title="Copy URL"
                  >
                    {copiedId === footnote.number ? (
                      <Check className="w-4 h-4 text-green-500" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>

                {/* Snippet */}
                {footnote.snippet && (
                  <div
                    className={`
                      p-3 rounded-lg text-sm
                      ${isDark ? 'bg-gray-700/50 text-gray-300' : 'bg-gray-50 text-gray-700'}
                    `}
                  >
                    {footnote.snippet}
                  </div>
                )}
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
};

export default FootnotesSection;




