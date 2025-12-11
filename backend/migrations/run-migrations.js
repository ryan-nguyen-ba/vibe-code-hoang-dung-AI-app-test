/**
 * Migration Runner
 * 
 * Usage:
 *   node run-migrations.js up    // Run all migrations
 *   node run-migrations.js down  // Rollback all migrations
 */

const mongoose = require('mongoose');
require('dotenv').config();

// Import all migrations in order
const migrations = [
  require('./002_ideas_status_enum'),
  require('./003_briefs_status_enum'),
  require('./004_add_fields'),
];

async function runMigrations(direction = 'up') {
  try {
    // Connect to database
    const dbUri = process.env.MONGODB_URI || process.env.DB_URI || 'mongodb://localhost:27017/ai_content_studio';
    console.log(`📡 Connecting to database...`);
    await mongoose.connect(dbUri);
    console.log('✅ Connected to database');

    // Load models
    require('../src/models/Idea');
    require('../src/models/ContentBrief');

    console.log(`\n🚀 Running migrations (${direction})...\n`);

    if (direction === 'up') {
      for (const migration of migrations) {
        await migration.up();
        console.log('');
      }
    } else if (direction === 'down') {
      for (const migration of migrations.reverse()) {
        await migration.down();
        console.log('');
      }
    }

    console.log('✅ All migrations completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

// Get direction from command line
const direction = process.argv[2] || 'up';

if (!['up', 'down'].includes(direction)) {
  console.error('❌ Invalid direction. Use "up" or "down"');
  process.exit(1);
}

runMigrations(direction);

