const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  getAllRules,
  getRule,
  createRule,
  updateRule,
  deleteRule,
} = require('../controllers/ruleController');
const {
  createRuleValidation,
} = require('../middleware/validators');

// All routes require authentication
router.use(protect);

// GET /api/rules - Get all rules
router.get('/', getAllRules);

// GET /api/rules/:id - Get single rule
router.get('/:id', getRule);

// POST /api/rules - Create rule
router.post('/', createRuleValidation, createRule);

// PUT /api/rules/:id - Update rule
router.put('/:id', createRuleValidation, updateRule);

// DELETE /api/rules/:id - Delete rule
router.delete('/:id', deleteRule);

module.exports = router;





