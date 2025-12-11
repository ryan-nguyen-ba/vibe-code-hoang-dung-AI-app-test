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
  generateIdeas,
  generateBrief,
  generatePack,
  generateDerivatives,
} = require('../controllers/aiController');
const mockAuth = require('../middleware/mockAuth');

// Apply mock auth to routes that need user context
router.use(mockAuth);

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

/**
 * @route   POST /api/ai/generate-ideas
 * @desc    Generate content ideas from persona/industry
 * @example POST /api/ai/generate-ideas
 *          Body: {
 *            "persona": "Marketing Manager",
 *            "industry": "Technology",
 *            "count": 5,
 *            "provider": "openai"
 *          }
 */
router.post('/generate-ideas', generateIdeas);

/**
 * @route   POST /api/ai/generate-brief
 * @desc    Generate brief from idea
 * @example POST /api/ai/generate-brief
 *          Body: {
 *            "ideaId": "123",
 *            "ideaTitle": "AI Trends 2024",
 *            "ideaDescription": "Overview of AI trends",
 *            "persona": "CEO",
 *            "industry": "Technology"
 *          }
 */
router.post('/generate-brief', generateBrief);

/**
 * @route   POST /api/ai/generate-pack
 * @desc    Generate content pack from brief
 * @example POST /api/ai/generate-pack
 *          Body: {
 *            "briefId": "456",
 *            "title": "AI Trends 2024",
 *            "objective": "Educate readers about AI",
 *            "audience": "Business leaders",
 *            "keyPoints": ["Point 1", "Point 2"]
 *          }
 */
router.post('/generate-pack', generatePack);

/**
 * @route   POST /api/ai/generate-derivatives
 * @desc    Generate multi-platform derivatives
 * @example POST /api/ai/generate-derivatives
 *          Body: {
 *            "packId": "789",
 *            "content": "Long form content...",
 *            "title": "AI Trends",
 *            "platforms": ["twitter", "linkedin", "email", "blog", "seo"]
 *          }
 */
router.post('/generate-derivatives', generateDerivatives);

module.exports = router;








