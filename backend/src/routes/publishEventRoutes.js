const express = require('express');
const router = express.Router();
const publishEventController = require('../controllers/publishEventController');
const mockAuth = require('../middleware/mockAuth');

// All routes require authentication
router.use(mockAuth);

/**
 * @route   POST /api/publish-events
 * @desc    Log a publish event
 * @access  Private
 */
router.post('/', publishEventController.logEvent);

/**
 * @route   GET /api/publish-events
 * @desc    Get all publish events
 * @access  Private
 */
router.get('/', publishEventController.getEvents);

/**
 * @route   GET /api/publish-events/stats
 * @desc    Get publish event statistics
 * @access  Private
 */
router.get('/stats', publishEventController.getStats);

module.exports = router;

