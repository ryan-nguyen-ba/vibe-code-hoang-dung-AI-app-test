const Document = require('../models/Document');
const chunkingService = require('../services/chunkingService');
const embeddingService = require('../services/embeddingService');
const { parsePDF } = require('../services/pdfParser');
const { parseWord, parseOldDoc } = require('../services/wordParser');

/**
 * Document Controller
 * Handles document CRUD operations and similarity search
 */

/**
 * @route   POST /api/documents/parse-pdf
 * @desc    Parse PDF file to extract text
 * @access  Private
 */
exports.parsePDF = async (req, res) => {
  try {
    const { file_name, file_data } = req.body;

    if (!file_data) {
      return res.status(400).json({
        success: false,
        error: 'PDF data is required',
      });
    }

    // Parse PDF
    const text = await parsePDF(file_data);

    res.json({
      success: true,
      data: {
        text: text,
        file_name: file_name || 'document.pdf',
      },
    });
  } catch (error) {
    console.error('Error parsing PDF:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to parse PDF',
    });
  }
};

/**
 * @route   POST /api/documents/parse-word
 * @desc    Parse Word DOCX file to extract text
 * @access  Private
 */
exports.parseWord = async (req, res) => {
  try {
    const { file_name, file_data, file_type } = req.body;

    console.log(`📥 Received Word file parse request: ${file_name || 'unnamed'}, type: ${file_type || 'unknown'}`);

    if (!file_data) {
      return res.status(400).json({
        success: false,
        error: 'Word file data is required',
      });
    }

    if (typeof file_data !== 'string' || file_data.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Invalid file data format',
      });
    }

    let text;
    const extension = file_name?.split('.').pop()?.toLowerCase() || '';

    // Check if it's old DOC format
    if (extension === 'doc' || file_type === 'application/msword') {
      console.log('⚠️  Old DOC format detected, attempting to parse...');
      text = await parseOldDoc(file_data);
    } else {
      // DOCX format
      console.log('📄 Parsing DOCX file...');
      text = await parseWord(file_data);
    }

    console.log(`✅ Successfully parsed Word file, extracted ${text.length} characters`);

    res.json({
      success: true,
      data: {
        text: text,
        file_name: file_name || 'document.docx',
      },
    });
  } catch (error) {
    console.error('❌ Error parsing Word file:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to parse Word file',
    });
  }
};

/**
 * @route   POST /api/documents
 * @desc    Create a new document
 * @access  Private
 */
exports.createDocument = async (req, res) => {
  try {
    const { title, url, content, author, published_date, tags, file_name, file_size, file_type } = req.body;

    // Validation
    if (!title || !content) {
      return res.status(400).json({
        success: false,
        error: 'Title and content are required',
      });
    }

    // Parse tags if string
    let parsedTags = [];
    if (tags) {
      parsedTags = Array.isArray(tags) ? tags : tags.split(',').map((t) => t.trim()).filter(Boolean);
    }

    // Parse published_date if string
    let parsedDate = null;
    if (published_date) {
      parsedDate = new Date(published_date);
      if (isNaN(parsedDate.getTime())) {
        parsedDate = null;
      }
    }

    // Create document
    const documentData = {
      title: title.trim(),
      url: url ? url.trim() : '',
      content: content.trim(),
      author: author ? author.trim() : '',
      published_date: parsedDate,
      tags: parsedTags,
      file_name: file_name || '',
      file_size: file_size || 0,
      file_type: file_type || '',
      user: req.user?._id || req.user?.id || null,
      status: 'processing',
    };

    let document;
    if (global.usingMockDB && global.mockDB && global.mockDB.Document) {
      document = await global.mockDB.Document.create(documentData);
    } else {
      document = new Document(documentData);
      await document.save();
    }

    // Process document in background (chunking and embedding)
    processDocumentAsync(document._id || document.id).catch((err) => {
      console.error('Error processing document:', err);
    });

    res.status(201).json({
      success: true,
      message: 'Document created successfully',
      data: document,
    });
  } catch (error) {
    console.error('Error creating document:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create document',
    });
  }
};

/**
 * @route   GET /api/documents
 * @desc    Get all documents with filters
 * @access  Private
 */
