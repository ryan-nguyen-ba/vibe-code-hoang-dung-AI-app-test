/**
 * Content Pack Controller
 * Handles content pack generation with SSE streaming
 */

const ContentPack = require('../models/ContentPack');
const DerivativeTemplate = require('../models/DerivativeTemplate');
const aiService = require('../services/aiService');
const { createPromptFromBrief, validateBrief, validatePackStatusTransition } = require('../services/packService');
const { countWords } = require('../utils/wordCount');
const crypto = require('crypto');

/**
 * Helper function to update pack in database (works with both mock DB and MongoDB)
 */
async function updatePackInDB(pack) {
  if (!pack) return;
  
  try {
    // If pack has save method (MongoDB or mock DB with save support), use it
    if (pack.save && typeof pack.save === 'function') {
      await pack.save();
      return;
    }
    
    // Otherwise, update directly via ContentPack model
    if (global.usingMockDB && global.mockDB && global.mockDB.ContentPack) {
      // Mock DB: find and update
      const existingPack = await global.mockDB.ContentPack.findOne({ pack_id: pack.pack_id });
      if (existingPack && existingPack._id) {
        await global.mockDB.ContentPack.findByIdAndUpdate(existingPack._id, {
          draft_content: pack.draft_content,
          word_count: pack.word_count,
          status: pack.status,
          provider: pack.provider,
          model: pack.model,
          audience: pack.audience,
        });
      }
    } else {
      // MongoDB: update via model
      const existingPack = await ContentPack.findOne({ pack_id: pack.pack_id });
      if (existingPack) {
        existingPack.draft_content = pack.draft_content;
        existingPack.word_count = pack.word_count;
        existingPack.status = pack.status;
        existingPack.provider = pack.provider;
        existingPack.model = pack.model;
        existingPack.audience = pack.audience;
        await existingPack.save();
      }
    }
  } catch (error) {
    console.error('Error updating pack in DB:', error);
    // Don't throw - allow streaming to continue even if save fails
  }
}

/**
 * @route   POST /api/packs/draft
 * @desc    Generate draft content pack with SSE streaming
 * @access  Public (có thể thêm auth middleware sau)
 */
