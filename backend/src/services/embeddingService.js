const OpenAI = require('openai');

/**
 * Embedding Service
 * Tạo vector embeddings cho similarity search
 */
class EmbeddingService {
  constructor() {
    this.openai = process.env.OPENAI_API_KEY
      ? new OpenAI({
          apiKey: process.env.OPENAI_API_KEY,
        })
      : null;
  }

  /**
   * Generate embedding cho text
   * @param {string} text - Text cần tạo embedding
   * @param {string} model - Embedding model (default: text-embedding-3-small)
   * @returns {Promise<number[]>} - Vector embedding array
   */
  async generateEmbedding(text, model = 'text-embedding-3-small') {
    if (!this.openai) {
      console.warn('⚠️  OpenAI API key not found. Using mock embedding.');
      // Return mock embedding for development
      return this.generateMockEmbedding(text);
    }

    try {
      const response = await this.openai.embeddings.create({
        model: model,
        input: text.trim(),
      });

      return response.data[0].embedding;
    } catch (error) {
      console.error('❌ Error generating embedding:', error.message);
      
      // Fallback to mock embedding
      console.warn('⚠️  Falling back to mock embedding');
      return this.generateMockEmbedding(text);
    }
  }

  /**
   * Generate embeddings cho multiple texts
   * @param {string[]} texts - Array of texts
   * @param {string} model - Embedding model
   * @returns {Promise<number[][]>} - Array of embeddings
   */
  async generateEmbeddings(texts, model = 'text-embedding-3-small') {
    if (!this.openai || texts.length === 0) {
      return texts.map((text) => this.generateMockEmbedding(text));
    }

    try {
      const response = await this.openai.embeddings.create({
        model: model,
        input: texts.map((t) => t.trim()),
      });

      return response.data.map((item) => item.embedding);
    } catch (error) {
      console.error('❌ Error generating embeddings:', error.message);
      return texts.map((text) => this.generateMockEmbedding(text));
    }
  }

  /**
   * Mock embedding generator (for development/testing)
   * @param {string} text - Text to create mock embedding for
   * @returns {number[]} - Mock embedding vector
   */
  generateMockEmbedding(text) {
    // Simple hash-based mock embedding (1536 dimensions like text-embedding-3-small)
    const dimensions = 1536;
    const embedding = new Array(dimensions).fill(0);
    const hash = this.simpleHash(text);

    for (let i = 0; i < dimensions; i++) {
      embedding[i] = Math.sin(hash + i) * 0.1;
    }

    // Normalize
    const magnitude = Math.sqrt(embedding.reduce((sum, val) => sum + val * val, 0));
    return embedding.map((val) => val / magnitude);
  }

  /**
   * Simple hash function for mock embeddings
   */
  simpleHash(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return hash;
  }

  /**
   * Calculate cosine similarity between two embeddings
   * @param {number[]} embedding1
   * @param {number[]} embedding2
   * @returns {number} - Similarity score (0-1)
   */
  cosineSimilarity(embedding1, embedding2) {
    if (embedding1.length !== embedding2.length) {
      throw new Error('Embeddings must have the same dimensions');
    }

    let dotProduct = 0;
    let magnitude1 = 0;
    let magnitude2 = 0;

    for (let i = 0; i < embedding1.length; i++) {
      dotProduct += embedding1[i] * embedding2[i];
      magnitude1 += embedding1[i] * embedding1[i];
      magnitude2 += embedding2[i] * embedding2[i];
    }

    magnitude1 = Math.sqrt(magnitude1);
    magnitude2 = Math.sqrt(magnitude2);

    if (magnitude1 === 0 || magnitude2 === 0) {
      return 0;
    }

    return dotProduct / (magnitude1 * magnitude2);
  }
}

module.exports = new EmbeddingService();




