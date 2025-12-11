const tiktoken = require('js-tiktoken');

/**
 * Token-based Text Chunker
 * Chia nhỏ văn bản dựa trên số lượng token với overlap
 * Sử dụng tiktoken để đếm token chính xác
 */

let encoder = null;

/**
 * Initialize tiktoken encoder
 */
function initializeEncoder() {
  if (encoder) return encoder;
  
  try {
    encoder = tiktoken.encodingForModel('gpt-3.5-turbo') || tiktoken.getEncoding('cl100k_base');
    console.log('✅ Token encoder initialized successfully');
    return encoder;
  } catch (error) {
    console.warn('⚠️  Failed to initialize tiktoken:', error.message);
    try {
      encoder = tiktoken.getEncoding('cl100k_base');
      console.log('✅ Token encoder initialized with cl100k_base');
      return encoder;
    } catch (fallbackError) {
      console.warn('⚠️  Failed to initialize tiktoken encoder, using fallback');
      return null;
    }
  }
}

/**
 * Count tokens in text using tiktoken
 * @param {string} text - Text to count tokens
 * @returns {number} - Number of tokens
 */
function countTokens(text) {
  if (!text || text.trim().length === 0) {
    return 0;
  }

  const enc = initializeEncoder();
  
  if (enc) {
    try {
      return enc.encode(text).length;
    } catch (error) {
      console.warn('Error counting tokens:', error.message);
      // Fallback: estimate ~4 characters per token
      return Math.ceil(text.length / 4);
    }
  }

  // Fallback: estimate tokens (roughly 4 characters per token)
  return Math.ceil(text.length / 4);
}

/**
 * Chunk text based on token count
 * Mỗi chunk khoảng maxTokens token, có overlapTokens token overlap
 * 
 * @param {string} text - Text to chunk
 * @param {Object} options - Chunking options
 * @param {number} options.maxTokens - Số token tối đa mỗi chunk (default: 800)
 * @param {number} options.overlapTokens - Số token overlap giữa các chunks (default: 50)
 * @returns {Array} - Array of chunks with metadata { text, start_index, end_index, token_count }
 */
function chunkTextByTokens(text, options = {}) {
  const {
    maxTokens = 800,
    overlapTokens = 50,
  } = options;

  if (!text || text.trim().length === 0) {
    return [];
  }

  const enc = initializeEncoder();
  
  // If encoder is not available, use character-based fallback
  if (!enc) {
    console.warn('⚠️  tiktoken encoder not available, using character-based chunking');
    return chunkTextByCharacters(text, { maxTokens, overlapTokens });
  }

  // Encode entire text to tokens
  let tokens;
  try {
    tokens = enc.encode(text);
  } catch (error) {
    console.warn('Error encoding text to tokens:', error.message);
    return chunkTextByCharacters(text, { maxTokens, overlapTokens });
  }

  if (tokens.length === 0) {
    return [];
  }

  // If text is shorter than maxTokens, return single chunk
  if (tokens.length <= maxTokens) {
    return [{
      text: text.trim(),
      start_index: 0,
      end_index: text.length,
      token_count: tokens.length,
    }];
  }

  const chunks = [];
  let currentTokenIndex = 0;
  const totalTokens = tokens.length;

  while (currentTokenIndex < totalTokens) {
    // Determine chunk end position (maxTokens tokens per chunk)
    const chunkEndTokenIndex = Math.min(currentTokenIndex + maxTokens, totalTokens);
    
    // Extract tokens for this chunk
    const chunkTokens = tokens.slice(currentTokenIndex, chunkEndTokenIndex);
    
    // Decode tokens back to text
    let chunkText;
    try {
      chunkText = enc.decode(chunkTokens);
    } catch (error) {
      console.warn('Error decoding tokens:', error.message);
      // Fallback: estimate position
      const estimatedStart = Math.floor((currentTokenIndex / totalTokens) * text.length);
      const estimatedEnd = Math.floor((chunkEndTokenIndex / totalTokens) * text.length);
      chunkText = text.substring(estimatedStart, estimatedEnd);
    }

    // Find actual start and end indices in original text
    let startIndex = 0;
    
    // For first chunk, start at beginning
    if (chunks.length === 0) {
      startIndex = 0;
    } else {
      // For subsequent chunks, try to find overlap position
      // Start searching from a position that should include the overlap
      const lastChunk = chunks[chunks.length - 1];
      const estimatedOverlapStart = Math.max(0, lastChunk.end_index - overlapTokens * 10);
      
      // Find where this chunk text starts in the original text
      const foundIndex = text.indexOf(chunkText, estimatedOverlapStart);
      if (foundIndex !== -1) {
        startIndex = foundIndex;
      } else {
        // If not found, estimate based on token ratio
        startIndex = Math.floor((currentTokenIndex / totalTokens) * text.length);
      }
    }
    
    const endIndex = startIndex + chunkText.length;

    if (chunkText.trim().length > 0) {
      chunks.push({
        text: chunkText.trim(),
        start_index: startIndex,
        end_index: endIndex,
        token_count: chunkTokens.length,
      });
    }

    // Move to next chunk with overlap
    if (chunkEndTokenIndex >= totalTokens) break;
    
    // Calculate next start position: go back overlapTokens from chunk end
    // This ensures we have overlap between chunks
    currentTokenIndex = Math.max(chunkEndTokenIndex - overlapTokens, currentTokenIndex + 1);
    
    // Safety check: ensure we're making progress
    if (currentTokenIndex >= chunkEndTokenIndex) {
      currentTokenIndex = chunkEndTokenIndex;
    }
  }

  return chunks;
}

/**
 * Fallback: Character-based chunking (when token encoding fails)
 */
function chunkTextByCharacters(text, options = {}) {
  const {
    maxTokens = 800,
    overlapTokens = 50,
  } = options;

  // Estimate: ~4 characters per token
  const maxChars = maxTokens * 4;
  const overlapChars = overlapTokens * 4;

  const chunks = [];
  let currentIndex = 0;
  const textLength = text.length;

  while (currentIndex < textLength) {
    const chunkEnd = Math.min(currentIndex + maxChars, textLength);
    const chunkText = text.substring(currentIndex, chunkEnd).trim();

    if (chunkText.length > 0) {
      const tokenCount = countTokens(chunkText);
      chunks.push({
        text: chunkText,
        start_index: currentIndex,
        end_index: chunkEnd,
        token_count: tokenCount,
      });
    }

    // Move to next chunk with overlap
    currentIndex = Math.max(chunkEnd - overlapChars, currentIndex + 1);
    if (currentIndex >= textLength) break;
  }

  return chunks;
}

module.exports = {
  chunkTextByTokens,
  countTokens,
};
