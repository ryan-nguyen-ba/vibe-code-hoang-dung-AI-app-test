const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  getAllBriefs,
  getBrief,
  createBrief,
  updateBrief,
  deleteBrief,
} = require('../controllers/briefController');
const {
  createBriefValidation,
} = require('../middleware/validators');

// All routes require authentication
router.use(protect);

// GET /api/briefs - Get all content briefs
router.get('/', getAllBriefs);

// GET /api/briefs/:id - Get single content brief
router.get('/:id', getBrief);

// POST /api/briefs - Create content brief
router.post('/', createBriefValidation, createBrief);

// PUT /api/briefs/:id - Update content brief
router.put('/:id', createBriefValidation, updateBrief);

// DELETE /api/briefs/:id - Delete content brief
router.delete('/:id', deleteBrief);

module.exports = router;





