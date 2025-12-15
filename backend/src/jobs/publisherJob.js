const scheduleService = require('../services/scheduleService');

/**
 * Publisher Background Job
 * Chạy định kỳ để check và publish schedules đến hạn
 */

async function runPublisherJob() {
  console.log('[Publisher Job] Running at', new Date().toISOString());
  
  try {
    const results = await scheduleService.checkAndPublishDue();
    
    if (results.published.length > 0) {
      console.log(`[Publisher Job] Successfully published ${results.published.length} posts`);
    }
    
    if (results.failed.length > 0) {
      console.error(`[Publisher Job] Failed to publish ${results.failed.length} posts`);
      results.failed.forEach(fail => {
        console.error(`  - Schedule ${fail.id}: ${fail.error}`);
      });
    }
    
    return results;
  } catch (error) {
    console.error('[Publisher Job] Error running job:', error.message);
    throw error;
  }
}

/**
 * Start publisher job with interval
 * Default: run every 1 minute
 */
function startPublisherJob(intervalMs = 60000) {
  console.log(`[Publisher Job] Starting with interval: ${intervalMs}ms (${intervalMs / 1000}s)`);
  
  // Run immediately on start
  runPublisherJob().catch(err => {
    console.error('[Publisher Job] Initial run failed:', err);
  });
  
  // Then run on interval
  const jobInterval = setInterval(() => {
    runPublisherJob().catch(err => {
      console.error('[Publisher Job] Scheduled run failed:', err);
    });
  }, intervalMs);
  
  return jobInterval;
}

/**
 * Stop publisher job
 */
function stopPublisherJob(jobInterval) {
  if (jobInterval) {
    clearInterval(jobInterval);
    console.log('[Publisher Job] Stopped');
  }
}

module.exports = {
  runPublisherJob,
  startPublisherJob,
  stopPublisherJob,
};









