const mongoose = require('mongoose');
const ScheduledPost = require('../models/ScheduledPost');
const Idea = require('../models/Idea');

/**
 * Schedule Service
 * Quản lý việc tạo, cập nhật, và quản lý lịch đăng bài
 */

/**
 * Tạo schedule mới
 */
async function createSchedule({ ideaId, tweetContent, scheduledFor, tone, priority, status = 'draft' }) {
  try {
    let idea = null;
    const hasValidObjectId = ideaId && mongoose.Types.ObjectId.isValid(ideaId);

    // Validate idea exists chỉ khi id là ObjectId hợp lệ
    if (hasValidObjectId) {
      idea = await Idea.findById(ideaId);
      if (!idea) {
        throw new Error('Idea not found');
      }
    }

    // Validate scheduled time is in the future
    if (new Date(scheduledFor) <= new Date()) {
      throw new Error('Scheduled time must be in the future');
    }

    // Create scheduled post
    const scheduledData = {
      tweetContent,
      scheduledFor: new Date(scheduledFor),
      tone,
      priority,
      status,
    };

    // Chỉ set ideaId nếu là ObjectId hợp lệ (tránh lỗi Cast khi dùng mock id như "test_xxx")
    if (hasValidObjectId) {
      scheduledData.ideaId = ideaId;
    }

    const scheduledPost = new ScheduledPost(scheduledData);

    await scheduledPost.save();

    // Update idea to track scheduled posts (chỉ khi có Idea thật)
    if (idea) {
      if (idea.scheduledPosts) {
        idea.scheduledPosts.push(scheduledPost._id);
      } else {
        idea.scheduledPosts = [scheduledPost._id];
      }
      await idea.save();
    }

    return scheduledPost;
  } catch (error) {
    throw new Error(`Failed to create schedule: ${error.message}`);
  }
}

/**
 * Lấy tất cả schedules
 */
async function getAllSchedules({ status, startDate, endDate, limit = 100, sort = '-scheduledFor' } = {}) {
  try {
    const query = {};

    if (status) {
      query.status = status;
    }

    if (startDate || endDate) {
      query.scheduledFor = {};
      if (startDate) {
        // Treat as local start of day
        query.scheduledFor.$gte = new Date(`${startDate}T00:00:00`);
      }
      if (endDate) {
        // Treat as local end of day
        query.scheduledFor.$lte = new Date(`${endDate}T23:59:59.999`);
      }
    }

    // Mock DB branch
    if (global.usingMockDB && global.mockDB && global.mockDB.ScheduledPost) {
      const all = await global.mockDB.ScheduledPost.find(query);
      // Simple sort by scheduledFor
      const sorted = [...all].sort((a, b) => {
        const dir = sort.startsWith('-') ? -1 : 1;
        return (new Date(a.scheduledFor) - new Date(b.scheduledFor)) * dir;
      });
      return sorted.slice(0, limit);
    }

    // Real MongoDB
    const schedules = await ScheduledPost.find(query)
      .populate('ideaId', 'title description category')
      .sort(sort)
      .limit(limit);

    return schedules;
  } catch (error) {
    throw new Error(`Failed to get schedules: ${error.message}`);
  }
}

/**
 * Lấy schedule by ID
 */
async function getScheduleById(scheduleId) {
  try {
    const schedule = await ScheduledPost.findById(scheduleId)
      .populate('ideaId', 'title description category')
      .populate('approver', 'name email');

    if (!schedule) {
      throw new Error('Schedule not found');
    }

    return schedule;
  } catch (error) {
    throw new Error(`Failed to get schedule: ${error.message}`);
  }
}

/**
 * Update schedule
 */
async function updateSchedule(scheduleId, updates) {
  try {
    const schedule = await ScheduledPost.findById(scheduleId);
    
    if (!schedule) {
      throw new Error('Schedule not found');
    }

    // Không cho phép update nếu đã published
    if (schedule.status === 'published') {
      throw new Error('Cannot update published schedule');
    }

    // Update các fields
    const allowedUpdates = ['tweetContent', 'scheduledFor', 'tone', 'priority', 'reviewNotes'];
    allowedUpdates.forEach(field => {
      if (updates[field] !== undefined) {
        schedule[field] = updates[field];
      }
    });

    // Validate scheduled time nếu được update
    if (updates.scheduledFor && new Date(updates.scheduledFor) <= new Date()) {
      throw new Error('Scheduled time must be in the future');
    }

    await schedule.save();
    return schedule;
  } catch (error) {
    throw new Error(`Failed to update schedule: ${error.message}`);
  }
}

/**
 * Update status của schedule (approval workflow)
 */
