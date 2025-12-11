const express = require('express');
const router = express.Router();
const {
  getAllIdeas,
  getIdeaById,
  createIdea,
  updateIdea,
  deleteIdea,
  getStats,
  convertToBrief,
} = require('../controllers/ideaController');
const {
  createIdeaValidation,
  updateIdeaValidation,
} = require('../middleware/validators');
const { protect } = require('../middleware/auth');
const mockAuth = require('../middleware/mockAuth');

// Protect tất cả routes - yêu cầu authentication
// TEMPORARY: Using mock auth for testing without authentication
// router.use(protect); // Real auth (requires login)
router.use(mockAuth); // Mock auth (auto-login as test user)

// Route cho thống kê (đặt trước /:id để tránh conflict)
router.get('/stats', getStats);

// Routes cho CRUD operations
router.route('/').get(getAllIdeas).post(createIdeaValidation, createIdea);

router
  .route('/:id')
  .get(getIdeaById)
  .put(updateIdeaValidation, updateIdea)
  .delete(deleteIdea);

// Convert idea to brief
router.post('/:id/convert-to-brief', convertToBrief);

module.exports = router;

