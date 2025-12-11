const ContentBrief = require('../models/ContentBrief');
const { validationResult } = require('express-validator');

// Get all content briefs for user
exports.getAllBriefs = async (req, res) => {
  try {
    const { status, search } = req.query;
    const userId = req.user?.id || req.user?._id;
    
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: 'User not authenticated',
      });
    }
    
    let query = { user: userId };

    if (status && status !== 'all') {
      query.status = status;
    }

    let briefs = [];
    try {
      if (global.usingMockDB && global.mockDB && global.mockDB.ContentBrief) {
        const result = await global.mockDB.ContentBrief.find(query);
        briefs = Array.isArray(result) ? result : [];
      } else {
        const result = await ContentBrief.find(query).sort({ createdAt: -1 });
        briefs = Array.isArray(result) ? result : [];
      }
    } catch (dbError) {
      console.error('Database error:', dbError);
      // Return empty array instead of error if DB query fails
      briefs = [];
    }

    // Filter by search if provided
    if (search && search.trim()) {
      const searchLower = search.toLowerCase().trim();
      briefs = briefs.filter(b => {
        if (!b) return false;
        const titleMatch = b.title && typeof b.title === 'string' && b.title.toLowerCase().includes(searchLower);
        const objectiveMatch = b.objective && typeof b.objective === 'string' && b.objective.toLowerCase().includes(searchLower);
        return titleMatch || objectiveMatch;
      });
    }
    
    // Ensure briefs is always an array
    if (!Array.isArray(briefs)) {
      briefs = [];
    }

    res.json({
      success: true,
      data: briefs,
      count: briefs.length,
    });
  } catch (error) {
    console.error('Error fetching content briefs:', error);
    // Return empty array instead of error to prevent UI crash
    res.json({
      success: true,
      data: [],
      count: 0,
    });
  }
};

// Get single content brief
exports.getBrief = async (req, res) => {
  try {
    let brief;
    if (global.usingMockDB && global.mockDB && global.mockDB.ContentBrief) {
      brief = await global.mockDB.ContentBrief.findById(req.params.id);
    } else {
      brief = await ContentBrief.findById(req.params.id).populate('relatedIdeas');
    }

    if (!brief) {
      return res.status(404).json({
        success: false,
        error: 'Content brief not found',
      });
    }

    // Check ownership
    const userId = req.user.id || req.user._id;
    if (brief.user.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to access this content brief',
      });
    }

    res.json({
      success: true,
      data: brief,
    });
  } catch (error) {
    console.error('Error fetching content brief:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch content brief',
    });
  }
};

// Create content brief
exports.createBrief = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array(),
      });
    }

    const userId = req.user.id || req.user._id;
    const briefData = {
      ...req.body,
      user: userId,
    };

    let brief;
    if (global.usingMockDB && global.mockDB && global.mockDB.ContentBrief) {
      brief = await global.mockDB.ContentBrief.create(briefData);
    } else {
      brief = new ContentBrief(briefData);
      await brief.save();
    }

    res.status(201).json({
      success: true,
      data: brief,
    });
  } catch (error) {
    console.error('Error creating content brief:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create content brief',
    });
  }
};

// Update content brief
exports.updateBrief = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array(),
      });
    }

    let brief;
    if (global.usingMockDB && global.mockDB && global.mockDB.ContentBrief) {
      brief = await global.mockDB.ContentBrief.findById(req.params.id);
    } else {
      brief = await ContentBrief.findById(req.params.id);
    }

    if (!brief) {
      return res.status(404).json({
        success: false,
        error: 'Content brief not found',
      });
    }

    // Check ownership
    const userId = req.user.id || req.user._id;
    if (brief.user.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to update this content brief',
      });
    }

    // Update fields
    Object.assign(brief, req.body, { updatedAt: new Date() });

    if (global.usingMockDB && global.mockDB && global.mockDB.ContentBrief) {
      await global.mockDB.ContentBrief.findByIdAndUpdate(req.params.id, req.body);
    } else {
      await brief.save();
    }

    res.json({
      success: true,
      data: brief,
    });
  } catch (error) {
    console.error('Error updating content brief:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update content brief',
    });
  }
};