async function updateScheduleStatus(scheduleId, newStatus, approverId, notes) {
  try {
    let schedule;
    
    // Check if using mock DB
    if (global.usingMockDB && global.mockDB && global.mockDB.ScheduledPost) {
      schedule = await global.mockDB.ScheduledPost.findById(scheduleId);
    } else {
      schedule = await ScheduledPost.findById(scheduleId);
    }
    
    if (!schedule) {
      throw new Error('Schedule not found');
    }

    // Get current status (handle both Mongoose document and plain object)
    const currentStatus = schedule.status || (schedule.toObject ? schedule.toObject().status : schedule.status);

    // Validate status transitions
    const validTransitions = {
      'draft': ['pending_review', 'approved'],
      'pending_review': ['approved', 'rejected', 'draft'],
      'approved': ['published', 'draft'],
      'rejected': ['draft', 'pending_review'],
      'published': [], // Cannot change from published
      'failed': ['draft'],
    };

    if (!validTransitions[currentStatus] || !validTransitions[currentStatus].includes(newStatus)) {
      throw new Error(`Invalid status transition from ${currentStatus} to ${newStatus}`);
    }

    // Update status - handle both mock DB and real DB
    if (global.usingMockDB && global.mockDB && global.mockDB.ScheduledPost) {
      // Mock DB: use findByIdAndUpdate
      const updateData = {
        status: newStatus,
        updatedAt: new Date(),
      };
      
      if (newStatus === 'approved') {
        updateData.approver = approverId;
        updateData.approvedAt = new Date();
        if (notes) updateData.reviewNotes = notes;
      } else if (newStatus === 'rejected') {
        updateData.approver = approverId;
        updateData.approvedAt = new Date();
        updateData.reviewNotes = notes || 'Rejected';
      } else if (notes) {
        updateData.reviewNotes = notes;
      }
      
      const updated = await global.mockDB.ScheduledPost.findByIdAndUpdate(scheduleId, updateData);
      return updated || schedule;
    } else {
      // Real DB: use Mongoose methods
      if (newStatus === 'approved') {
        if (typeof schedule.approve === 'function') {
          await schedule.approve(approverId, notes);
        } else {
          schedule.status = newStatus;
          schedule.approver = approverId;
          schedule.approvedAt = new Date();
          if (notes) schedule.reviewNotes = notes;
          await schedule.save();
        }
      } else if (newStatus === 'rejected') {
        if (typeof schedule.reject === 'function') {
          await schedule.reject(approverId, notes);
        } else {
          schedule.status = newStatus;
          schedule.approver = approverId;
          schedule.approvedAt = new Date();
          schedule.reviewNotes = notes || 'Rejected';
          await schedule.save();
        }
      } else {
        schedule.status = newStatus;
        if (notes) schedule.reviewNotes = notes;
        await schedule.save();
      }
      
      return schedule;
    }
  } catch (error) {
    throw new Error(`Failed to update status: ${error.message}`);
  }
}

/**
 * Delete/Cancel schedule
 */
async function deleteSchedule(scheduleId) {
  try {
    const schedule = await ScheduledPost.findById(scheduleId);
    
    if (!schedule) {
      throw new Error('Schedule not found');
    }

    // Không cho phép delete nếu đã published
    if (schedule.status === 'published') {
      throw new Error('Cannot delete published schedule');
    }

    // Remove from idea's scheduledPosts array
    await Idea.findByIdAndUpdate(schedule.ideaId, {
      $pull: { scheduledPosts: scheduleId }
    });

    await ScheduledPost.findByIdAndDelete(scheduleId);
    
    return { message: 'Schedule deleted successfully' };
  } catch (error) {
    throw new Error(`Failed to delete schedule: ${error.message}`);
  }
}

/**
 * Lấy schedules theo date range (cho calendar view)
 */
async function getSchedulesByDateRange(startDate, endDate) {
  try {
    // Normalize date range to local day boundaries
    const start = new Date(`${startDate}T00:00:00`);
    const end = new Date(`${endDate}T23:59:59.999`);

    // Nếu đang dùng mock DB thì bỏ qua populate/sort của Mongoose
    if (global.usingMockDB && global.mockDB && global.mockDB.ScheduledPost) {
      const all = await global.mockDB.ScheduledPost.find({
        scheduledFor: {
          $gte: start,
          $lte: end,
        },
      });

      // Sort theo scheduledFor tăng dần
      const schedules = [...all].sort(
        (a, b) => new Date(a.scheduledFor) - new Date(b.scheduledFor)
      );

      // Group by date
      const grouped = {};
      schedules.forEach((schedule) => {
        const d = new Date(schedule.scheduledFor);
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        const dateKey = `${y}-${m}-${day}`;
        if (!grouped[dateKey]) grouped[dateKey] = [];
        grouped[dateKey].push(schedule);
      });

      return grouped;
    }

    // Mặc định dùng Mongoose thật
    const schedules = await ScheduledPost.find({
      scheduledFor: {
        $gte: start,
        $lte: end,
      },
    })
      .populate('ideaId', 'title category')
      .sort('scheduledFor');

    // Group by date
    const grouped = {};
    schedules.forEach(schedule => {
      const d = new Date(schedule.scheduledFor);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      const dateKey = `${y}-${m}-${day}`;
      if (!grouped[dateKey]) {
        grouped[dateKey] = [];
      }
      grouped[dateKey].push(schedule);
    });

    return grouped;
  } catch (error) {
    throw new Error(`Failed to get schedules by date range: ${error.message}`);
  }
}

