/**
 * AI Controller - Handle AI generation requests
 */

const aiService = require('../services/aiService');
const { generateTweet, generateTweetVariations, generateCustomContent, generateContentForPlatform } = require('../services/geminiService');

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
      provider = 'openai',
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
      provider = 'openai',
      platform = 'twitter', // Support multiple platforms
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

    // Generate content for platform (supports twitter, linkedin, facebook, instagram, tiktok)
    const result = await generateContentForPlatform(content, platform, tone, provider);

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
      provider = 'openai',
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

/**
 * @route   POST /api/ai/generate-ideas
 * @desc    Generate content ideas from persona and industry
 * @access  Public
 */
exports.generateIdeas = async (req, res) => {
  try {
    const {
      persona,
      industry,
      count = 5,
      provider = 'openai',
    } = req.body;

    if (!persona || !industry) {
      return res.status(400).json({
        success: false,
        message: 'Persona and industry are required',
      });
    }

    const prompt = `Generate ${count} creative content ideas for a ${persona} in the ${industry} industry.
    
For each idea, provide:
- A compelling title
- A brief description (1-2 sentences)

Format as JSON array with objects containing "title" and "description" fields.
Response must be valid JSON only, no markdown.`;

    const result = await aiService.generate({
      prompt,
      provider,
      temperature: 0.8,
    });

    // Parse the result
    let ideas = [];
    try {
      const jsonMatch = result.content.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        ideas = JSON.parse(jsonMatch[0]);
      }
    } catch (e) {
      // If parsing fails, return raw content
      ideas = [{ title: 'Generated Idea', description: result.content }];
    }

    // Save ideas to database
    const Idea = require('../models/Idea');
    
    // Get user ID from request (should be set by mockAuth middleware)
    const userId = req.user?._id || req.user?.id || null;
    const savedIdeas = [];

    for (const ideaData of ideas) {
      try {
        const idea = new Idea({
          title: ideaData.title || 'Untitled Idea',
          description: ideaData.description || '',
          content: ideaData.description || ideaData.title || '',
          persona: persona,
          industry: industry,
          status: 'new',
          user: userId,
        });

        const saved = await idea.save();
        savedIdeas.push(saved);
      } catch (saveError) {
        console.error('Error saving idea:', saveError);
        // Continue with other ideas even if one fails
      }
    }

    res.json({
      success: true,
      count: savedIdeas.length,
      data: savedIdeas,
      message: `Đã tạo và lưu ${savedIdeas.length} ý tưởng thành công`,
    });

  } catch (error) {
    console.error('Error generating ideas:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate ideas',
      error: error.message,
    });
  }
};

/**
 * @route   POST /api/ai/generate-brief
 * @desc    Generate brief from idea
 * @access  Public
 */
exports.generateBrief = async (req, res) => {
  try {
    const {
      ideaId,
      ideaTitle,
      ideaDescription,
      persona,
      industry,
      provider = 'openai',
    } = req.body;

    if (!ideaTitle) {
      return res.status(400).json({
        success: false,
        message: 'Idea title is required',
      });
    }

    const prompt = `Create a comprehensive content brief based on this idea:

Title: ${ideaTitle}
${ideaDescription ? `Description: ${ideaDescription}` : ''}
${persona ? `Target Persona: ${persona}` : ''}
${industry ? `Industry: ${industry}` : ''}

Generate a brief with:
1. Objective (2-3 sentences explaining the goal)
2. Target Audience (specific audience description)
3. Key Points (3-5 main points to cover)
4. CTA (Call to action suggestion)

Format as JSON with fields: objective, audience, keyPoints (array), cta
Response must be valid JSON only, no markdown.`;

    const result = await aiService.generate({
      prompt,
      provider,
      temperature: 0.7,
    });

    // Parse the result
    let brief = {};
    try {
      const jsonMatch = result.content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        brief = JSON.parse(jsonMatch[0]);
      }
    } catch (e) {
      brief = { objective: result.content, audience: '', keyPoints: [], cta: '' };
    }

    res.json({
      success: true,
      data: {
        ideaId,
        title: ideaTitle,
        ...brief,
        status: 'draft',
      },
    });

  } catch (error) {
    console.error('Error generating brief:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate brief',
      error: error.message,
    });
  }
};

