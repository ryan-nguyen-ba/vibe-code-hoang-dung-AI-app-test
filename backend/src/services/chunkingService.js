const tiktoken = require('js-tiktoken');

/**
 * Chunking Service
 * Chia nhỏ văn bản thành các chunks để tạo embeddings
 */
class ChunkingService {
  constructor() {
    // Initialize tiktoken encoder (using cl100k_base which is compatible with GPT-3.5/4)
    try {
      // Try to get encoding for model, fallback to cl100k_base
      this.encoder = tiktoken.encodingForModel('gpt-3.5-turbo') || tiktoken.getEncoding('cl100k_base');
    } catch (error) {
      try {
        // Fallback to cl100k_base directly
        this.encoder = tiktoken.getEncoding('cl100k_base');
      } catch (fallbackError) {
        console.warn('⚠️  Failed to initialize tiktoken, using fallback token counting');
        this.encoder = null;
      }
    }
  }

  /**
   * Count tokens in text
   * @param {string} text - Text to count tokens
   * @returns {number} - Number of tokens
   */
  countTokens(text) {
    if (!text || text.trim().length === 0) {
      return 0;
    }

    if (this.encoder) {
      try {
        return this.encoder.encode(text).length;
      } catch (error) {
        console.warn('Error counting tokens with tiktoken:', error);
        // Fallback to character-based estimation
        return Math.ceil(text.length / 4); // Rough estimate: ~4 chars per token
      }
    }

    // Fallback: estimate tokens (roughly 4 characters per token for English/Vietnamese)
    return Math.ceil(text.length / 4);
  }

  /**
   * Chunk text based on token count
   * @param {string} text - Text to chunk
   * @param {Object} options - Chunking options
   * @returns {Array} - Array of chunks with metadata
   */
  chunkByTokens(text, options = {}) {
    const {
      maxTokens = 800, // Số token tối đa mỗi chunk
      overlapTokens = 50, // Số token overlap giữa các chunks
      preserveSentences = true, // Cố gắng giữ nguyên câu
    } = options;

    if (!text || text.trim().length === 0) {
      return [];
    }

    // If encoder is not available, fallback to character-based chunking
    if (!this.encoder) {
      console.warn('⚠️  tiktoken encoder not available, using character-based chunking');
      const chunks = this.chunkText(text, {
        chunkSize: maxTokens * 4, // Rough estimate: 4 chars per token
        chunkOverlap: overlapTokens * 4,
        preserveSentences: preserveSentences,
      });
      return chunks.map(chunk => ({
        ...chunk,
        token_count: this.countTokens(chunk.text),
      }));
    }

    const chunks = [];
    let currentIndex = 0;
    const textLength = text.length;

    while (currentIndex < textLength) {
      // Binary search approach to find chunk end based on token count
      let low = currentIndex;
      let high = textLength;
      let bestEnd = currentIndex;
      let bestTokenCount = 0;

      // Binary search for the best chunk end position
      while (low < high) {
        const mid = Math.floor((low + high) / 2);
        const candidateText = text.substring(currentIndex, mid);
        const tokenCount = this.countTokens(candidateText);

        if (tokenCount <= maxTokens) {
          bestEnd = mid;
          bestTokenCount = tokenCount;
          low = mid + 1;
        } else {
          high = mid;
        }
      }

      // If we found a good position, try to adjust to sentence boundary
      let chunkEnd = bestEnd;
      if (preserveSentences && chunkEnd < textLength) {
        const sentenceEnd = this.findSentenceEnd(text, currentIndex, chunkEnd);
        if (sentenceEnd > currentIndex) {
          const sentenceText = text.substring(currentIndex, sentenceEnd);
          const sentenceTokens = this.countTokens(sentenceText);
          // Only use sentence end if it doesn't exceed maxTokens too much
          if (sentenceTokens <= maxTokens * 1.1) {
            chunkEnd = sentenceEnd;
            bestTokenCount = sentenceTokens;
          }
        }
      }

      // If chunk is too small, expand it
      if (chunkEnd === currentIndex) {
        // Find next sentence or paragraph boundary
        let nextBoundary = this.findSentenceEnd(text, currentIndex, Math.min(currentIndex + maxTokens * 4, textLength));
        if (nextBoundary === currentIndex) {
          nextBoundary = Math.min(currentIndex + 200, textLength);
        }
        chunkEnd = nextBoundary;
      }

      const chunkText = text.substring(currentIndex, chunkEnd).trim();

      if (chunkText.length > 0) {
        const actualTokens = this.countTokens(chunkText);
        chunks.push({
          text: chunkText,
          start_index: currentIndex,
          end_index: chunkEnd,
          token_count: actualTokens,
        });
      }

      // Move to next chunk with overlap
      if (chunkEnd >= textLength) break;

      // Calculate overlap: go back overlapTokens from chunkEnd
      let overlapStart = chunkEnd;
      let finalOverlapTokenCount = 0;

      // Binary search backwards for overlap position
      let overlapLow = currentIndex;
      let overlapHigh = chunkEnd;
      const targetOverlapTokens = overlapTokens; // Use different variable name
      
      while (overlapLow < overlapHigh) {
        const overlapMid = Math.floor((overlapLow + overlapHigh) / 2);
        const overlapText = text.substring(overlapMid, chunkEnd);
        const currentOverlapTokens = this.countTokens(overlapText);

        if (currentOverlapTokens <= targetOverlapTokens) {
          overlapStart = overlapMid;
          finalOverlapTokenCount = currentOverlapTokens;
          overlapHigh = overlapMid;
        } else {
          overlapLow = overlapMid + 1;
        }
      }

      // Try to find sentence boundary for better overlap
      if (preserveSentences) {
        const sentenceStart = this.findSentenceStart(text, overlapStart);
        if (sentenceStart < chunkEnd && sentenceStart >= currentIndex) {
          const sentenceOverlapText = text.substring(sentenceStart, chunkEnd);
          const sentenceOverlapTokenCount = this.countTokens(sentenceOverlapText);
          if (sentenceOverlapTokenCount <= targetOverlapTokens * 1.2) {
            overlapStart = sentenceStart;
            finalOverlapTokenCount = sentenceOverlapTokenCount;
          }
        }
      }

      currentIndex = overlapStart;
      if (currentIndex >= textLength) break;
    }

    return chunks;
  }