// Delete content brief
exports.deleteBrief = async (req, res) => {
  try {
    let brief;
    if (global.usingMockDB && global.mockDB && global.mockDB.ContentBrief) {
      brief = await global.mockDB.ContentBrief.findById(req.params.id);
    } else {
      brief = await ContentBrief.findById(req.params.id);
    }

    if (!brief) {
      return res.status(404).json({
        success: false,
        error: 'Content brief not found',
      });
    }

    // Check ownership
    const userId = req.user.id || req.user._id;
    if (brief.user.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to delete this content brief',
      });
    }

    if (global.usingMockDB && global.mockDB && global.mockDB.ContentBrief) {
      await global.mockDB.ContentBrief.findByIdAndDelete(req.params.id);
    } else {
      await ContentBrief.findByIdAndDelete(req.params.id);
    }

    res.json({
      success: true,
      message: 'Content brief deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting content brief:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete content brief',
    });
  }
};

// Get briefs without linked Content Pack
exports.getBriefsWithoutPack = async (req, res) => {
  try {
    const userId = req.user?.id || req.user?._id;
    
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: 'User not authenticated',
      });
    }

    let query = { 
      user: userId,
      status: 'approved', // Only show approved briefs
      contentPlan: null, // No linked content pack
    };

    let briefs = [];
    if (global.usingMockDB && global.mockDB && global.mockDB.ContentBrief) {
      briefs = await global.mockDB.ContentBrief.find(query);
    } else {
      briefs = await ContentBrief.find(query).sort({ createdAt: -1 });
    }

    res.json({
      success: true,
      data: Array.isArray(briefs) ? briefs : [],
    });
  } catch (error) {
    console.error('Error fetching briefs without pack:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch briefs without pack',
      data: [],
    });
  }
};

/**
 * AI Generate brief from idea
 * @route POST /api/briefs/ai-generate
 */
exports.aiGenerate = async (req, res) => {
  try {
    const { ideaId } = req.body;
    
    if (!ideaId) {
      return res.status(400).json({
        success: false,
        error: 'Idea ID is required',
      });
    }

    // Get idea
    const Idea = require('../models/Idea');
    let idea;
    if (global.usingMockDB && global.mockDB && global.mockDB.Idea) {
      idea = await global.mockDB.Idea.findById(ideaId);
    } else {
      idea = await Idea.findById(ideaId);
    }

    if (!idea) {
      return res.status(404).json({
        success: false,
        error: 'Idea not found',
      });
    }

    // Check ownership
    const userId = req.user.id || req.user._id;
    if (idea.user.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to access this idea',
      });
    }

    // Use AI service to generate brief
    const aiService = require('../services/aiService');
    
    const prompt = `Generate a detailed content brief based on this idea:

Title: ${idea.title}
Content: ${idea.content}
Persona: ${idea.persona || 'General audience'}
Industry: ${idea.industry || 'General'}

Please provide:
1. A clear objective (2-3 sentences)
2. An outline with 5-7 key points

Format the response as JSON:
{
  "objective": "...",
  "outline": ["point 1", "point 2", ...]
}`;

    try {
      const response = await aiService.generateContent(prompt, {
        temperature: 0.7,
        maxTokens: 1000,
      });

      // Parse AI response
      let generated;
      try {
        generated = JSON.parse(response);
      } catch (e) {
        // If not JSON, try to extract from text
        generated = {
          objective: response.substring(0, 500),
          outline: ['Based on idea content', 'Key point 1', 'Key point 2'],
        };
      }

      res.json({
        success: true,
        data: {
          objective: generated.objective || response.substring(0, 500),
          outline: generated.outline || [],
          targetAudience: [idea.persona || 'General audience'],
        },
      });
    } catch (aiError) {
      console.error('AI generation error:', aiError);
      // Return a basic structure based on idea
      res.json({
        success: true,
        data: {
          objective: `Create comprehensive content about: ${idea.title}. ${idea.content.substring(0, 200)}`,
          outline: [
            'Introduction and context',
            'Main concepts and ideas',
            'Practical applications',
            'Examples and case studies',
            'Conclusion and key takeaways',
          ],
          targetAudience: [idea.persona || 'General audience'],
        },
      });
    }
  } catch (error) {
    console.error('Error generating brief:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate brief',
    });
  }
};
