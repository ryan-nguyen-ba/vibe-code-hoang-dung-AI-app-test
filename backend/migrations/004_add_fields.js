/**
 * Migration: Add Missing Fields to Models
 * 
 * Idea Model:
 * - Add linked_brief_id (ObjectId ref to ContentBrief)
 * 
 * ContentBrief Model:
 * - Add idea_id (ObjectId ref to Idea)
 * - Add industry (String)
 * - Add persona (String)
 * - Add references (Array of ObjectId ref to Document)
 */

const mongoose = require('mongoose');

async function up() {
  console.log('Starting field additions migration...');
  
  try {
    const Idea = mongoose.model('Idea');
    const ContentBrief = mongoose.model('ContentBrief');
    
    // Add linked_brief_id to all ideas (default null)
    const ideaResult = await Idea.updateMany(
      { linked_brief_id: { $exists: false } },
      { $set: { linked_brief_id: null } }
    );
    console.log(`✅ Added linked_brief_id to ${ideaResult.modifiedCount} ideas`);

    // Add new fields to briefs
    const briefResult = await ContentBrief.updateMany(
      { 
        $or: [
          { idea_id: { $exists: false } },
          { industry: { $exists: false } },
          { persona: { $exists: false } },
          { references: { $exists: false } }
        ]
      },
      { 
        $set: { 
          idea_id: null,
          industry: '',
          persona: '',
          references: []
        } 
      }
    );
    console.log(`✅ Added new fields to ${briefResult.modifiedCount} briefs`);

    // Migrate relatedIdeas[0] to idea_id for briefs that have relatedIdeas
    const briefsWithRelated = await ContentBrief.find({ 
      relatedIdeas: { $exists: true, $ne: [] },
      idea_id: null
    });

    for (const brief of briefsWithRelated) {
      if (brief.relatedIdeas && brief.relatedIdeas.length > 0) {
        await ContentBrief.updateOne(
          { _id: brief._id },
          { $set: { idea_id: brief.relatedIdeas[0] } }
        );
      }
    }
    console.log(`✅ Migrated idea_id for ${briefsWithRelated.length} briefs from relatedIdeas`);

    console.log('✅ Field additions migration complete!');
  } catch (error) {
    console.error('❌ Migration failed:', error);
    throw error;
  }
}

async function down() {
  console.log('Rolling back field additions...');
  
  try {
    const Idea = mongoose.model('Idea');
    const ContentBrief = mongoose.model('ContentBrief');
    
    // Remove linked_brief_id from ideas
    await Idea.updateMany(
      {},
      { $unset: { linked_brief_id: '' } }
    );
    console.log('✅ Removed linked_brief_id from ideas');

    // Remove new fields from briefs
    await ContentBrief.updateMany(
      {},
      { $unset: { idea_id: '', industry: '', persona: '', references: '' } }
    );
    console.log('✅ Removed new fields from briefs');

    console.log('✅ Rollback complete!');
  } catch (error) {
    console.error('❌ Rollback failed:', error);
    throw error;
  }
}

module.exports = { up, down };

