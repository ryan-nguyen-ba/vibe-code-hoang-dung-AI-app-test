const express = require('express');
const router = express.Router();
const mockAuth = require('../middleware/mockAuth');
const {
  getAllContents,
  getContentById,
  createContent,
  updateContent,
  deleteContent,
  getContentStats,
} = require('../controllers/contentController');

// Use mockAuth for all content routes
router.use(mockAuth);

// Routes
router.route('/').get(getAllContents).post(createContent);
router.get('/stats', getContentStats);
router.route('/:id').get(getContentById).put(updateContent).delete(deleteContent);

module.exports = router;
