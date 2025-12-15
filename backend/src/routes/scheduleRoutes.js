const express = require('express');
const router = express.Router();
const scheduleController = require('../controllers/scheduleController');

/**
 * Schedule Routes
 * Quản lý lịch đăng bài
 */

// Main CRUD operations
router.post('/', scheduleController.createSchedule);
router.get('/', scheduleController.getAllSchedules);
router.get('/stats', scheduleController.getScheduleStats);
router.get('/calendar', scheduleController.getCalendarSchedules);
router.get('/upcoming', scheduleController.getUpcomingSchedules);
router.get('/:id', scheduleController.getScheduleById);
router.put('/:id', scheduleController.updateSchedule);
router.delete('/:id', scheduleController.deleteSchedule);

// Approval workflow
router.put('/:id/status', scheduleController.updateScheduleStatus);

// Publishing
router.post('/:id/publish', scheduleController.publishSchedule);

module.exports = router;









