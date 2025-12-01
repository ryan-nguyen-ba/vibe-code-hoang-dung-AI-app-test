const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  getAllWebSources,
  getWebSource,
  createWebSource,
  updateWebSource,
  deleteWebSource,
} = require('../controllers/webSourceController');
const {
  createWebSourceValidation,
  updateWebSourceValidation,
} = require('../middleware/validators');

// All routes require authentication
router.use(protect);

// GET /api/web-sources - Get all web sources
router.get('/', getAllWebSources);

// GET /api/web-sources/:id - Get single web source
router.get('/:id', getWebSource);

// POST /api/web-sources - Create web source
router.post('/', createWebSourceValidation, createWebSource);

// PUT /api/web-sources/:id - Update web source
router.put('/:id', updateWebSourceValidation, updateWebSource);

// DELETE /api/web-sources/:id - Delete web source
router.delete('/:id', deleteWebSource);

module.exports = router;