/**
 * Lấy upcoming schedules (sắp tới)
 */
async function getUpcomingSchedules(limit = 10) {
  try {
    const now = new Date();
    const schedules = await ScheduledPost.find({
      scheduledFor: { $gte: now },
      status: { $in: ['approved', 'pending_review'] }
    })
    .populate('ideaId', 'title category')
    .sort('scheduledFor')
    .limit(limit);

    return schedules;
  } catch (error) {
    throw new Error(`Failed to get upcoming schedules: ${error.message}`);
  }
}

/**
 * Publish scheduled post (manual)
 */
async function publishScheduledPost(scheduleId) {
  try {
    const schedule = await ScheduledPost.findById(scheduleId);
    
    if (!schedule) {
      throw new Error('Schedule not found');
    }

    if (schedule.status !== 'approved') {
      throw new Error('Only approved schedules can be published');
    }

    // Publish the post
    await schedule.publish();

    // Generate mock analytics
    const analyticsService = require('./analyticsService');
    await analyticsService.generateMockAnalytics(scheduleId);

    return schedule;
  } catch (error) {
    throw new Error(`Failed to publish schedule: ${error.message}`);
  }
}

/**
 * Check và publish schedules đến hạn (background job)
 */
async function checkAndPublishDue() {
  try {
    // If using mock DB, use it directly
    if (global.usingMockDB && global.mockDB && global.mockDB.ScheduledPost) {
      const now = new Date();
      const allSchedules = await global.mockDB.ScheduledPost.find({});
      const dueSchedules = allSchedules.filter(s => 
        s.status === 'approved' && new Date(s.scheduledFor) <= now
      );
      
      console.log(`[Publisher Job] Found ${dueSchedules.length} schedules to publish`);
      
      const results = {
        published: [],
        failed: [],
      };
      
      for (const schedule of dueSchedules) {
        try {
          schedule.status = 'published';
          schedule.publishedAt = new Date();
          await global.mockDB.ScheduledPost.findByIdAndUpdate(schedule._id, schedule);
          
          // Generate mock analytics
          const analyticsService = require('./analyticsService');
          schedule.analytics = {
            views: Math.floor(Math.random() * 10000) + 100,
            likes: Math.floor(Math.random() * 500),
            shares: Math.floor(Math.random() * 100),
            comments: Math.floor(Math.random() * 50),
            lastUpdated: new Date(),
          };
          await global.mockDB.ScheduledPost.findByIdAndUpdate(schedule._id, schedule);
          
          results.published.push(schedule._id);
          console.log(`[Publisher Job] Published schedule ${schedule._id}`);
        } catch (error) {
          schedule.status = 'failed';
          schedule.publishError = error.message;
          await global.mockDB.ScheduledPost.findByIdAndUpdate(schedule._id, schedule);
          
          results.failed.push({ id: schedule._id, error: error.message });
          console.error(`[Publisher Job] Failed to publish schedule ${schedule._id}:`, error.message);
        }
      }
      
      return results;
    }
    
    const now = new Date();
    
    // Find all approved schedules that are due
    const dueSchedules = await ScheduledPost.find({
      scheduledFor: { $lte: now },
      status: 'approved'
    });

    console.log(`[Publisher Job] Found ${dueSchedules.length} schedules to publish`);

    const results = {
      published: [],
      failed: [],
    };

    for (const schedule of dueSchedules) {
      try {
        await schedule.publish();
        
        // Generate mock analytics
        const analyticsService = require('./analyticsService');
        await analyticsService.generateMockAnalytics(schedule._id);

        results.published.push(schedule._id);
        console.log(`[Publisher Job] Published schedule ${schedule._id}`);
      } catch (error) {
        schedule.status = 'failed';
        schedule.publishError = error.message;
        await schedule.save();
        
        results.failed.push({ id: schedule._id, error: error.message });
        console.error(`[Publisher Job] Failed to publish schedule ${schedule._id}:`, error.message);
      }
    }

    return results;
  } catch (error) {
    console.error('[Publisher Job] Error:', error.message);
    throw error;
  }
}

/**
 * Get statistics
 */
async function getScheduleStats() {
  try {
    const stats = await ScheduledPost.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const statsMap = {};
    stats.forEach(stat => {
      statsMap[stat._id] = stat.count;
    });

    return {
      total: stats.reduce((sum, stat) => sum + stat.count, 0),
      byStatus: statsMap,
      pending: statsMap['pending_review'] || 0,
      approved: statsMap['approved'] || 0,
      published: statsMap['published'] || 0,
    };
  } catch (error) {
    throw new Error(`Failed to get stats: ${error.message}`);
  }
}

module.exports = {
  createSchedule,
  getAllSchedules,
  getScheduleById,
  updateSchedule,
  updateScheduleStatus,
  deleteSchedule,
  getSchedulesByDateRange,
  getUpcomingSchedules,
  publishScheduledPost,
  checkAndPublishDue,
  getScheduleStats,
};

