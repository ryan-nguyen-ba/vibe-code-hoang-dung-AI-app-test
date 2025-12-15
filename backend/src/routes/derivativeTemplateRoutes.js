const express = require('express');
const router = express.Router();
const derivativeTemplateController = require('../controllers/derivativeTemplateController');
const mockAuth = require('../middleware/mockAuth');

// All routes require authentication
router.use(mockAuth);

/**
 * @route   GET /api/derivative-templates
 * @desc    Get all derivative templates
 * @access  Private
 */
router.get('/', derivativeTemplateController.getAllTemplates);

/**
 * @route   GET /api/derivative-templates/:id
 * @desc    Get a single derivative template
 * @access  Private
 */
router.get('/:id', derivativeTemplateController.getTemplate);

/**
 * @route   POST /api/derivative-templates
 * @desc    Create a new derivative template
 * @access  Private
 */
router.post('/', derivativeTemplateController.createTemplate);

/**
 * @route   PUT /api/derivative-templates/:id
 * @desc    Update a derivative template
 * @access  Private
 */
router.put('/:id', derivativeTemplateController.updateTemplate);

/**
 * @route   DELETE /api/derivative-templates/:id
 * @desc    Delete a derivative template
 * @access  Private
 */
router.delete('/:id', derivativeTemplateController.deleteTemplate);

module.exports = router;


