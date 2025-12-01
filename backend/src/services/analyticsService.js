const ScheduledPost = require('../models/ScheduledPost');

/**
 * Analytics Service
 * Generate và quản lý mock analytics data cho scheduled posts
 */

/**
 * Generate random analytics data (mock)
 */
function generateRandomAnalytics() {
  const views = Math.floor(Math.random() * 10000) + 100; // 100-10,000 views
  const likes = Math.floor(Math.random() * views * 0.1); // 0-10% like rate
  const shares = Math.floor(Math.random() * likes * 0.3); // 0-30% of likes
  const comments = Math.floor(Math.random() * likes * 0.2); // 0-20% of likes
  
  const engagement = likes + shares + comments;
  const engagementRate = views > 0 ? ((engagement / views) * 100).toFixed(2) : 0;

  return {
    views,
    likes,
    shares,
    comments,
    engagementRate: parseFloat(engagementRate),
    lastUpdated: new Date(),
  };
}

/**
 * Generate mock analytics cho một scheduled post
 */
async function generateMockAnalytics(scheduleId) {
  try {
    const schedule = await ScheduledPost.findById(scheduleId);
    
    if (!schedule) {
      throw new Error('Schedule not found');
    }

    if (schedule.status !== 'published') {
      throw new Error('Can only generate analytics for published posts');
    }

    // Generate random analytics
    const analytics = generateRandomAnalytics();
    
    schedule.analytics = analytics;
    await schedule.save();

    return analytics;
  } catch (error) {
    throw new Error(`Failed to generate analytics: ${error.message}`);
  }
}

/**
 * Update analytics cho một post (simulate real-time updates)
 */
async function updateAnalytics(scheduleId) {
  try {
    const schedule = await ScheduledPost.findById(scheduleId);
    
    if (!schedule) {
      throw new Error('Schedule not found');
    }

    if (schedule.status !== 'published') {
      throw new Error('Can only update analytics for published posts');
    }

    // Simulate growth: increase existing metrics
    const currentAnalytics = schedule.analytics;
    const growthFactor = 1 + (Math.random() * 0.2); // 0-20% growth

    schedule.analytics = {
      views: Math.floor(currentAnalytics.views * growthFactor),
      likes: Math.floor(currentAnalytics.likes * growthFactor),
      shares: Math.floor(currentAnalytics.shares * growthFactor),
      comments: Math.floor(currentAnalytics.comments * growthFactor),
      lastUpdated: new Date(),
    };

    // Recalculate engagement rate
    const engagement = schedule.analytics.likes + schedule.analytics.shares + schedule.analytics.comments;
    schedule.analytics.engagementRate = ((engagement / schedule.analytics.views) * 100).toFixed(2);

    await schedule.save();

    return schedule.analytics;
  } catch (error) {
    throw new Error(`Failed to update analytics: ${error.message}`);
  }
}

/**
 * Lấy analytics của một post
 */
async function getAnalyticsByPost(scheduleId) {
  try {
    // Mock DB branch
    if (global.usingMockDB && global.mockDB && global.mockDB.ScheduledPost) {
      const schedule = await global.mockDB.ScheduledPost.findById(scheduleId);
      
      if (!schedule) {
        throw new Error('Schedule not found');
      }

      return {
        id: schedule._id,
        tweetContent: schedule.tweetContent,
        idea: schedule.ideaId || null,
        scheduledFor: schedule.scheduledFor,
        publishedAt: schedule.publishedAt,
        status: schedule.status,
        analytics: schedule.analytics || {},
      };
    }

    const schedule = await ScheduledPost.findById(scheduleId)
      .select('tweetContent scheduledFor publishedAt status analytics')
      .populate('ideaId', 'title category');
    
    if (!schedule) {
      throw new Error('Schedule not found');
    }

    return {
      id: schedule._id,
      tweetContent: schedule.tweetContent,
      idea: schedule.ideaId,
      scheduledFor: schedule.scheduledFor,
      publishedAt: schedule.publishedAt,
      status: schedule.status,
      analytics: schedule.analytics,
    };
  } catch (error) {
    throw new Error(`Failed to get analytics: ${error.message}`);
  }
}

/**
 * Lấy tổng quan analytics (dashboard overview)
 */
