/**
 * AI Controller - Handle AI generation requests
 */

const aiService = require('../services/aiService');
const { generateTweet, generateTweetVariations, generateCustomContent } = require('../services/geminiService');

/**
 * @route   GET /api/ai/providers
 * @desc    Get list of available AI providers
 * @access  Public
 */
exports.getProviders = async (req, res) => {
  try {
    const providers = aiService.getAvailableProviders();
    
    res.json({
      success: true,
      count: providers.length,
      data: providers,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error getting providers',
      error: error.message,
    });
  }
};

/**
 * @route   POST /api/ai/generate
 * @desc    Generate content with AI
 * @access  Public
 */
exports.generateContent = async (req, res) => {
  try {
    const {
      prompt,
      provider = 'gemini',
      model = null,
      temperature = 0.7,
    } = req.body;

    // Validation
    if (!prompt) {
      return res.status(400).json({
        success: false,
        message: 'Prompt is required',
      });
    }

    if (temperature < 0 || temperature > 1) {
      return res.status(400).json({
        success: false,
        message: 'Temperature must be between 0 and 1',
      });
    }

    // Generate
    const result = await aiService.generate({
      prompt,
      provider,
      model,
      temperature,
    });

    res.json({
      success: true,
      data: result,
    });

  } catch (error) {
    console.error('Error generating content:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate content',
      error: error.message,
    });
  }
};

/**
 * @route   POST /api/ai/generate-tweet
 * @desc    Generate tweet from content
 * @access  Public
 */
exports.generateTweetContent = async (req, res) => {
  try {
    const {
      content,
      tone = 'casual',
      provider = 'gemini',
    } = req.body;

    if (!content) {
      return res.status(400).json({
        success: false,
        message: 'Content is required',
      });
    }

    const validTones = ['formal', 'casual', 'funny', 'professional'];
    if (!validTones.includes(tone)) {
      return res.status(400).json({
        success: false,
        message: `Invalid tone. Must be one of: ${validTones.join(', ')}`,
      });
    }

    // Generate tweet
    const result = await generateTweet(content, tone, provider);

    res.json({
      success: true,
      data: result,
    });

  } catch (error) {
    console.error('Error generating tweet:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate tweet',
      error: error.message,
    });
  }
};

/**
 * @route   POST /api/ai/generate-tweet-variations
 * @desc    Generate multiple tweet variations
 * @access  Public
 */
exports.generateTweetVariations = async (req, res) => {
  try {
    const {
      content,
      tone = 'casual',
      count = 3,
      provider = 'gemini',
    } = req.body;

    if (!content) {
      return res.status(400).json({
        success: false,
        message: 'Content is required',
      });
    }

    if (count < 1 || count > 5) {
      return res.status(400).json({
        success: false,
        message: 'Count must be between 1 and 5',
      });
    }

    // Generate variations
    const variations = await generateTweetVariations(content, tone, count, provider);

    res.json({
      success: true,
      count: variations.length,
      data: variations,
    });

  } catch (error) {
    console.error('Error generating tweet variations:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate tweet variations',
      error: error.message,
    });
  }
};

/**
 * @route   GET /api/ai/health
 * @desc    Health check for all AI providers
 * @access  Public
 */
exports.healthCheck = async (req, res) => {
  try {
    const results = await aiService.healthCheck();
    
    const healthyProviders = Object.entries(results)
      .filter(([_, result]) => result.status === 'OK')
      .map(([provider, _]) => provider);

    res.json({
      success: true,
      healthy: healthyProviders.length,
      total: Object.keys(results).length,
      data: results,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Health check failed',
      error: error.message,
    });
  }
};






