/**
 * Migration: Update Ideas Status Enum
 * 
 * OLD: ['draft', 'in-progress', 'published']
 * NEW: ['new', 'selected', 'approved', 'archived']
 * 
 * Mapping:
 * - draft → new
 * - in-progress → selected
 * - published → approved
 */

const mongoose = require('mongoose');

async function up() {
  console.log('Starting Ideas status enum migration...');
  
  try {
    const Idea = mongoose.model('Idea');
    
    // Update all ideas with old status values
    const updates = [
      { oldStatus: 'draft', newStatus: 'new' },
      { oldStatus: 'in-progress', newStatus: 'selected' },
      { oldStatus: 'published', newStatus: 'approved' },
    ];

    for (const { oldStatus, newStatus } of updates) {
      const result = await Idea.updateMany(
        { status: oldStatus },
        { $set: { status: newStatus } }
      );
      console.log(`✅ Updated ${result.modifiedCount} ideas from '${oldStatus}' to '${newStatus}'`);
    }

    console.log('✅ Ideas status enum migration complete!');
  } catch (error) {
    console.error('❌ Migration failed:', error);
    throw error;
  }
}

async function down() {
  console.log('Rolling back Ideas status enum migration...');
  
  try {
    const Idea = mongoose.model('Idea');
    
    // Rollback: Reverse the mapping
    const updates = [
      { oldStatus: 'new', newStatus: 'draft' },
      { oldStatus: 'selected', newStatus: 'in-progress' },
      { oldStatus: 'approved', newStatus: 'published' },
      { oldStatus: 'archived', newStatus: 'draft' }, // Archived → draft (default)
    ];

    for (const { oldStatus, newStatus } of updates) {
      const result = await Idea.updateMany(
        { status: oldStatus },
        { $set: { status: newStatus } }
      );
      console.log(`✅ Rolled back ${result.modifiedCount} ideas from '${oldStatus}' to '${newStatus}'`);
    }

    console.log('✅ Rollback complete!');
  } catch (error) {
    console.error('❌ Rollback failed:', error);
    throw error;
  }
}

module.exports = { up, down };

