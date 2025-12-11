require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/database');
const authRoutes = require('./routes/authRoutes');
const ideaRoutes = require('./routes/ideaRoutes');
const testRoutes = require('./routes/testRoutes');
const aiRoutes = require('./routes/aiRoutes');
const scheduleRoutes = require('./routes/scheduleRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const briefRoutes = require('./routes/briefRoutes');
const contentPlanRoutes = require('./routes/contentPlanRoutes');
const packRoutes = require('./routes/packRoutes');
const documentRoutes = require('./routes/documentRoutes');
const versionRoutes = require('./routes/versionRoutes');
const publishEventRoutes = require('./routes/publishEventRoutes');
const derivativeTemplateRoutes = require('./routes/derivativeTemplateRoutes');
const contentRoutes = require('./routes/contentRoutes');
const errorHandler = require('./middleware/errorHandler');
const { startPublisherJob } = require('./jobs/publisherJob');

// Khởi tạo Express app
const app = express();

// Middleware
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:5173', 'http://127.0.0.1:3000', 'http://127.0.0.1:5173'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
})); // Enable CORS cho frontend
app.use(express.json()); // Parse JSON bodies
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded bodies

// Routes
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to Idea Management API with AI Integration',
    version: '3.0.0',
    endpoints: {
      auth: {
        register: 'POST /api/auth/register',
        login: 'POST /api/auth/login',
        me: 'GET /api/auth/me',
        logout: 'POST /api/auth/logout',
      },
      ideas: {
        getAll: 'GET /api/ideas',
        create: 'POST /api/ideas',
        getOne: 'GET /api/ideas/:id',
        update: 'PUT /api/ideas/:id',
        delete: 'DELETE /api/ideas/:id',
        stats: 'GET /api/ideas/stats',
      },
      ai: {
        providers: 'GET /api/ai/providers',
        health: 'GET /api/ai/health',
        generate: 'POST /api/ai/generate',
        generateTweet: 'POST /api/ai/generate-tweet',
        generateVariations: 'POST /api/ai/generate-tweet-variations',
      },
      schedules: {
        create: 'POST /api/schedules',
        getAll: 'GET /api/schedules',
        getOne: 'GET /api/schedules/:id',
        update: 'PUT /api/schedules/:id',
        delete: 'DELETE /api/schedules/:id',
        updateStatus: 'PUT /api/schedules/:id/status',
        calendar: 'GET /api/schedules/calendar',
        upcoming: 'GET /api/schedules/upcoming',
        publish: 'POST /api/schedules/:id/publish',
        stats: 'GET /api/schedules/stats',
      },
      analytics: {
        overview: 'GET /api/analytics/overview',
        post: 'GET /api/analytics/post/:id',
        timerange: 'GET /api/analytics/timerange',
      },
      contentPlans: {
        getAll: 'GET /api/content-plans',
        getOne: 'GET /api/content-plans/:id',
        getByIdea: 'GET /api/content-plans/idea/:ideaId',
        create: 'POST /api/content-plans',
        update: 'PUT /api/content-plans/:id',
        delete: 'DELETE /api/content-plans/:id',
        stats: 'GET /api/content-plans/stats',
      },
    },
    note: 'AI endpoints support: OpenAI, Gemini, Anthropic, Deepseek. Schedules auto-publish when due.',
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/ai', aiRoutes);
// Use test routes (no auth required) for demo
app.use('/api/ideas', testRoutes);
// app.use('/api/ideas', ideaRoutes); // Real routes (requires auth)
app.use('/api/schedules', scheduleRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/briefs', briefRoutes);
app.use('/api/content-plans', contentPlanRoutes);
app.use('/api/packs', packRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/versions', versionRoutes);
app.use('/api/publish-events', publishEventRoutes);
app.use('/api/derivative-templates', derivativeTemplateRoutes);
app.use('/api/contents', contentRoutes);

// Error Handler (phải đặt sau tất cả routes)
app.use(errorHandler);

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

// Start server after DB connection
// Default to 5001 (port 5000 is used by macOS AirPlay)
const PORT = process.env.PORT || 5001;

async function startServer() {
  // Wait for DB to connect (mock or real)
  await connectDB();
  
  const server = app.listen(PORT, () => {
    console.log(`🚀 Server đang chạy trên port ${PORT}`);
    console.log(`📍 Environment: ${process.env.NODE_ENV || 'development'}`);
    
    // Start publisher job now that DB is ready
    const publisherInterval = startPublisherJob(60000); // Check every 1 minute
    app.set('publisherInterval', publisherInterval);
  });
  
  return server;
}

const server = startServer();

// Handle unhandled promise rejections
process.on('unhandledRejection', async (err, promise) => {
  console.log(`❌ Error: ${err.message}`);
  // Đóng server và exit process
  const srv = await server;
  if (srv) {
    srv.close(() => process.exit(1));
  } else {
    process.exit(1);
  }
});

