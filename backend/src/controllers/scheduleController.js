const scheduleService = require('../services/scheduleService');

/**
 * Schedule Controller
 * Handle HTTP requests cho scheduling
 */

/**
 * POST /api/schedules - Create new schedule
 */
async function createSchedule(req, res) {
  try {
    const { ideaId, tweetContent, scheduledFor, tone, priority, status } = req.body;

    // Validation
    if (!ideaId || !tweetContent || !scheduledFor) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: ideaId, tweetContent, scheduledFor'
      });
    }

    const schedule = await scheduleService.createSchedule({
      ideaId,
      tweetContent,
      scheduledFor,
      tone,
      priority,
      status
    });

    res.status(201).json({
      success: true,
      data: schedule,
      message: 'Schedule created successfully'
    });
  } catch (error) {
    console.error('Create schedule error:', error);
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
}

/**
 * GET /api/schedules - Get all schedules
 */
async function getAllSchedules(req, res) {
  try {
    const { status, startDate, endDate, limit, sort } = req.query;

    const schedules = await scheduleService.getAllSchedules({
      status,
      startDate,
      endDate,
      limit: limit ? parseInt(limit) : undefined,
      sort
    });

    res.json({
      success: true,
      count: schedules.length,
      data: schedules
    });
  } catch (error) {
    console.error('Get schedules error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}

/**
 * GET /api/schedules/:id - Get schedule by ID
 */
async function getScheduleById(req, res) {
  try {
    const { id } = req.params;
    const schedule = await scheduleService.getScheduleById(id);

    res.json({
      success: true,
      data: schedule
    });
  } catch (error) {
    console.error('Get schedule error:', error);
    res.status(404).json({
      success: false,
      error: error.message
    });
  }
}

/**
 * PUT /api/schedules/:id - Update schedule
 */
async function updateSchedule(req, res) {
  try {
    const { id } = req.params;
    const updates = req.body;

    const schedule = await scheduleService.updateSchedule(id, updates);

    res.json({
      success: true,
      data: schedule,
      message: 'Schedule updated successfully'
    });
  } catch (error) {
    console.error('Update schedule error:', error);
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
}

/**
 * DELETE /api/schedules/:id - Delete schedule
 */
async function deleteSchedule(req, res) {
  try {
    const { id } = req.params;
    const result = await scheduleService.deleteSchedule(id);

    res.json({
      success: true,
      message: result.message
    });
  } catch (error) {
    console.error('Delete schedule error:', error);
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
}

/**
 * PUT /api/schedules/:id/status - Update schedule status (approval workflow)
 */
async function updateScheduleStatus(req, res) {
  try {
    const { id } = req.params;
    const { status, approverId, notes } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        error: 'Status is required'
      });
    }

    const schedule = await scheduleService.updateScheduleStatus(
      id,
      status,
      approverId,
      notes
    );

    res.json({
      success: true,
      data: schedule,
      message: `Schedule ${status} successfully`
    });
  } catch (error) {
    console.error('Update status error:', error);
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
}

/**
 * GET /api/schedules/calendar - Get schedules for calendar view
 */
async function getCalendarSchedules(req, res) {
  try {
    const { startDate, endDate } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({
        success: false,
        error: 'startDate and endDate are required'
      });
    }

    const schedules = await scheduleService.getSchedulesByDateRange(startDate, endDate);

    res.json({
      success: true,
      data: schedules
    });
  } catch (error) {
    console.error('Get calendar schedules error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}

/**
 * GET /api/schedules/upcoming - Get upcoming schedules
 */
async function getUpcomingSchedules(req, res) {
  try {
    const { limit } = req.query;
    const schedules = await scheduleService.getUpcomingSchedules(
      limit ? parseInt(limit) : undefined
    );

    res.json({
      success: true,
      count: schedules.length,
      data: schedules
    });
  } catch (error) {
    console.error('Get upcoming schedules error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}

/**
 * POST /api/schedules/:id/publish - Manually publish schedule
 */
async function publishSchedule(req, res) {
  try {
    const { id } = req.params;
    const schedule = await scheduleService.publishScheduledPost(id);

    res.json({
      success: true,
      data: schedule,
      message: 'Schedule published successfully'
    });
  } catch (error) {
    console.error('Publish schedule error:', error);
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
}

/**
 * GET /api/schedules/stats - Get schedule statistics
 */
async function getScheduleStats(req, res) {
  try {
    const stats = await scheduleService.getScheduleStats();

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Get schedule stats error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}

module.exports = {
  createSchedule,
  getAllSchedules,
  getScheduleById,
  updateSchedule,
  deleteSchedule,
  updateScheduleStatus,
  getCalendarSchedules,
  getUpcomingSchedules,
  publishSchedule,
  getScheduleStats,
};









