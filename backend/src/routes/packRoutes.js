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

