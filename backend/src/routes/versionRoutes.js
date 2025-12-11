const express = require('express');
const router = express.Router();
const versionController = require('../controllers/versionController');
const mockAuth = require('../middleware/mockAuth');

// All routes require authentication
router.use(mockAuth);

/**
 * @route   POST /api/versions
 * @desc    Save a new version
 * @access  Private
 */
router.post('/', versionController.saveVersion);

/**
 * @route   GET /api/versions
 * @desc    Get all versions
 * @access  Private
 */
router.get('/', versionController.getVersions);

/**
 * @route   GET /api/versions/:id
 * @desc    Get a specific version
 * @access  Private
 */
router.get('/:id', versionController.getVersionById);

/**
 * @route   DELETE /api/versions/:id
 * @desc    Delete a version
 * @access  Private
 */
router.delete('/:id', versionController.deleteVersion);

module.exports = router;