exports.generateDraft = async (req, res) => {
  const { pack_id, brief_id, audience, provider = 'openai' } = req.body;

  // Validation
  if (!brief_id) {
    return res.status(400).json({
      success: false,
      error: 'brief_id is required',
    });
  }

  let fullContent = '';
  let pack = null;

  try {
    // Set up SSE headers
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no'); // Disable buffering for nginx

    // Send initial connection event
    res.write(`event: connected\n`);
    res.write(`data: ${JSON.stringify({ message: 'Connected to stream' })}\n\n`);

    // Validate brief
    const brief = await validateBrief(brief_id, req.user?.id);

    // Generate pack_id if not provided
    const finalPackId = pack_id || crypto.randomUUID();

    // Create or find existing pack
    if (pack_id) {
      if (global.usingMockDB && global.mockDB && global.mockDB.ContentPack) {
        pack = await global.mockDB.ContentPack.findOne({ pack_id: finalPackId });
      } else {
        pack = await ContentPack.findOne({ pack_id: finalPackId });
      }
    }

    if (!pack) {
      const packData = {
        pack_id: finalPackId,
        brief_id: brief._id,
        audience: audience,
        status: 'draft',
        draft_content: '',
        word_count: 0,
      };

      if (global.usingMockDB && global.mockDB && global.mockDB.ContentPack) {
        pack = await global.mockDB.ContentPack.create(packData);
      } else {
        pack = new ContentPack(packData);
        await pack.save();
      }

      // Send pack created event
      res.write(`event: pack_created\n`);
      res.write(`data: ${JSON.stringify({ pack_id: finalPackId })}\n\n`);
    } else {
      // Send pack found event
      res.write(`event: pack_found\n`);
      res.write(`data: ${JSON.stringify({ pack_id: finalPackId })}\n\n`);
    }

    // Create prompt from brief
    const prompt = createPromptFromBrief(brief, audience);

    // Send generation started event
    res.write(`event: generation_started\n`);
    res.write(`data: ${JSON.stringify({ 
      message: 'Starting content generation...',
      brief_title: brief.title,
    })}\n\n`);

    // Stream content generation
    let lastSaveTime = Date.now();
    const SAVE_INTERVAL = 5000; // Save every 5 seconds during streaming
    
    const result = await aiService.stream({
      prompt,
      provider,
      onChunk: (chunk) => {
        fullContent += chunk;
        const currentWordCount = countWords(fullContent);
        
        // Send chunk to client via SSE
        res.write(`event: chunk\n`);
        res.write(`data: ${JSON.stringify({ 
          content: chunk,
          word_count: currentWordCount,
        })}\n\n`);

        // Update pack object in memory
        pack.draft_content = fullContent;
        pack.word_count = currentWordCount;
        
        // Save periodically during streaming (non-blocking, every 5 seconds)
        const now = Date.now();
        if (now - lastSaveTime >= SAVE_INTERVAL) {
          lastSaveTime = now;
          // Non-blocking save - don't await
          updatePackInDB(pack).catch(err => 
            console.error('Error updating pack during stream:', err)
          );
        }
      },
    });

    // Update pack with final content and metadata
    pack.draft_content = fullContent;
    pack.word_count = countWords(fullContent);
    pack.status = 'draft';
    pack.provider = result.provider;
    pack.model = result.model;
    
    // Final save - ensure everything is persisted
    await updatePackInDB(pack);

    // Send completion event
    res.write(`event: generation_complete\n`);
    res.write(`data: ${JSON.stringify({
      pack_id: finalPackId,
      word_count: pack.word_count,
      provider: result.provider,
      model: result.model,
      duration: result.duration,
      usage: result.usage,
    })}\n\n`);

    // Send final event and close
    res.write(`event: done\n`);
    res.write(`data: ${JSON.stringify({ message: 'Stream complete' })}\n\n`);
    res.end();

  } catch (error) {
    console.error('Error generating draft:', error);

    // Send error event
    res.write(`event: error\n`);
    res.write(`data: ${JSON.stringify({
      error: error.message || 'Failed to generate content',
    })}\n\n`);

    // If pack exists, update status
    if (pack && pack._id) {
      try {
        pack.status = 'draft';
        await pack.save();
      } catch (saveError) {
        console.error('Error saving pack on error:', saveError);
      }
    }

    res.end();
  }
};

/**
 * @route   GET /api/packs/:pack_id
 * @desc    Get content pack by pack_id
 * @access  Public
 */
exports.getPack = async (req, res) => {
  try {
    const { pack_id } = req.params;

    let pack;
    if (global.usingMockDB && global.mockDB && global.mockDB.ContentPack) {
      pack = await global.mockDB.ContentPack.findOne({ pack_id });
    } else {
      pack = await ContentPack.findOne({ pack_id }).populate('brief_id');
    }

    if (!pack) {
      return res.status(404).json({
        success: false,
        error: 'Content pack not found',
      });
    }

    res.json({
      success: true,
      data: pack,
    });
  } catch (error) {
    console.error('Error fetching pack:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch content pack',
    });
  }
};

/**
 * @route   GET /api/packs
 * @desc    Get all content packs (optionally filtered by brief_id)
 * @access  Public
 */
exports.getAllPacks = async (req, res) => {
  try {
    const { brief_id, status } = req.query;
    let query = {};

    if (brief_id) {
      query.brief_id = brief_id;
    }

    if (status) {
      query.status = status;
    }

    let packs;
    if (global.usingMockDB && global.mockDB && global.mockDB.ContentPack) {
      packs = await global.mockDB.ContentPack.find(query);
    } else {
      packs = await ContentPack.find(query)
        .populate('brief_id')
        .sort({ createdAt: -1 });
    }

    res.json({
      success: true,
      data: packs,
      count: packs.length,
    });
  } catch (error) {
    console.error('Error fetching packs:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch content packs',
    });
  }
};

/**
 * @route   PUT /api/packs/:pack_id
 * @desc    Update content pack
 * @access  Public
 */
