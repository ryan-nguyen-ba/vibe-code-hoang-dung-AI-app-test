const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');

/**
 * Analytics Routes
 * Quản lý analytics cho scheduled posts
 */

// Get analytics
router.get('/overview', analyticsController.getAnalyticsOverview);
router.get('/timerange', analyticsController.getAnalyticsByTimeRange);
router.get('/post/:id', analyticsController.getPostAnalytics);

// Update analytics
router.post('/post/:id/update', analyticsController.updatePostAnalytics);
router.post('/simulate', analyticsController.simulateUpdates);

module.exports = router;









