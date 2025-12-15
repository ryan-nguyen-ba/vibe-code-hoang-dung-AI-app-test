/**
 * Citation Parser Utilities
 * Parse citations from markdown content and replace with components
 */

/**
 * Parse citations from text
 * @param {string} text - Text to parse
 * @returns {Array} Array of citation matches with positions
 */
export function parseCitations(text) {
  const citationRegex = /\[(\d+)\]/g;
  const citations = [];
  let match;

  while ((match = citationRegex.exec(text)) !== null) {
    citations.push({
      number: parseInt(match[1], 10),
      start: match.index,
      end: match.index + match[0].length,
      original: match[0],
    });
  }

  return citations;
}

/**
 * Replace citations in text with placeholder for React rendering
 * @param {string} text - Text to process
 * @returns {Array} Array of text parts and citation markers
 */
export function processCitationsForRender(text) {
  const citations = parseCitations(text);
  
  if (citations.length === 0) {
    return [{ type: 'text', content: text }];
  }

  const parts = [];
  let lastIndex = 0;

  citations.forEach((citation) => {
    // Add text before citation
    if (citation.start > lastIndex) {
      parts.push({
        type: 'text',
        content: text.substring(lastIndex, citation.start),
      });
    }

    // Add citation marker
    parts.push({
      type: 'citation',
      number: citation.number,
      original: citation.original,
    });

    lastIndex = citation.end;
  });

  // Add remaining text
  if (lastIndex < text.length) {
    parts.push({
      type: 'text',
      content: text.substring(lastIndex),
    });
  }

  return parts;
}

/**
 * Extract footnotes from content or provided array
 * @param {string} content - Markdown content
 * @param {Array} providedFootnotes - Optional provided footnotes array
 * @returns {Array} Array of footnote objects
 */
export function extractFootnotes(content, providedFootnotes = []) {
  // If footnotes provided, use them
  if (providedFootnotes && providedFootnotes.length > 0) {
    return providedFootnotes;
  }

  // Otherwise, extract from content
  const citations = parseCitations(content);
  const uniqueCitations = [...new Set(citations.map(c => c.number))].sort((a, b) => a - b);

  return uniqueCitations.map((number) => ({
    number,
    title: `Citation ${number}`,
    url: '',
    snippet: '',
  }));
}




