/**
 * Test script for token-based chunker
 */

const { chunkTextByTokens, countTokens } = require('./src/utils/tokenChunker');

// Test with a longer text
const testText = `
Artificial intelligence (AI) is transforming the world around us. From healthcare to finance, 
from education to entertainment, AI is making its mark in every industry. Machine learning, 
a subset of AI, enables computers to learn from data without being explicitly programmed. 
Deep learning, which uses neural networks with multiple layers, has revolutionized image 
recognition, natural language processing, and many other fields.

Natural language processing (NLP) is one of the most exciting applications of AI. It allows 
computers to understand, interpret, and generate human language. Large language models like 
GPT have shown remarkable capabilities in generating human-like text, answering questions, 
and even writing code. These models are trained on vast amounts of text data and can generate 
coherent and contextually relevant responses.

Tokenization is a fundamental process in NLP. It involves breaking down text into smaller 
units called tokens. These tokens can be words, subwords, or even characters, depending on 
the tokenization strategy. Token-based chunking is essential for processing long documents 
with language models that have token limits.

When chunking documents for retrieval or embedding generation, it's important to maintain 
context across chunks. Overlapping tokens between chunks help preserve continuity and ensure 
that important information isn't lost at chunk boundaries. This is especially crucial for 
semantic search and document understanding tasks.

The development of transformer architectures has been a major breakthrough in AI. Transformers 
use attention mechanisms to weigh the importance of different parts of the input when making 
predictions. This has led to significant improvements in tasks like translation, summarization, 
and question answering.

`.repeat(10); // Repeat to create a longer text

console.log('📝 Testing Token-Based Chunker\n');
console.log('='.repeat(60));

// Count total tokens
const totalTokens = countTokens(testText);
console.log(`\n📊 Total tokens in text: ${totalTokens}`);

// Chunk the text
const chunks = chunkTextByTokens(testText, {
  maxTokens: 800,
  overlapTokens: 50,
});

console.log(`\n📦 Number of chunks created: ${chunks.length}`);

// Display chunk information
console.log('\n📋 Chunk Details:');
console.log('-'.repeat(60));
chunks.forEach((chunk, index) => {
  console.log(`\nChunk ${index + 1}:`);
  console.log(`  - Token count: ${chunk.token_count}`);
  console.log(`  - Start index: ${chunk.start_index}`);
  console.log(`  - End index: ${chunk.end_index}`);
  console.log(`  - Text preview: ${chunk.text.substring(0, 100)}...`);
});

// Check overlap between consecutive chunks
console.log('\n\n🔗 Overlap Analysis:');
console.log('-'.repeat(60));
for (let i = 1; i < chunks.length; i++) {
  const prevChunk = chunks[i - 1];
  const currChunk = chunks[i];
  
  // Calculate overlap
  const overlapStart = Math.max(prevChunk.start_index, currChunk.start_index);
  const overlapEnd = Math.min(prevChunk.end_index, currChunk.end_index);
  
  if (overlapEnd > overlapStart) {
    const overlapText = testText.substring(overlapStart, overlapEnd);
    const overlapTokens = countTokens(overlapText);
    console.log(`\nOverlap between Chunk ${i} and Chunk ${i + 1}:`);
    console.log(`  - Overlap tokens: ${overlapTokens}`);
    console.log(`  - Overlap text: ${overlapText.substring(0, 100)}...`);
  }
}

console.log('\n✅ Test completed!\n');