exports.updatePack = async (req, res) => {
  try {
    const { pack_id } = req.params;
    const { draft_content, status, word_count } = req.body;

    let pack;
    if (global.usingMockDB && global.mockDB && global.mockDB.ContentPack) {
      pack = await global.mockDB.ContentPack.findOne({ pack_id });
    } else {
      pack = await ContentPack.findOne({ pack_id });
    }

    if (!pack) {
      return res.status(404).json({
        success: false,
        error: 'Content pack not found',
      });
    }

    // Update fields
    if (draft_content !== undefined) {
      pack.draft_content = draft_content;
      pack.word_count = countWords(draft_content);
    }

    if (status !== undefined) {
      pack.status = status;
    }

    if (word_count !== undefined) {
      pack.word_count = word_count;
    }

    await pack.save();

    res.json({
      success: true,
      data: pack,
    });
  } catch (error) {
    console.error('Error updating pack:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update content pack',
    });
  }
};

/**
 * @route   GET /api/packs/:id/derivatives/export
 * @desc    Export derivatives in JSON or Markdown format
 * @access  Public
 */
exports.exportDerivatives = async (req, res) => {
  try {
    const { id } = req.params;
    const { format = 'json' } = req.query;

    // Validate format
    if (!['json', 'md', 'markdown'].includes(format.toLowerCase())) {
      return res.status(400).json({
        success: false,
        error: 'Invalid format. Supported formats: json, md, markdown',
      });
    }

    // Find pack by pack_id or _id
    let pack;
    if (global.usingMockDB && global.mockDB && global.mockDB.ContentPack) {
      pack = await global.mockDB.ContentPack.findOne({ 
        $or: [{ pack_id: id }, { _id: id }] 
      });
    } else {
      pack = await ContentPack.findOne({ 
        $or: [{ pack_id: id }, { _id: id }] 
      }).populate('brief_id');
    }

    if (!pack) {
      return res.status(404).json({
        success: false,
        error: 'Content pack not found',
      });
    }

    // Extract or generate derivatives from pack
    // For now, we'll use draft_content and create derivatives structure
    // In a real implementation, derivatives might be stored separately
    const derivatives = {
      twitter: pack.derivatives?.twitter || extractTwitterContent(pack.draft_content),
      linkedin: pack.derivatives?.linkedin || extractLinkedInContent(pack.draft_content),
      newsletter: pack.derivatives?.newsletter || extractNewsletterContent(pack.draft_content),
      blog: pack.derivatives?.blog || extractBlogContent(pack.draft_content),
      seo: pack.derivatives?.seo || extractSEOContent(pack.draft_content),
    };

    // Add metadata
    const exportData = {
      pack_id: pack.pack_id,
      brief_id: pack.brief_id?._id || pack.brief_id,
      brief_title: pack.brief_id?.title || 'Untitled Brief',
      status: pack.status,
      word_count: pack.word_count,
      created_at: pack.createdAt,
      updated_at: pack.updatedAt,
      derivatives: derivatives,
    };

    // Format response based on requested format
    if (format.toLowerCase() === 'json') {
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', `attachment; filename="pack-${pack.pack_id}-derivatives.json"`);
      return res.json({
        success: true,
        data: exportData,
      });
    } else {
      // Markdown format
      const markdown = formatAsMarkdown(exportData);
      res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="pack-${pack.pack_id}-derivatives.md"`);
      return res.send(markdown);
    }
  } catch (error) {
    console.error('Error exporting derivatives:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to export derivatives',
    });
  }
};

/**
 * Helper function to extract Twitter content from draft
 */
function extractTwitterContent(content) {
  if (!content) return '';
  
  // Try to find Twitter-specific section
  const twitterMatch = content.match(/##?\s*Twitter[:\s]*(.*?)(?=##?\s*(?:LinkedIn|Newsletter|Blog|SEO)|$)/is);
  if (twitterMatch) {
    return twitterMatch[1].trim();
  }
  
  // If no specific section, return first 280 chars or first paragraph
  const firstParagraph = content.split('\n\n')[0];
  return firstParagraph.length > 280 ? firstParagraph.substring(0, 277) + '...' : firstParagraph;
}

/**
 * Helper function to extract LinkedIn content from draft
 */
function extractLinkedInContent(content) {
  if (!content) return '';
  
  const linkedInMatch = content.match(/##?\s*LinkedIn[:\s]*(.*?)(?=##?\s*(?:Twitter|Newsletter|Blog|SEO)|$)/is);
  if (linkedInMatch) {
    return linkedInMatch[1].trim();
  }
  
  // Return first few paragraphs for LinkedIn
  return content.split('\n\n').slice(0, 3).join('\n\n');
}

/**
 * Helper function to extract Newsletter content from draft
 */
function extractNewsletterContent(content) {
  if (!content) return '';
  
  const newsletterMatch = content.match(/##?\s*Newsletter[:\s]*(.*?)(?=##?\s*(?:Twitter|LinkedIn|Blog|SEO)|$)/is);
  if (newsletterMatch) {
    return newsletterMatch[1].trim();
  }
  
  // Return full content for newsletter
  return content;
}

/**
 * Helper function to extract Blog content from draft
 */
function extractBlogContent(content) {
  if (!content) return '';
  
  const blogMatch = content.match(/##?\s*Blog[:\s]*(.*?)(?=##?\s*(?:Twitter|LinkedIn|Newsletter|SEO)|$)/is);
  if (blogMatch) {
    return blogMatch[1].trim();
  }
  
  // Return full content for blog
  return content;
}

/**
 * Helper function to extract SEO content from draft
 */
function extractSEOContent(content) {
  if (!content) return '';
  
  const seoMatch = content.match(/##?\s*SEO[:\s]*(.*?)(?=##?\s*(?:Twitter|LinkedIn|Newsletter|Blog)|$)/is);
  if (seoMatch) {
    return seoMatch[1].trim();
  }
  
  // Try to extract title and description from content
  const lines = content.split('\n').filter(l => l.trim());
  const title = lines[0] || '';
  const description = lines.slice(1, 3).join(' ').substring(0, 160);
  
  return `Title: ${title}\nDescription: ${description}`;
}

/**
 * Helper function to format export data as Markdown
 */
function formatAsMarkdown(data) {
  let markdown = `# Content Pack Derivatives Export\n\n`;
  markdown += `**Pack ID:** ${data.pack_id}\n`;
  markdown += `**Brief ID:** ${data.brief_id}\n`;
  markdown += `**Brief Title:** ${data.brief_title}\n`;
  markdown += `**Status:** ${data.status}\n`;
  markdown += `**Word Count:** ${data.word_count}\n`;
  markdown += `**Created:** ${new Date(data.created_at).toISOString()}\n`;
  markdown += `**Updated:** ${new Date(data.updated_at).toISOString()}\n\n`;
  markdown += `---\n\n`;

  // Twitter
  if (data.derivatives.twitter) {
    markdown += `## Twitter/X\n\n`;
    markdown += `${data.derivatives.twitter}\n\n`;
    markdown += `---\n\n`;
  }

  // LinkedIn
  if (data.derivatives.linkedin) {
    markdown += `## LinkedIn\n\n`;
    markdown += `${data.derivatives.linkedin}\n\n`;
    markdown += `---\n\n`;
  }

  // Newsletter
  if (data.derivatives.newsletter) {
    markdown += `## Newsletter\n\n`;
    markdown += `${data.derivatives.newsletter}\n\n`;
    markdown += `---\n\n`;
  }

  // Blog
  if (data.derivatives.blog) {
    markdown += `## Blog Summary\n\n`;
    markdown += `${data.derivatives.blog}\n\n`;
    markdown += `---\n\n`;
  }

  // SEO
  if (data.derivatives.seo) {
    markdown += `## SEO Meta\n\n`;
    markdown += `\`\`\`\n${data.derivatives.seo}\n\`\`\`\n\n`;
  }

  markdown += `\n---\n\n`;
  markdown += `*Exported on ${new Date().toISOString()}*\n`;

  return markdown;
}

/**
 * @route   POST /api/packs/derivatives
 * @desc    Generate derivatives using templates (default or user-defined)
 * @access  Public
 */
exports.generateDerivatives = async (req, res) => {
  try {
    const { pack_id, template_ids, platforms = ['twitter', 'linkedin', 'newsletter', 'blog', 'seo'] } = req.body;
    const userId = req.user?.id || req.user?._id || '507f1f77bcf86cd799439011'; // Mock user ID

    // Validation
    if (!pack_id) {
      return res.status(400).json({
        success: false,
        error: 'pack_id is required',
      });
    }

    // Find pack
    let pack;
    if (global.usingMockDB && global.mockDB && global.mockDB.ContentPack) {
      pack = await global.mockDB.ContentPack.findOne({ pack_id });
    } else {
      pack = await ContentPack.findOne({ pack_id }).populate('brief_id');
    }

    if (!pack) {
      return res.status(404).json({
        success: false,
        error: 'Content pack not found',
      });
    }

    // Get templates
    let templates = [];
    
    if (template_ids && template_ids.length > 0) {
      // Use specified templates
      if (global.usingMockDB && global.mockDB && global.mockDB.DerivativeTemplate) {
        templates = await Promise.all(
          template_ids.map(id => global.mockDB.DerivativeTemplate.findById(id))
        );
      } else {
        templates = await DerivativeTemplate.find({ _id: { $in: template_ids } });
      }
      templates = templates.filter(t => t !== null);
    } else {
      // Use default templates for specified platforms
      if (global.usingMockDB && global.mockDB && global.mockDB.DerivativeTemplate) {
        templates = await global.mockDB.DerivativeTemplate.find({
          platform: { $in: platforms },
          is_default: true,
          is_active: true,
        });
      } else {
        templates = await DerivativeTemplate.find({
          platform: { $in: platforms },
          is_default: true,
          is_active: true,
        });
      }
    }

    // If no templates found, use default prompts
    if (templates.length === 0) {
      templates = platforms.map(platform => ({
        _id: null,
        name: `Default ${platform}`,
        platform: platform,
        prompt: getDefaultPrompt(platform, pack),
        output_format: platform,
        is_default: true,
      }));
    }

    // Generate derivatives using templates
    const derivatives = {};
    const generationResults = [];

    for (const template of templates) {
      try {
        const platform = template.platform || template.output_format;
        
        // Build prompt from template
        let prompt = template.prompt;
        
        // Replace template variables
        prompt = prompt.replace(/\{\{brief_title\}\}/g, pack.brief_id?.title || 'Content');
        prompt = prompt.replace(/\{\{brief_objective\}\}/g, pack.brief_id?.objective || '');
        prompt = prompt.replace(/\{\{draft_content\}\}/g, pack.draft_content || '');
        prompt = prompt.replace(/\{\{audience\}\}/g, pack.audience || 'general audience');
        prompt = prompt.replace(/\{\{platform\}\}/g, platform);

        // Generate content using AI
        const result = await aiService.generate({
          prompt: prompt,
          provider: pack.provider || 'gemini',
          model: pack.model || null,
          temperature: 0.7,
        });

        derivatives[platform] = {
          content: result.content,
          template_id: template._id,
          template_name: template.name,
          generated_at: new Date(),
          word_count: countWords(result.content),
        };

        // Increment template usage count
        if (template._id && template.incrementUsage) {
          await template.incrementUsage();
        }

        generationResults.push({
          platform,
          success: true,
          template_name: template.name,
        });
      } catch (error) {
        console.error(`Error generating derivative for ${template.platform}:`, error);
        generationResults.push({
          platform: template.platform,
          success: false,
          error: error.message,
        });
      }
    }

    // Update pack with derivatives (if pack has derivatives field)
    if (pack.derivatives !== undefined) {
      pack.derivatives = { ...pack.derivatives, ...derivatives };
    }

    // Save pack if it has save method
    if (pack.save && typeof pack.save === 'function') {
      try {
        await pack.save();
      } catch (saveError) {
        console.error('Error saving pack with derivatives:', saveError);
      }
    }

    res.json({
      success: true,
      data: {
        pack_id: pack.pack_id,
        derivatives: derivatives,
        generation_results: generationResults,
      },
      message: `Generated ${Object.keys(derivatives).length} derivatives successfully`,
    });
  } catch (error) {
    console.error('Error generating derivatives:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate derivatives',
    });
  }
};

/**
 * Helper function to get default prompt for a platform
 */
function getDefaultPrompt(platform, pack) {
  const briefTitle = pack.brief_id?.title || 'Content';
  const draftContent = pack.draft_content || '';
  const audience = pack.audience || 'general audience';

  const prompts = {
    twitter: `Create a Twitter/X post based on this content brief:

Title: ${briefTitle}
Content: ${draftContent.substring(0, 500)}

Requirements:
- Maximum 280 characters
- Engaging and concise
- Include relevant hashtags
- Optimized for ${audience}`,

    linkedin: `Create a professional LinkedIn post based on this content:

Title: ${briefTitle}
Content: ${draftContent}

Requirements:
- Professional tone
- 3-5 paragraphs
- Include a call-to-action
- Optimized for ${audience}`,

    newsletter: `Create a newsletter section based on this content:

Title: ${briefTitle}
Content: ${draftContent}

Requirements:
- Newsletter format
- Engaging introduction
- Clear sections
- Optimized for ${audience}`,

    blog: `Create a blog summary based on this content:

Title: ${briefTitle}
Content: ${draftContent}

Requirements:
- Summary format
- Key points highlighted
- Professional tone
- Optimized for ${audience}`,

    seo: `Create SEO meta tags based on this content:

Title: ${briefTitle}
Content: ${draftContent}

Requirements:
- Meta title (max 60 characters)
- Meta description (max 160 characters)
- Relevant keywords
- Optimized for search engines`,
  };

  return prompts[platform] || `Create ${platform} content based on: ${briefTitle}\n\n${draftContent.substring(0, 500)}`;
}

/**
 * @route   POST /api/packs/update-status
 * @desc    Update content pack status with validation
 * @access  Public
 */
exports.updateStatus = async (req, res) => {
  try {
    const { pack_id, status } = req.body;

    // Validation
    if (!pack_id) {
      return res.status(400).json({
        success: false,
        error: 'pack_id is required',
      });
    }

    if (!status) {
      return res.status(400).json({
        success: false,
        error: 'status is required',
      });
    }

    // Find pack
    let pack;
    if (global.usingMockDB && global.mockDB && global.mockDB.ContentPack) {
      pack = await global.mockDB.ContentPack.findOne({ pack_id });
    } else {
      pack = await ContentPack.findOne({ pack_id });
    }

    if (!pack) {
      return res.status(404).json({
        success: false,
        error: 'Content pack not found',
      });
    }

    // Save previous status before updating
    const previousStatus = pack.status;

    // Validate status transition
    const validation = validatePackStatusTransition(previousStatus, status);
    
    if (!validation.passed) {
      return res.status(400).json({
        success: false,
        error: validation.error,
      });
    }

    // Update status
    pack.status = status;

    // Save pack
    if (global.usingMockDB && global.mockDB && global.mockDB.ContentPack) {
      if (pack._id) {
        await global.mockDB.ContentPack.findByIdAndUpdate(pack._id, { status });
      }
    } else {
      await pack.save();
    }

    res.json({
      success: true,
      message: `Status updated from "${previousStatus}" to "${status}" successfully`,
      data: {
        pack_id: pack.pack_id,
        previous_status: previousStatus,
        new_status: status,
      },
    });
  } catch (error) {
    console.error('Error updating pack status:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update pack status',
    });
  }
};

