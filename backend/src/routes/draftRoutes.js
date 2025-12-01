const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  getAllDrafts,
  getDraft,
  createDraft,
  updateDraft,
  deleteDraft,
} = require('../controllers/draftController');
const {
  createDraftValidation,
} = require('../middleware/validators');

// All routes require authentication
router.use(protect);

// GET /api/drafts - Get all drafts
router.get('/', getAllDrafts);

// GET /api/drafts/:id - Get single draft
router.get('/:id', getDraft);

// POST /api/drafts - Create draft
router.post('/', createDraftValidation, createDraft);

// PUT /api/drafts/:id - Update draft
router.put('/:id', createDraftValidation, updateDraft);

// DELETE /api/drafts/:id - Delete draft
router.delete('/:id', deleteDraft);

module.exports = router;





