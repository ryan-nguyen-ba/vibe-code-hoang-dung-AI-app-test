/**
 * Utility functions for word counting
 */

/**
 * Count words in a text string
 * @param {string} text - Text to count words from
 * @returns {number} - Number of words
 */
function countWords(text) {
  if (!text || typeof text !== 'string') {
    return 0;
  }

  // Trim whitespace and split by spaces
  // Filter out empty strings
  const words = text.trim().split(/\s+/).filter(word => word.length > 0);
  
  return words.length;
}

/**
 * Count characters in a text string (excluding spaces)
 * @param {string} text - Text to count characters from
 * @returns {number} - Number of characters
 */
function countCharacters(text) {
  if (!text || typeof text !== 'string') {
    return 0;
  }

  return text.replace(/\s/g, '').length;
}

/**
 * Count characters including spaces
 * @param {string} text - Text to count characters from
 * @returns {number} - Number of characters including spaces
 */
function countCharactersWithSpaces(text) {
  if (!text || typeof text !== 'string') {
    return 0;
  }

  return text.length;
}

module.exports = {
  countWords,
  countCharacters,
  countCharactersWithSpaces,
};