  /**
   * Find the start of a sentence (going backwards)
   */
  findSentenceStart(text, position) {
    // Look for sentence endings before position
    const sentenceEndings = /[.!?。！？]\s+/g;
    let lastMatch = -1;
    let match;

    sentenceEndings.lastIndex = 0;
    while ((match = sentenceEndings.exec(text)) !== null) {
      if (match.index >= position) break;
      lastMatch = match.index + match[0].length;
    }

    return lastMatch > 0 ? lastMatch : position;
  }
  /**
   * Chunk text thành các phần nhỏ hơn
   * @param {string} text - Text cần chunk
   * @param {Object} options - Chunking options
   * @returns {Array} - Array of chunks với metadata
   */
  chunkText(text, options = {}) {
    const {
      chunkSize = 500, // Số ký tự mỗi chunk
      chunkOverlap = 100, // Overlap giữa các chunks
      preserveSentences = true, // Cố gắng giữ nguyên câu
    } = options;

    if (!text || text.trim().length === 0) {
      return [];
    }

    const chunks = [];
    let currentIndex = 0;
    const textLength = text.length;

    while (currentIndex < textLength) {
      let chunkEnd = Math.min(currentIndex + chunkSize, textLength);

      if (preserveSentences && chunkEnd < textLength) {
        // Tìm vị trí kết thúc câu gần nhất
        const sentenceEnd = this.findSentenceEnd(text, currentIndex, chunkEnd);
        if (sentenceEnd > currentIndex) {
          chunkEnd = sentenceEnd;
        }
      }

      const chunkText = text.substring(currentIndex, chunkEnd).trim();

      if (chunkText.length > 0) {
        chunks.push({
          text: chunkText,
          start_index: currentIndex,
          end_index: chunkEnd,
        });
      }

      // Move to next chunk với overlap
      currentIndex = chunkEnd - chunkOverlap;
      if (currentIndex >= textLength) break;
    }

    return chunks;
  }

