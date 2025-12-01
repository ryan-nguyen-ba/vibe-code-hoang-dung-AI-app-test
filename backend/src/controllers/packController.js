/**
 * Content Pack Controller
 * Handles content pack generation with SSE streaming
 */

const ContentPack = require('../models/ContentPack');
const aiService = require('../services/aiService');
const { createPromptFromBrief, validateBrief } = require('../services/packService');
const { countWords } = require('../utils/wordCount');
const crypto = require('crypto');

/**
 * @route   POST /api/packs/draft
 * @desc    Generate draft content pack with SSE streaming
 * @access  Public (có thể thêm auth middleware sau)
 */
exports.generateDraft = async (req, res) => {
  const { pack_id, brief_id, audience, provider = 'gemini' } = req.body;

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
        if (pack) {
          pack = await pack.populate('brief_id');
        }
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
    const result = await aiService.stream({
      prompt,
      provider,
      onChunk: (chunk) => {
        fullContent += chunk;
        
        // Send chunk to client via SSE
        res.write(`event: chunk\n`);
        res.write(`data: ${JSON.stringify({ 
          content: chunk,
          word_count: countWords(fullContent),
        })}\n\n`);

        // Update pack in background (non-blocking)
        pack.draft_content = fullContent;
        pack.word_count = countWords(fullContent);
        // Save in background - non-blocking
        if (pack.save) {
          pack.save().catch(err => console.error('Error updating pack:', err));
        }
      },
    });

    // Update pack with final content and metadata
    pack.draft_content = fullContent;
    pack.word_count = countWords(fullContent);
    pack.status = 'draft';
    pack.provider = result.provider;
    pack.model = result.model;
    
    if (global.usingMockDB && global.mockDB && global.mockDB.ContentPack && pack.save) {
      await pack.save();
    } else if (!global.usingMockDB) {
      await pack.save();
    }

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