/**
 * Publish Pack to Content
 * Creates a Content record from an approved pack
 */
exports.publishToContent = async (req, res) => {
  try {
    const { packId } = req.params;
    const userId = req.user?.id || req.user?._id;

    // Find the pack
    let pack;
    if (global.usingMockDB && global.mockDB && global.mockDB.ContentPack) {
      pack = await global.mockDB.ContentPack.findById(packId);
    } else {
      pack = await ContentPack.findById(packId);
    }

    if (!pack) {
      return res.status(404).json({
        success: false,
        error: 'Pack not found',
      });
    }

    // Validate status is approved
    if (pack.status !== 'approved') {
      return res.status(400).json({
        success: false,
        error: 'Only approved packs can be published to content',
      });
    }

    // Create Content from pack
    const Content = require('../models/Content');
    const contentData = {
      user: userId,
      pack_id: packId,
      title: `Content from Pack ${pack.pack_id || pack._id}`,
      body: pack.draft_content || '',
      status: 'published',
      industry: pack.industry || '',
      persona: pack.persona || '',
      published_at: new Date(),
    };

    let content;
    if (global.usingMockDB && global.mockDB && global.mockDB.Content) {
      content = await global.mockDB.Content.create(contentData);
    } else {
      content = new Content(contentData);
      await content.save();
    }

    // Update pack status to 'published'
    if (global.usingMockDB && global.mockDB && global.mockDB.ContentPack) {
      await global.mockDB.ContentPack.findByIdAndUpdate(packId, { status: 'published' });
    } else {
      pack.status = 'published';
      await pack.save();
    }

    res.json({
      success: true,
      message: 'Pack published to content successfully',
      data: {
        content,
        pack: { ...pack, status: 'published' },
      },
    });
  } catch (error) {
    console.error('Error publishing pack to content:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to publish pack to content',
    });
  }
};

