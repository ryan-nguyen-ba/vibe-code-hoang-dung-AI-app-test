/**
 * Migration: Update Briefs Status Enum
 * 
 * OLD: ['draft', 'completed', 'archived']
 * NEW: ['draft', 'in_review', 'approved']
 * 
 * Mapping:
 * - draft → draft (unchanged)
 * - completed → approved
 * - archived → draft (demote to draft for re-review)
 */

const mongoose = require('mongoose');

async function up() {
  console.log('Starting Briefs status enum migration...');
  
  try {
    const ContentBrief = mongoose.model('ContentBrief');
    
    // Update briefs with old status values
    const updates = [
      { oldStatus: 'completed', newStatus: 'approved' },
      { oldStatus: 'archived', newStatus: 'draft' },
    ];

    for (const { oldStatus, newStatus } of updates) {
      const result = await ContentBrief.updateMany(
        { status: oldStatus },
        { $set: { status: newStatus } }
      );
      console.log(`✅ Updated ${result.modifiedCount} briefs from '${oldStatus}' to '${newStatus}'`);
    }

    console.log('✅ Briefs status enum migration complete!');
  } catch (error) {
    console.error('❌ Migration failed:', error);
    throw error;
  }
}

async function down() {
  console.log('Rolling back Briefs status enum migration...');
  
  try {
    const ContentBrief = mongoose.model('ContentBrief');
    
    // Rollback: Reverse the mapping
    const updates = [
      { oldStatus: 'approved', newStatus: 'completed' },
      { oldStatus: 'in_review', newStatus: 'draft' },
    ];

    for (const { oldStatus, newStatus } of updates) {
      const result = await ContentBrief.updateMany(
        { status: oldStatus },
        { $set: { status: newStatus } }
      );
      console.log(`✅ Rolled back ${result.modifiedCount} briefs from '${oldStatus}' to '${newStatus}'`);
    }

    console.log('✅ Rollback complete!');
  } catch (error) {
    console.error('❌ Rollback failed:', error);
    throw error;
  }
}

module.exports = { up, down };