exports.getAllDocuments = async (req, res) => {
  try {
    const { author, tags, search, page = 1, limit = 10 } = req.query;
    let query = {};

    // Filter by user (optional)
    const userId = req.user?._id || req.user?.id;
    if (userId) {
      query.user = userId;
    }

    // Filter by author
    if (author) {
      query.author = new RegExp(author, 'i');
    }

    // Filter by tags
    if (tags) {
      const tagArray = Array.isArray(tags) ? tags : tags.split(',').map((t) => t.trim());
      query.tags = { $in: tagArray };
    }

    // Search in title/content
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } },
      ];
    }

    // Use Document model - it handles mock DB via Proxy
    let documents = await Document.find(query);
    let total = documents.length;
    
    // Sort by createdAt (newest first) and paginate
    documents.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    const skip = (parseInt(page) - 1) * parseInt(limit);
    documents = documents.slice(skip, skip + parseInt(limit));

    res.json({
      success: true,
      data: documents,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    console.error('Error fetching documents:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to fetch documents',
    });
  }
};

/**
 * @route   GET /api/documents/:id
 * @desc    Get document by ID
 * @access  Private
 */
exports.getDocumentById = async (req, res) => {
  try {
    const { id } = req.params;

    // Use Document model - it handles mock DB via Proxy
    const document = await Document.findById(id);

    if (!document) {
      return res.status(404).json({
        success: false,
        error: 'Document not found',
      });
    }

    res.json({
      success: true,
      data: document,
    });
  } catch (error) {
    console.error('Error fetching document:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch document',
    });
  }
};

/**
 * @route   PUT /api/documents/:id
 * @desc    Update document
 * @access  Private
 */
exports.updateDocument = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, url, content, author, published_date, tags } = req.body;

    let document;
    if (global.usingMockDB && global.mockDB && global.mockDB.Document) {
      document = await global.mockDB.Document.findById(id);
    } else {
      document = await Document.findById(id);
    }

    if (!document) {
      return res.status(404).json({
        success: false,
        error: 'Document not found',
      });
    }

    // Update fields
    if (title !== undefined) document.title = title.trim();
    if (url !== undefined) document.url = url.trim();
    if (content !== undefined) {
      document.content = content.trim();
      // Reprocess if content changed
      document.status = 'processing';
    }
    if (author !== undefined) document.author = author.trim();
    if (published_date !== undefined) {
      const parsedDate = new Date(published_date);
      document.published_date = isNaN(parsedDate.getTime()) ? null : parsedDate;
    }
    if (tags !== undefined) {
      document.tags = Array.isArray(tags) ? tags : tags.split(',').map((t) => t.trim()).filter(Boolean);
    }

    // Save
    if (global.usingMockDB && global.mockDB && global.mockDB.Document) {
      if (document._id || document.id) {
        await global.mockDB.Document.findByIdAndUpdate(document._id || document.id, document);
      }
    } else {
      await document.save();
    }

    // Reprocess if content changed
    if (content !== undefined) {
      processDocumentAsync(document._id || document.id).catch((err) => {
        console.error('Error reprocessing document:', err);
      });
    }

    res.json({
      success: true,
      message: 'Document updated successfully',
      data: document,
    });
  } catch (error) {
    console.error('Error updating document:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update document',
    });
  }
};

/**
 * @route   DELETE /api/documents/:id
 * @desc    Delete document
 * @access  Private
 */
exports.deleteDocument = async (req, res) => {
  try {
    const { id } = req.params;

    let document;
    if (global.usingMockDB && global.mockDB && global.mockDB.Document) {
      document = await global.mockDB.Document.findByIdAndDelete(id);
    } else {
      document = await Document.findByIdAndDelete(id);
    }

    if (!document) {
      return res.status(404).json({
        success: false,
        error: 'Document not found',
      });
    }

    res.json({
      success: true,
      message: 'Document deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting document:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete document',
    });
  }
};

/**
 * @route   POST /api/documents/search
 * @desc    Similarity search documents
 * @access  Private
 */
