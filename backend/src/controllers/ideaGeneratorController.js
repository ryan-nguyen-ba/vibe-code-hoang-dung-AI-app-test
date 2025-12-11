/**
 * Idea Generator Controller
 * Handle bulk idea generation requests
 */

const {
  generateContentIdeas,
  generateAndSaveIdeas,
  getPersonaSuggestions,
  getIndustrySuggestions,
} = require('../services/ideaGeneratorService');

/**
 * @route   POST /api/idea-generator/generate
 * @desc    Generate multiple content ideas
 * @access  Public
 */
exports.generateIdeas = async (req, res) => {
  try {
    const {
      persona,
      industry,
      count = 10,
      provider = 'openai',
    } = req.body;

    // Validation
    if (!persona || !industry) {
      return res.status(400).json({
        success: false,
        message: 'Persona và Industry là bắt buộc',
      });
    }

    if (count < 1 || count > 20) {
      return res.status(400).json({
        success: false,
        message: 'Số lượng ideas phải từ 1 đến 20',
      });
    }

    console.log(`\n📝 Request: Generate ${count} ideas`);
    console.log(`   Persona: ${persona}`);
    console.log(`   Industry: ${industry}`);

    // Generate ideas
    const result = await generateContentIdeas(persona, industry, count, provider);

    res.json({
      success: true,
      count: result.ideas.length,
      data: result.ideas,
      metadata: result.metadata,
    });

  } catch (error) {
    console.error('❌ Error in generateIdeas:', error);
    res.status(500).json({
      success: false,
      message: 'Không thể tạo ý tưởng',
      error: error.message,
    });
  }
};

/**
 * @route   POST /api/idea-generator/generate-and-save
 * @desc    Generate ideas and save to database
 * @access  Public
 */
exports.generateAndSave = async (req, res) => {
  try {
    const {
      persona,
      industry,
      count = 10,
      provider = 'openai',
    } = req.body;

    // Validation
    if (!persona || !industry) {
      return res.status(400).json({
        success: false,
        message: 'Persona và Industry là bắt buộc',
      });
    }

    console.log(`\n💾 Request: Generate & Save ${count} ideas`);
    console.log(`   Persona: ${persona}`);
    console.log(`   Industry: ${industry}`);

    // Get mock DB from request (injected by testRoutes)
    const mockDB = req.mockDB;

    // Get user ID from request
    const userId = req.user?._id || req.user?.id || null;
    
    // Generate and save
    const result = await generateAndSaveIdeas(
      { persona, industry, count, provider, userId },
      mockDB
    );

    // Check if generated count matches requested count
    const countMatch = result.count === result.metadata.requestedCount;
    const message = countMatch
      ? `Đã tạo và lưu ${result.count} ý tưởng thành công`
      : `Đã tạo và lưu ${result.count}/${result.metadata.requestedCount} ý tưởng thành công`;

    res.json({
      success: true,
      message: message,
      count: result.count,
      requestedCount: result.metadata.requestedCount,
      data: result.ideas,
      metadata: result.metadata,
    });

  } catch (error) {
    console.error('❌ Error in generateAndSave:', error);
    res.status(500).json({
      success: false,
      message: 'Không thể tạo và lưu ý tưởng',
      error: error.message,
    });
  }
};

/**
 * @route   GET /api/idea-generator/suggestions
 * @desc    Get persona and industry suggestions
 * @access  Public
 */
exports.getSuggestions = async (req, res) => {
  try {
    res.json({
      success: true,
      data: {
        personas: getPersonaSuggestions(),
        industries: getIndustrySuggestions(),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Không thể lấy suggestions',
      error: error.message,
    });
  }
};

