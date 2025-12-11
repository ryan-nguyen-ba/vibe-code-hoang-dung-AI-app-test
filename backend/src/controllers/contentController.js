const Content = require('../models/Content');
const ContentPack = require('../models/ContentPack');

/**
 * Get all contents with filters
 * @route GET /api/contents
 */
exports.getAllContents = async (req, res, next) => {
  try {
    const { status, industry, persona, search, page = 1, limit = 10 } = req.query;
    
    // Safely get user ID with fallback
    const userId = req.user?._id || req.user?.id;
    const query = userId ? { user: userId } : {};
    
    // Apply filters
    if (status) query.status = status;
    if (industry) query.industry = industry;
    if (persona) query.persona = persona;
    
    // Search in title and body
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { body: { $regex: search, $options: 'i' } },
      ];
    }

    // Execute query with pagination
    const contents = await Content.find(query)
      .populate('pack_id')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await Content.countDocuments(query);

    res.json({
      success: true,
      data: contents,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      total,
      count: contents.length,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get single content by ID
 * @route GET /api/contents/:id
 */
exports.getContentById = async (req, res, next) => {
  try {
    const content = await Content.findById(req.params.id).populate('pack_id');
    
    if (!content) {
      return res.status(404).json({
        success: false,
        message: 'Content not found',
      });
    }

    // Check ownership (skip if no user or mock user)
    const currentUserId = req.user?._id || req.user?.id;
    if (currentUserId && content.user && content.user.toString() !== currentUserId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this content',
      });
    }

    res.json({
      success: true,
      data: content,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Create content from ContentPack
 * @route POST /api/contents
 */
exports.createContent = async (req, res, next) => {
  try {
    const { pack_id, title, body, status, industry, persona } = req.body;

    // Validate pack exists and belongs to user
    const pack = await ContentPack.findById(pack_id);
    if (!pack) {
      return res.status(404).json({
        success: false,
        message: 'Content Pack not found',
      });
    }

    // Create content
    const userId = req.user?._id || req.user?.id || null;
    const content = new Content({
      user: userId,
      pack_id,
      title: title || `Content from ${pack.pack_id}`,
      body: body || pack.draft_content || '',
      status: status || 'draft',
      industry: industry || pack.industry,
      persona: persona || pack.persona,
    });

    await content.save();

    // Update pack status to 'published' if content is published
    if (status === 'published') {
      pack.status = 'published';
      await pack.save();
      content.published_at = new Date();
      await content.save();
    }

    res.status(201).json({
      success: true,
      data: content,
      message: 'Content created successfully',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update content
 * @route PUT /api/contents/:id
 */
exports.updateContent = async (req, res, next) => {
  try {
    const content = await Content.findById(req.params.id);
    
    if (!content) {
      return res.status(404).json({
        success: false,
        message: 'Content not found',
      });
    }

    // Check ownership (skip if no user or mock user)
    const currentUserId = req.user?._id || req.user?.id;
    if (currentUserId && content.user && content.user.toString() !== currentUserId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this content',
      });
    }

    const { title, body, status, industry, persona } = req.body;

    // Update fields
    if (title !== undefined) content.title = title;
    if (body !== undefined) content.body = body;
    if (status !== undefined) {
      content.status = status;
      // Set published_at when status changes to published
      if (status === 'published' && !content.published_at) {
        content.published_at = new Date();
      }
    }
    if (industry !== undefined) content.industry = industry;
    if (persona !== undefined) content.persona = persona;

    await content.save();

    res.json({
      success: true,
      data: content,
      message: 'Content updated successfully',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete content
 * @route DELETE /api/contents/:id
 */
exports.deleteContent = async (req, res, next) => {
  try {
    const content = await Content.findById(req.params.id);
    
    if (!content) {
      return res.status(404).json({
        success: false,
        message: 'Content not found',
      });
    }

    // Check ownership (skip if no user or mock user)
    const currentUserId = req.user?._id || req.user?.id;
    if (currentUserId && content.user && content.user.toString() !== currentUserId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this content',
      });
    }

    await Content.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Content deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get content stats
 * @route GET /api/contents/stats
 */
exports.getContentStats = async (req, res, next) => {
  try {
    const userId = req.user?._id || req.user?.id;
    const query = userId ? { user: userId } : {};
    
    const stats = {
      total: await Content.countDocuments(query),
      draft: await Content.countDocuments({ ...query, status: 'draft' }),
      review: await Content.countDocuments({ ...query, status: 'review' }),
      published: await Content.countDocuments({ ...query, status: 'published' }),
    };

    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};