async function getAnalyticsOverview() {
  try {
    let publishedPosts;

    // Mock DB branch
    if (global.usingMockDB && global.mockDB && global.mockDB.ScheduledPost) {
      const all = await global.mockDB.ScheduledPost.find({});
      publishedPosts = all.filter(p => p.status === 'published');
    } else {
      // Get all published posts (Mongo)
      publishedPosts = await ScheduledPost.find({ status: 'published' });
    }

    if (publishedPosts.length === 0) {
      return {
        totalPosts: 0,
        totalViews: 0,
        totalLikes: 0,
        totalShares: 0,
        totalComments: 0,
        totalEngagement: 0,
        avgEngagementRate: 0,
        topPosts: [],
        recentPosts: [],
        engagementTrend: [],
      };
    }

    // Calculate totals
    const totals = publishedPosts.reduce((acc, post) => {
      return {
        views: acc.views + (post.analytics.views || 0),
        likes: acc.likes + (post.analytics.likes || 0),
        shares: acc.shares + (post.analytics.shares || 0),
        comments: acc.comments + (post.analytics.comments || 0),
      };
    }, { views: 0, likes: 0, shares: 0, comments: 0 });

    const totalEngagement = totals.likes + totals.shares + totals.comments;
    const avgEngagementRate = totals.views > 0 
      ? ((totalEngagement / totals.views) * 100).toFixed(2) 
      : 0;

    // Top performing posts (by engagement rate)
    const topPosts = publishedPosts
      .sort((a, b) => (b.analytics.engagementRate || 0) - (a.analytics.engagementRate || 0))
      .slice(0, 5)
      .map(post => ({
        id: post._id,
        tweetContent: post.tweetContent.substring(0, 100) + '...',
        publishedAt: post.publishedAt,
        analytics: post.analytics,
      }));

    // Recent posts (last 10)
    const recentPosts = publishedPosts
      .sort((a, b) => b.publishedAt - a.publishedAt)
      .slice(0, 10)
      .map(post => ({
        id: post._id,
        tweetContent: post.tweetContent.substring(0, 100) + '...',
        publishedAt: post.publishedAt,
        analytics: post.analytics,
      }));

    // Engagement trend (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const recentPublished = publishedPosts.filter(post => 
      post.publishedAt >= sevenDaysAgo
    );

    const engagementTrend = generateEngagementTrend(recentPublished);

    return {
      totalPosts: publishedPosts.length,
      totalViews: totals.views,
      totalLikes: totals.likes,
      totalShares: totals.shares,
      totalComments: totals.comments,
      totalEngagement,
      avgEngagementRate: parseFloat(avgEngagementRate),
      topPosts,
      recentPosts,
      engagementTrend,
    };
  } catch (error) {
    throw new Error(`Failed to get analytics overview: ${error.message}`);
  }
}

/**
 * Generate engagement trend data for charts
 */
function generateEngagementTrend(posts) {
  const trend = [];
  const today = new Date();

  // Generate last 7 days
  for (let i = 6; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateKey = date.toISOString().split('T')[0];

    // Filter posts published on this date
    const dayPosts = posts.filter(post => {
      const postDate = post.publishedAt.toISOString().split('T')[0];
      return postDate === dateKey;
    });

    // Calculate totals for the day
    const dayTotals = dayPosts.reduce((acc, post) => {
      return {
        views: acc.views + (post.analytics.views || 0),
        likes: acc.likes + (post.analytics.likes || 0),
        shares: acc.shares + (post.analytics.shares || 0),
        comments: acc.comments + (post.analytics.comments || 0),
      };
    }, { views: 0, likes: 0, shares: 0, comments: 0 });

    const engagement = dayTotals.likes + dayTotals.shares + dayTotals.comments;
    const engagementRate = dayTotals.views > 0
      ? ((engagement / dayTotals.views) * 100).toFixed(2)
      : 0;

    trend.push({
      date: dateKey,
      posts: dayPosts.length,
      views: dayTotals.views,
      likes: dayTotals.likes,
      shares: dayTotals.shares,
      comments: dayTotals.comments,
      engagement,
      engagementRate: parseFloat(engagementRate),
    });
  }

  return trend;
}

/**
 * Lấy analytics theo time range
 */
async function getAnalyticsByTimeRange(startDate, endDate) {
  try {
    const start = new Date(`${startDate}T00:00:00`);
    const end = new Date(`${endDate}T23:59:59.999`);

    let posts;

    if (global.usingMockDB && global.mockDB && global.mockDB.ScheduledPost) {
      const all = await global.mockDB.ScheduledPost.find({});
      posts = all.filter(p => 
        p.status === 'published' &&
        p.publishedAt &&
        new Date(p.publishedAt) >= start &&
        new Date(p.publishedAt) <= end
      );
    } else {
      posts = await ScheduledPost.find({
        status: 'published',
        publishedAt: {
          $gte: start,
          $lte: end,
        }
      }).populate('ideaId', 'title category');
    }

    const analytics = posts.map(post => ({
      id: post._id,
      tweetContent: post.tweetContent,
      idea: post.ideaId,
      publishedAt: post.publishedAt,
      analytics: post.analytics,
    }));

    return analytics;
  } catch (error) {
    throw new Error(`Failed to get analytics by time range: ${error.message}`);
  }
}

/**
 * Simulate real-time analytics update for all published posts
 * (Can be run as background job)
 */
async function simulateRealTimeUpdates() {
  try {
    const publishedPosts = await ScheduledPost.find({ 
      status: 'published',
      'analytics.lastUpdated': { 
        $lte: new Date(Date.now() - 5 * 60 * 1000) // Updated more than 5 mins ago
      }
    });

    console.log(`[Analytics Job] Updating analytics for ${publishedPosts.length} posts`);

    for (const post of publishedPosts) {
      await updateAnalytics(post._id);
    }

    return { updated: publishedPosts.length };
  } catch (error) {
    console.error('[Analytics Job] Error:', error.message);
    throw error;
  }
}

module.exports = {
  generateMockAnalytics,
  updateAnalytics,
  getAnalyticsByPost,
  getAnalyticsOverview,
  getAnalyticsByTimeRange,
  simulateRealTimeUpdates,
};

