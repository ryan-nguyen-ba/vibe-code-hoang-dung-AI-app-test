const express = require('express');
const router = express.Router();
const { generateTweet } = require('../services/geminiService');
const {
  generateIdeas,
  generateAndSave,
  getSuggestions,
} = require('../controllers/ideaGeneratorController');

// In-memory storage for testing
let testIdeas = [];
let idCounter = 1;

// Middleware to inject mockDB
router.use((req, res, next) => {
  req.mockDB = testIdeas;
  next();
});

// GET all ideas
router.get('/', (req, res) => {
  const { status, search } = req.query;
  
  let filtered = [...testIdeas];
  
  if (status) {
    filtered = filtered.filter(idea => idea.status === status);
  }
  
  if (search) {
    filtered = filtered.filter(idea => 
      idea.title.toLowerCase().includes(search.toLowerCase()) ||
      idea.content.toLowerCase().includes(search.toLowerCase())
    );
  }
  
  res.json({
    success: true,
    count: filtered.length,
    total: filtered.length,
    page: 1,
    pages: 1,
    data: filtered,
  });
});

// GET stats
router.get('/stats', (req, res) => {
  const stats = {
    total: testIdeas.length,
    draft: testIdeas.filter(i => i.status === 'draft').length,
    published: testIdeas.filter(i => i.status === 'published').length,
    'in-progress': testIdeas.filter(i => i.status === 'in-progress').length,
  };
  
  res.json({
    success: true,
    data: stats,
  });
});

// POST create idea
router.post('/', (req, res) => {
  const { title, description, content, status, tags, priority } = req.body;
  
  if (!title || !content) {
    return res.status(400).json({
      success: false,
      error: 'Vui lòng nhập đầy đủ tiêu đề và nội dung',
    });
  }
  
  const newIdea = {
    _id: `test_${idCounter++}`,
    title,
    description: description || '',
    content,
    status: status || 'draft',
    tags: tags || [],
    priority: priority || 'medium',
    generatedTweets: [], // Store generated tweets history
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  
  testIdeas.push(newIdea);
  
  res.status(201).json({
    success: true,
    data: newIdea,
  });
});

// GET idea by ID
router.get('/:id', (req, res) => {
  const idea = testIdeas.find(i => i._id === req.params.id);
  
  if (!idea) {
    return res.status(404).json({
      success: false,
      error: 'Không tìm thấy ý tưởng',
    });
  }
  
  res.json({
    success: true,
    data: idea,
  });
});

// PUT update idea
router.put('/:id', (req, res) => {
  const index = testIdeas.findIndex(i => i._id === req.params.id);
  
  if (index === -1) {
    return res.status(404).json({
      success: false,
      error: 'Không tìm thấy ý tưởng',
    });
  }
  
  testIdeas[index] = {
    ...testIdeas[index],
    ...req.body,
    updatedAt: new Date(),
  };
  
  res.json({
    success: true,
    data: testIdeas[index],
  });
});

// DELETE idea
router.delete('/:id', (req, res) => {
  const index = testIdeas.findIndex(i => i._id === req.params.id);
  
  if (index === -1) {
    return res.status(404).json({
      success: false,
      error: 'Không tìm thấy ý tưởng',
    });
  }
  
  testIdeas.splice(index, 1);
  
  res.json({
    success: true,
    message: 'Đã xóa ý tưởng thành công',
  });
});

// POST generate content from idea (supports multiple platforms)
router.post('/:id/generate-tweet', async (req, res) => {
  try {
    const idea = testIdeas.find(i => i._id === req.params.id);
    
    if (!idea) {
      return res.status(404).json({
        success: false,
        error: 'Không tìm thấy ý tưởng',
      });
    }
    
    const { tone = 'casual', provider = 'gemini', platform = 'twitter' } = req.body;
    
    // Validate tone
    const validTones = ['formal', 'casual', 'funny', 'professional'];
    if (!validTones.includes(tone)) {
      return res.status(400).json({
        success: false,
        error: 'Tone không hợp lệ. Chọn: formal, casual, funny, hoặc professional',
      });
    }
    
    // Validate platform
    const validPlatforms = ['twitter', 'facebook', 'linkedin', 'seo'];
    if (!validPlatforms.includes(platform.toLowerCase())) {
      return res.status(400).json({
        success: false,
        error: 'Platform không hợp lệ. Chọn: twitter, facebook, linkedin, hoặc seo',
      });
    }
    
    // Import generateContentForPlatform
    const { generateContentForPlatform } = require('../services/geminiService');
    
    // Generate content with selected platform
    const ideaContent = `${idea.title}\n\n${idea.content}`;
    const result = await generateContentForPlatform(ideaContent, platform, tone, provider);
    
    // Format response based on platform
    if (platform === 'seo') {
      res.json({
        success: true,
        data: {
          content: result.content,
          platform: result.platform,
          tone,
          provider: result.provider || provider,
          format: 'seo',
        },
      });
    } else {
      res.json({
        success: true,
        data: {
          content: result.content,
          platform: result.platform,
          tone,
          provider: result.provider || provider,
          characterCount: result.length,
          maxCharacters: result.maxChars,
        },
      });
    }
  } catch (error) {
    console.error('Generate content error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Không thể tạo content',
    });
  }
});

