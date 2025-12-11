/**
 * Content Pack Routes
 */

const express = require('express');
const router = express.Router();
const packController = require('../controllers/packController');

/**
 * @route   POST /api/packs/draft
 * @desc    Generate draft content pack with SSE streaming
 * @access  Public
 */
router.post('/draft', packController.generateDraft);

/**
 * @route   GET /api/packs
 * @desc    Get all content packs
 * @access  Public
 */
router.get('/', packController.getAllPacks);

/**
 * @route   POST /api/packs/update-status
 * @desc    Update content pack status with validation
 * @access  Public
 */
router.post('/update-status', packController.updateStatus);

/**
 * @route   POST /api/packs/:packId/publish-to-content
 * @desc    Publish approved pack to Content Management
 * @access  Public
 */
router.post('/:packId/publish-to-content', packController.publishToContent);

/**
 * @route   POST /api/packs/derivatives
 * @desc    Generate derivatives using templates
 * @access  Public
 */
router.post('/derivatives', packController.generateDerivatives);

/**
 * @route   GET /api/packs/:id/derivatives/export
 * @desc    Export derivatives in JSON or Markdown format
 * @access  Public
 * @note    Must be before /:pack_id route to avoid route conflict
 */
router.get('/:id/derivatives/export', packController.exportDerivatives);

/**
 * @route   GET /api/packs/:pack_id
 * @desc    Get content pack by pack_id
 * @access  Public
 */
router.get('/:pack_id', packController.getPack);

/**
 * @route   PUT /api/packs/:pack_id
 * @desc    Update content pack
 * @access  Public
 */
router.put('/:pack_id', packController.updatePack);

module.exports = router;

