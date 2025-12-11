const express = require('express');
const router = express.Router();
const {
  getAllContentPlans,
  getContentPlanById,
  getContentPlansByIdeaId,
  createContentPlan,
  updateContentPlan,
  deleteContentPlan,
  getStats,
  generateContentPlanFromIdea,
} = require('../controllers/contentPlanController');
const {
  createContentPlanValidation,
  updateContentPlanValidation,
} = require('../middleware/validators');
const { protect } = require('../middleware/auth');
const mockAuth = require('../middleware/mockAuth');

// Protect tất cả routes - yêu cầu authentication
// TEMPORARY: Using mock auth for testing without authentication
// router.use(protect); // Real auth (requires login)
router.use(mockAuth); // Mock auth (auto-login as test user)

// Route cho thống kê (đặt trước /:id để tránh conflict)
router.get('/stats', getStats);

// Route để AI tự động tạo kế hoạch từ idea (đặt trước /:id)
router.post('/generate', generateContentPlanFromIdea);

// Route để lấy tất cả plans theo idea_id
router.get('/idea/:ideaId', getContentPlansByIdeaId);

// Routes cho CRUD operations
router
  .route('/')
  .get(getAllContentPlans)
  .post(createContentPlanValidation, createContentPlan);

router
  .route('/:id')
  .get(getContentPlanById)
  .put(updateContentPlanValidation, updateContentPlan)
  .delete(deleteContentPlan);

module.exports = router;