exports.searchDocuments = async (req, res) => {
  try {
    const { query, author, tags, limit = 10 } = req.body;

    if (!query || query.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Search query is required',
      });
    }

    // Generate embedding for search query
    const queryEmbedding = await embeddingService.generateEmbedding(query.trim());

    // Build filter query
    let filterQuery = {};
    if (req.user?._id || req.user?.id) {
      filterQuery.user = req.user._id || req.user.id;
    }
    if (author) {
      filterQuery.author = new RegExp(author, 'i');
    }
    if (tags && tags.length > 0) {
      const tagArray = Array.isArray(tags) ? tags : tags.split(',').map((t) => t.trim());
      filterQuery.tags = { $in: tagArray };
    }

    // Get all documents matching filters
    let allDocuments;
    if (global.usingMockDB && global.mockDB && global.mockDB.Document) {
      allDocuments = await global.mockDB.Document.find(filterQuery);
    } else {
      allDocuments = await Document.find(filterQuery).populate('user');
    }

    // Calculate similarity scores for each document
    const documentsWithScores = [];

    for (const doc of allDocuments) {
      if (!doc.chunks || doc.chunks.length === 0) continue;

      let maxSimilarity = 0;
      let bestChunk = null;

      // Find best matching chunk
      for (const chunk of doc.chunks) {
        if (chunk.embedding && chunk.embedding.length > 0) {
          const similarity = embeddingService.cosineSimilarity(queryEmbedding, chunk.embedding);
          if (similarity > maxSimilarity) {
            maxSimilarity = similarity;
            bestChunk = chunk;
          }
        }
      }

      if (maxSimilarity > 0.3) {
        // Only include documents with similarity > 0.3
        documentsWithScores.push({
          document: doc,
          similarity: maxSimilarity,
          matchingChunk: bestChunk,
        });
      }
    }

    // Sort by similarity (descending)
    documentsWithScores.sort((a, b) => b.similarity - a.similarity);

    // Limit results
    const results = documentsWithScores.slice(0, parseInt(limit));

    res.json({
      success: true,
      data: results.map((r) => ({
        document: r.document,
        similarity: r.similarity,
        snippet: r.matchingChunk?.text?.substring(0, 200) || '',
      })),
      count: results.length,
    });
  } catch (error) {
    console.error('Error searching documents:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to search documents',
    });
  }
};

/**
 * Process document asynchronously (chunking and embedding)
 */
async function processDocumentAsync(documentId) {
  try {
    let document;
    if (global.usingMockDB && global.mockDB && global.mockDB.Document) {
      document = await global.mockDB.Document.findById(documentId);
    } else {
      document = await Document.findById(documentId);
    }

    if (!document) {
      throw new Error('Document not found');
    }

    // Update status to processing
    document.status = 'processing';
    if (global.usingMockDB && global.mockDB && global.mockDB.Document) {
      if (document._id || document.id) {
        await global.mockDB.Document.findByIdAndUpdate(document._id || document.id, { status: 'processing' });
      }
    } else {
      await document.save();
    }

    // Chunk the content using token-based chunking
    const { chunkTextByTokens } = require('../utils/tokenChunker');
    const chunks = chunkTextByTokens(document.content, {
      maxTokens: 800,
      overlapTokens: 50,
    });

    // Generate embeddings for each chunk
    const chunksWithEmbeddings = [];
    for (const chunk of chunks) {
      const embedding = await embeddingService.generateEmbedding(chunk.text);
      chunksWithEmbeddings.push({
        ...chunk,
        embedding: embedding,
      });
    }

    // Update document with chunks
    document.chunks = chunksWithEmbeddings;
    document.status = 'completed';
    document.processed_at = new Date();
    document.processing_error = null;

    if (global.usingMockDB && global.mockDB && global.mockDB.Document) {
      if (document._id || document.id) {
        await global.mockDB.Document.findByIdAndUpdate(document._id || document.id, {
          chunks: chunksWithEmbeddings,
          status: 'completed',
          processed_at: new Date(),
          processing_error: null,
        });
      }
    } else {
      await document.save();
    }

    console.log(`✅ Document ${documentId} processed successfully with ${chunksWithEmbeddings.length} chunks`);
  } catch (error) {
    console.error(`❌ Error processing document ${documentId}:`, error);

    // Update document with error status
    try {
      let document;
      if (global.usingMockDB && global.mockDB && global.mockDB.Document) {
        document = await global.mockDB.Document.findById(documentId);
        if (document && (document._id || document.id)) {
          await global.mockDB.Document.findByIdAndUpdate(document._id || document.id, {
            status: 'error',
            processing_error: error.message,
          });
        }
      } else {
        document = await Document.findById(documentId);
        if (document) {
          document.status = 'error';
          document.processing_error = error.message;
          await document.save();
        }
      }
    } catch (updateError) {
      console.error('Error updating document status:', updateError);
    }
  }
}

