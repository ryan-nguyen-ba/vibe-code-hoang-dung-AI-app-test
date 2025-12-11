const mongoose = require('mongoose');
const mockDB = require('./mock-db');

let usingMockDB = false;

const connectDB = async () => {
  // If no MongoDB URI configured, use mock DB immediately
  if (!process.env.MONGODB_URI) {
    console.log('⚠️  No MONGODB_URI configured, using Mock Database');
    await mockDB.connect();
    usingMockDB = true;
    global.mockDB = mockDB;
    global.usingMockDB = true;
    return;
  }

  // Try to connect to MongoDB with timeout
  try {
    console.log('🔄 Attempting to connect to MongoDB...');
    
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000, // 5 second timeout instead of 10s default
      socketTimeoutMS: 5000,
    });

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`⚠️  MongoDB connection failed: ${error.message}`);
    console.log('📦 Falling back to Mock Database (In-Memory)');
    console.log('💡 Tip: Install and start MongoDB with: brew services start mongodb-community');
    
    // Completely disable mongoose buffering and disconnect
    mongoose.set('bufferCommands', false);
    mongoose.set('bufferTimeoutMS', 0);
    await mongoose.disconnect().catch(() => {});
    
    await mockDB.connect();
    usingMockDB = true;
    global.mockDB = mockDB;
    global.usingMockDB = true;
  }
};

module.exports = connectDB;
module.exports.isUsingMockDB = () => usingMockDB;