/**
 * @route   POST /api/ai/generate-pack
 * @desc    Generate content pack from brief
 * @access  Public
 */
exports.generatePack = async (req, res) => {
  try {
    const {
      briefId,
      title,
      objective,
      audience,
      keyPoints,
      provider = 'openai',
    } = req.body;

    if (!title || !objective) {
      return res.status(400).json({
        success: false,
        message: 'Title and objective are required',
      });
    }

    const prompt = `Write a comprehensive long-form article based on this brief:

Title: ${title}
Objective: ${objective}
${audience ? `Target Audience: ${audience}` : ''}
${keyPoints && keyPoints.length ? `Key Points to cover:\n${keyPoints.map((p, i) => `${i + 1}. ${p}`).join('\n')}` : ''}

Requirements:
- Write in a professional but engaging tone
- Include an introduction, main sections, and conclusion
- Aim for 800-1500 words
- Use headers to organize content
- Include actionable insights

Write the full article content.`;

    const result = await aiService.generate({
      prompt,
      provider,
      temperature: 0.7,
    });

    const content = result.content;
    const wordCount = content.trim().split(/\s+/).filter(w => w.length > 0).length;

    res.json({
      success: true,
      data: {
        briefId,
        title,
        content,
        wordCount,
        status: 'draft',
      },
    });

  } catch (error) {
    console.error('Error generating pack:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate content pack',
      error: error.message,
    });
  }
};

/**
 * @route   POST /api/ai/generate-derivatives
 * @desc    Generate multi-platform derivatives from content pack
 * @access  Public
 */
exports.generateDerivatives = async (req, res) => {
  try {
    const {
      packId,
      content,
      title,
      platforms = ['twitter', 'linkedin', 'email', 'blog', 'seo'],
      provider = 'openai',
    } = req.body;

    if (!content) {
      return res.status(400).json({
        success: false,
        message: 'Content is required',
      });
    }

    const prompt = `Based on this content, generate derivatives for multiple platforms:

Title: ${title || 'Content'}
Content:
${content.substring(0, 3000)}${content.length > 3000 ? '...' : ''}

Generate content for these platforms:
${platforms.includes('twitter') ? '1. Twitter Thread (10 tweets, each under 280 chars)' : ''}
${platforms.includes('linkedin') ? '2. LinkedIn Post (professional tone, 1300 chars max)' : ''}
${platforms.includes('email') ? '3. Email Newsletter (subject line + body)' : ''}
${platforms.includes('blog') ? '4. Blog Summary (150-200 words)' : ''}
${platforms.includes('seo') ? '5. SEO Meta (title 60 chars, description 160 chars, 5 keywords)' : ''}

Format as JSON with keys: twitter (array of strings), linkedin (string), email (object with subject, body), blog (string), seo (object with title, description, keywords array)
Response must be valid JSON only, no markdown.`;

    const result = await aiService.generate({
      prompt,
      provider,
      temperature: 0.7,
    });

    // Parse the result
    let derivatives = {};
    try {
      const jsonMatch = result.content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        derivatives = JSON.parse(jsonMatch[0]);
      }
    } catch (e) {
      derivatives = {
        twitter: [],
        linkedin: result.content,
        email: { subject: '', body: '' },
        blog: '',
        seo: { title: '', description: '', keywords: [] },
      };
    }

    // Format response
    const formattedDerivatives = platforms.map(platform => ({
      packId,
      platform,
      content: derivatives[platform] || '',
      version: 1,
    }));

    res.json({
      success: true,
      count: formattedDerivatives.length,
      data: formattedDerivatives,
    });

  } catch (error) {
    console.error('Error generating derivatives:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate derivatives',
      error: error.message,
    });
  }
};








