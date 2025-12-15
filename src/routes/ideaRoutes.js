const express = require('express');
const router = express.Router();
const {
  getAllIdeas,
  getIdeaById,
  createIdea,
  updateIdea,
  deleteIdea,
  getStats,
} = require('../controllers/ideaController');
const {
  createIdeaValidation,
  updateIdeaValidation,
} = require('../middleware/validators');

// Route cho thống kê (đặt trước /:id để tránh conflict)
router.get('/stats', getStats);

// Routes cho CRUD operations
router.route('/').get(getAllIdeas).post(createIdeaValidation, createIdea);

router
  .route('/:id')
  .get(getIdeaById)
  .put(updateIdeaValidation, updateIdea)
  .delete(deleteIdea);

module.exports = router;