  /**
   * Tìm vị trí kết thúc câu gần nhất
   */
  findSentenceEnd(text, start, end) {
    // Tìm dấu chấm câu, dấu chấm hỏi, dấu chấm than
    const sentenceEndings = /[.!?。！？]\s+/g;
    let lastMatch = -1;
    let match;

    sentenceEndings.lastIndex = start;
    while ((match = sentenceEndings.exec(text)) !== null) {
      if (match.index > end) break;
      lastMatch = match.index + match[0].length;
    }

    // Nếu không tìm thấy, tìm dấu xuống dòng
    if (lastMatch === -1) {
      const newlineIndex = text.indexOf('\n', start);
      if (newlineIndex !== -1 && newlineIndex <= end) {
        lastMatch = newlineIndex + 1;
      }
    }

    return lastMatch > start ? lastMatch : end;
  }

  /**
   * Chunk text theo paragraphs
   */
  chunkByParagraphs(text, maxChunkSize = 1000) {
    if (!text || text.trim().length === 0) {
      return [];
    }

    const paragraphs = text.split(/\n\s*\n/).filter((p) => p.trim().length > 0);
    const chunks = [];
    let currentChunk = '';
    let currentStart = 0;

    paragraphs.forEach((paragraph, index) => {
      const trimmed = paragraph.trim();

      if (currentChunk.length + trimmed.length + 1 <= maxChunkSize) {
        // Thêm vào chunk hiện tại
        if (currentChunk) {
          currentChunk += '\n\n' + trimmed;
        } else {
          currentChunk = trimmed;
          currentStart = text.indexOf(trimmed, currentStart);
        }
      } else {
        // Lưu chunk hiện tại và bắt đầu chunk mới
        if (currentChunk) {
          const endIndex = text.indexOf(paragraph, currentStart);
          chunks.push({
            text: currentChunk,
            start_index: currentStart,
            end_index: endIndex > currentStart ? endIndex : currentStart + currentChunk.length,
          });
        }

        currentChunk = trimmed;
        currentStart = text.indexOf(trimmed, currentStart);
      }
    });

    // Thêm chunk cuối cùng
    if (currentChunk) {
      chunks.push({
        text: currentChunk,
        start_index: currentStart,
        end_index: currentStart + currentChunk.length,
      });
    }

    return chunks;
  }

  /**
   * Smart chunking - tự động chọn strategy
   * Sử dụng token-based chunking làm mặc định
   */
  smartChunk(text, options = {}) {
    const {
      minChunkSize = 200, // Minimum characters (for backward compatibility)
      maxChunkSize = 800, // Maximum characters (for backward compatibility)
      useTokenBased = true, // Use token-based chunking
      maxTokens = 800, // Maximum tokens per chunk
      overlapTokens = 50, // Token overlap
    } = options;

    if (!text || text.trim().length === 0) {
      return [];
    }

    // Use token-based chunking if enabled
    if (useTokenBased) {
      return this.chunkByTokens(text, {
        maxTokens: maxTokens,
        overlapTokens: overlapTokens,
        preserveSentences: true,
      });
    }

    // Fallback to character-based chunking
    if (text.length < minChunkSize) {
      return [
        {
          text: text.trim(),
          start_index: 0,
          end_index: text.length,
          token_count: this.countTokens(text.trim()),
        },
      ];
    }

    // Nếu text ngắn, dùng chunk theo sentences
    if (text.length < maxChunkSize * 2) {
      const chunks = this.chunkText(text, {
        chunkSize: maxChunkSize,
        chunkOverlap: 50,
        preserveSentences: true,
      });
      // Add token count to each chunk
      return chunks.map(chunk => ({
        ...chunk,
        token_count: this.countTokens(chunk.text),
      }));
    }

    // Nếu text dài, dùng chunk theo paragraphs trước
    const paragraphs = this.chunkByParagraphs(text, maxChunkSize);

    // Nếu paragraphs vẫn quá lớn, chunk tiếp
    const finalChunks = [];
    paragraphs.forEach((chunk) => {
      if (chunk.text.length > maxChunkSize) {
        const subChunks = this.chunkText(chunk.text, {
          chunkSize: maxChunkSize,
          chunkOverlap: 100,
          preserveSentences: true,
        });
        // Adjust start_index and add token count
        subChunks.forEach((subChunk) => {
          subChunk.start_index += chunk.start_index;
          subChunk.end_index += chunk.start_index;
          subChunk.token_count = this.countTokens(subChunk.text);
        });
        finalChunks.push(...subChunks);
      } else {
        finalChunks.push({
          ...chunk,
          token_count: this.countTokens(chunk.text),
        });
      }
    });

    return finalChunks;
  }
}

module.exports = new ChunkingService();