// POST save generated content to idea (supports multiple platforms)
router.post('/:id/save-tweet', (req, res) => {
  try {
    const index = testIdeas.findIndex(i => i._id === req.params.id);
    
    if (index === -1) {
      return res.status(404).json({
        success: false,
        error: 'Không tìm thấy ý tưởng',
      });
    }
    
    const { tweet, content, tone = 'casual', platform = 'twitter' } = req.body;
    
    // Support both 'tweet' (backward compatible) and 'content' (new)
    const contentToSave = content || tweet;
    
    if (!contentToSave) {
      return res.status(400).json({
        success: false,
        error: 'Vui lòng nhập nội dung',
      });
    }
    
    // Validate platform
    const validPlatforms = ['twitter', 'facebook', 'linkedin', 'seo'];
    if (!validPlatforms.includes(platform.toLowerCase())) {
      return res.status(400).json({
        success: false,
        error: 'Platform không hợp lệ. Chọn: twitter, facebook, linkedin, hoặc seo',
      });
    }
    
    // Initialize generatedTweets array if not exists
    if (!testIdeas[index].generatedTweets) {
      testIdeas[index].generatedTweets = [];
    }
    
    // Add new content to history with platform
    testIdeas[index].generatedTweets.push({
      tweet: contentToSave, // Keep 'tweet' field for backward compatibility
      content: contentToSave, // New 'content' field
      tone,
      platform: platform.toLowerCase(),
      createdAt: new Date(),
    });
    
    testIdeas[index].updatedAt = new Date();
    
    res.json({
      success: true,
      message: `Đã lưu ${platform} content thành công`,
      data: testIdeas[index],
    });
  } catch (error) {
    console.error('Save content error:', error);
    res.status(500).json({
      success: false,
      error: 'Không thể lưu content',
    });
  }
});

// ==================== IDEA GENERATOR ROUTES ====================

/**
 * @route   GET /api/ideas/generator/suggestions
 * @desc    Get persona and industry suggestions
 */
router.get('/generator/suggestions', getSuggestions);

/**
 * @route   POST /api/ideas/generator/generate
 * @desc    Generate multiple content ideas (không lưu DB)
 * @body    { persona, industry, count, provider }
 */
router.post('/generator/generate', generateIdeas);

/**
 * @route   POST /api/ideas/generator/generate-and-save
 * @desc    Generate multiple content ideas và lưu vào DB
 * @body    { persona, industry, count, provider }
 */
router.post('/generator/generate-and-save', generateAndSave);

module.exports = router;

