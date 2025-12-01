/**
 * AI Routes - Endpoints for AI content generation
 */

const express = require('express');
const router = express.Router();
const {
  getProviders,
  generateContent,
  generateTweetContent,
  generateTweetVariations,
  healthCheck,
} = require('../controllers/aiController');

/**
 * @route   GET /api/ai/providers
 * @desc    Get available AI providers
 * @example GET /api/ai/providers
 */
router.get('/providers', getProviders);

/**
 * @route   GET /api/ai/health
 * @desc    Health check all providers
 * @example GET /api/ai/health
 */
router.get('/health', healthCheck);

/**
 * @route   POST /api/ai/generate
 * @desc    Generate content with custom prompt
 * @example POST /api/ai/generate
 *          Body: {
 *            "prompt": "Viết một bài thơ về mùa xuân",
 *            "provider": "gemini",
 *            "temperature": 0.7
 *          }
 */
router.post('/generate', generateContent);

/**
 * @route   POST /api/ai/generate-tweet
 * @desc    Generate a single tweet
 * @example POST /api/ai/generate-tweet
 *          Body: {
 *            "content": "AI đang thay đổi thế giới...",
 *            "tone": "casual",
 *            "provider": "gemini"
 *          }
 */
router.post('/generate-tweet', generateTweetContent);

/**
 * @route   POST /api/ai/generate-tweet-variations
 * @desc    Generate multiple tweet variations
 * @example POST /api/ai/generate-tweet-variations
 *          Body: {
 *            "content": "AI đang thay đổi thế giới...",
 *            "tone": "casual",
 *            "count": 3,
 *            "provider": "gemini"
 *          }
 */
router.post('/generate-tweet-variations', generateTweetVariations);

module.exports = router;






