const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const mockAuth = require('../middleware/mockAuth');
const {
  getAllBriefs,
  getBrief,
  createBrief,
  updateBrief,
  deleteBrief,
  getBriefsWithoutPack,
  aiGenerate,
} = require('../controllers/briefController');
const {
  createBriefValidation,
} = require('../middleware/validators');

// Protect tất cả routes - yêu cầu authentication
// TEMPORARY: Using mock auth for testing without authentication
// router.use(protect); // Real auth (requires login)
router.use(mockAuth); // Mock auth (auto-login as test user)

// GET /api/briefs - Get all content briefs
router.get('/', getAllBriefs);

// GET /api/briefs/without-pack - Get briefs without linked content pack
router.get('/without-pack', getBriefsWithoutPack);

// POST /api/briefs/ai-generate - AI generate brief from idea
router.post('/ai-generate', aiGenerate);

// GET /api/briefs/:id - Get single content brief
router.get('/:id', getBrief);

// POST /api/briefs - Create content brief
router.post('/', createBriefValidation, createBrief);

// PUT /api/briefs/:id - Update content brief
router.put('/:id', createBriefValidation, updateBrief);

// DELETE /api/briefs/:id - Delete content brief
router.delete('/:id', deleteBrief);

module.exports = router;





