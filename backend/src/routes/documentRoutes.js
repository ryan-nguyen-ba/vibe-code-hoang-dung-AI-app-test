const express = require('express');
const router = express.Router();
const documentController = require('../controllers/documentController');
const mockAuth = require('../middleware/mockAuth');

// Use mockAuth for now (can switch to protect later)
router.use(mockAuth);

/**
 * @route   POST /api/documents/parse-pdf
 * @desc    Parse PDF file to extract text
 * @access  Private
 */
router.post('/parse-pdf', documentController.parsePDF);

/**
 * @route   POST /api/documents/parse-word
 * @desc    Parse Word DOCX file to extract text
 * @access  Private
 */
router.post('/parse-word', documentController.parseWord);

/**
 * @route   POST /api/documents
 * @desc    Create a new document
 * @access  Private
 */
router.post('/', documentController.createDocument);

/**
 * @route   GET /api/documents
 * @desc    Get all documents with filters
 * @access  Private
 */
router.get('/', documentController.getAllDocuments);

/**
 * @route   POST /api/documents/search
 * @desc    Similarity search documents
 * @access  Private
 */
router.post('/search', documentController.searchDocuments);

/**
 * @route   GET /api/documents/:id
 * @desc    Get document by ID
 * @access  Private
 */
router.get('/:id', documentController.getDocumentById);

/**
 * @route   PUT /api/documents/:id
 * @desc    Update document
 * @access  Private
 */
router.put('/:id', documentController.updateDocument);

/**
 * @route   DELETE /api/documents/:id
 * @desc    Delete document
 * @access  Private
 */
router.delete('/:id', documentController.deleteDocument);

module.exports = router;

