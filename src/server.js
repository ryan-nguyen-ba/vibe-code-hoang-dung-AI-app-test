require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/database');
const ideaRoutes = require('./routes/ideaRoutes');
const errorHandler = require('./middleware/errorHandler');

// Kết nối database
connectDB();

// Khởi tạo Express app
const app = express();

// Middleware
app.use(cors()); // Enable CORS cho tất cả origins
app.use(express.json()); // Parse JSON bodies
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded bodies

// Routes
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to Idea Management API',
    version: '1.0.0',
    endpoints: {
      ideas: '/api/ideas',
      stats: '/api/ideas/stats',
    },
  });
});

app.use('/api/ideas', ideaRoutes);

// Error Handler (phải đặt sau tất cả routes)
app.use(errorHandler);

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

// Start server
const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
  console.log(`🚀 Server đang chạy trên port ${PORT}`);
  console.log(`📍 Environment: ${process.env.NODE_ENV || 'development'}`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
  console.log(`❌ Error: ${err.message}`);
  // Đóng server và exit process
  server.close(() => process.exit(1));
});










