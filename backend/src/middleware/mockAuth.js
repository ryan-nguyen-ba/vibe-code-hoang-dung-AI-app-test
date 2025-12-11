// Mock authentication middleware for testing without real users
const mongoose = require('mongoose');

const mockAuth = (req, res, next) => {
  // Create a mock user object with valid MongoDB ObjectId
  const userId = '507f1f77bcf86cd799439011'; // Valid ObjectId format
  req.user = {
    _id: userId,
    id: userId, // Support both .id and ._id for compatibility
    name: 'Test User',
    email: 'test@example.com',
  };
  next();
};

module.exports = mockAuth;

