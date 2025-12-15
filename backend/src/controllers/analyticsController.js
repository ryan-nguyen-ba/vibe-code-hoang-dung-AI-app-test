const analyticsService = require('../services/analyticsService');

/**
 * Analytics Controller
 * Handle HTTP requests cho analytics
 */

/**
 * GET /api/analytics/post/:id - Get analytics for a specific post
 */
async function getPostAnalytics(req, res) {
  try {
    const { id } = req.params;
    const analytics = await analyticsService.getAnalyticsByPost(id);

    res.json({
      success: true,
      data: analytics
    });
  } catch (error) {
    console.error('Get post analytics error:', error);
    res.status(404).json({
      success: false,
      error: error.message
    });
  }
}

/**
 * GET /api/analytics/overview - Get analytics overview (dashboard)
 */
async function getAnalyticsOverview(req, res) {
  try {
    const overview = await analyticsService.getAnalyticsOverview();

    res.json({
      success: true,
      data: overview
    });
  } catch (error) {
    console.error('Get analytics overview error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}

/**
 * GET /api/analytics/timerange - Get analytics by time range
 */
async function getAnalyticsByTimeRange(req, res) {
  try {
    const { startDate, endDate } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({
        success: false,
        error: 'startDate and endDate are required'
      });
    }

    const analytics = await analyticsService.getAnalyticsByTimeRange(startDate, endDate);

    res.json({
      success: true,
      count: analytics.length,
      data: analytics
    });
  } catch (error) {
    console.error('Get analytics by time range error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}

/**
 * POST /api/analytics/post/:id/update - Manually update analytics for a post
 */
async function updatePostAnalytics(req, res) {
  try {
    const { id } = req.params;
    const analytics = await analyticsService.updateAnalytics(id);

    res.json({
      success: true,
      data: analytics,
      message: 'Analytics updated successfully'
    });
  } catch (error) {
    console.error('Update post analytics error:', error);
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
}

/**
 * POST /api/analytics/simulate - Simulate real-time updates for all posts
 */
async function simulateUpdates(req, res) {
  try {
    const result = await analyticsService.simulateRealTimeUpdates();

    res.json({
      success: true,
      data: result,
      message: 'Analytics simulation completed'
    });
  } catch (error) {
    console.error('Simulate analytics error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}

module.exports = {
  getPostAnalytics,
  getAnalyticsOverview,
  getAnalyticsByTimeRange,
  updatePostAnalytics,
  simulateUpdates,
};









