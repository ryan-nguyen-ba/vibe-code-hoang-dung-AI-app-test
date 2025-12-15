const PublishEvent = require('../models/PublishEvent');

/**
 * Publish Event Controller
 * Handles logging of publish events
 */

/**
 * @route   POST /api/publish-events
 * @desc    Log a publish event
 * @access  Private
 */
exports.logEvent = async (req, res) => {
  try {
    const {
      event_type = 'derivative.published',
      platform,
      content,
      brief_id,
      pack_id,
      status = 'success',
      error_message,
      metadata = {},
    } = req.body;

    const userId = req.user._id || req.user.id;

    if (!platform || !content) {
      return res.status(400).json({
        success: false,
        error: 'Platform and content are required',
      });
    }

    const eventData = {
      user: userId,
      event_type,
      platform,
      content,
      brief_id: brief_id || null,
      pack_id: pack_id || null,
      status,
      error_message: error_message || null,
      metadata: metadata,
    };

    let event;
    if (global.usingMockDB && global.mockDB && global.mockDB.PublishEvent) {
      event = await global.mockDB.PublishEvent.create(eventData);
    } else {
      event = new PublishEvent(eventData);
      await event.save();
    }

    res.json({
      success: true,
      data: event,
      message: 'Event logged successfully',
    });
  } catch (error) {
    console.error('Error logging event:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to log event',
    });
  }
};

/**
 * @route   GET /api/publish-events
 * @desc    Get all publish events
 * @access  Private
 */
exports.getEvents = async (req, res) => {
  try {
    const { platform, event_type, status, limit = 50 } = req.query;
    const userId = req.user._id || req.user.id;

    const query = { user: userId };
    if (platform) query.platform = platform;
    if (event_type) query.event_type = event_type;
    if (status) query.status = status;

    let events;
    if (global.usingMockDB && global.mockDB && global.mockDB.PublishEvent) {
      events = await global.mockDB.PublishEvent.find(query);
    } else {
      events = await PublishEvent.find(query)
        .sort({ createdAt: -1 })
        .limit(parseInt(limit));
    }

    res.json({
      success: true,
      data: events,
      count: events.length,
    });
  } catch (error) {
    console.error('Error fetching events:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to fetch events',
    });
  }
};

/**
 * @route   GET /api/publish-events/stats
 * @desc    Get publish event statistics
 * @access  Private
 */
exports.getStats = async (req, res) => {
  try {
    const userId = req.user._id || req.user.id;

    let events;
    if (global.usingMockDB && global.mockDB && global.mockDB.PublishEvent) {
      events = await global.mockDB.PublishEvent.find({ user: userId });
    } else {
      events = await PublishEvent.find({ user: userId });
    }

    const stats = {
      total: events.length,
      byPlatform: {},
      byStatus: {},
      byEventType: {},
    };

    events.forEach(event => {
      // Count by platform
      stats.byPlatform[event.platform] = (stats.byPlatform[event.platform] || 0) + 1;
      
      // Count by status
      stats.byStatus[event.status] = (stats.byStatus[event.status] || 0) + 1;
      
      // Count by event type
      stats.byEventType[event.event_type] = (stats.byEventType[event.event_type] || 0) + 1;
    });

    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to fetch stats',
    });
  }
};


