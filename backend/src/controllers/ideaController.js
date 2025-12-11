const Idea = require('../models/Idea');
const { validationResult } = require('express-validator');

// @desc    Lấy tất cả ý tưởng của user
// @route   GET /api/ideas
// @access  Private
exports.getAllIdeas = async (req, res, next) => {
  try {
    const { status, priority, tags, search, persona, industry, page = 1, limit = 10 } = req.query;

    // Xây dựng query filter - chỉ lấy ideas của user hiện tại
    const query = { user: req.user._id };

    if (status) {
      query.status = status;
    }

    if (priority) {
      query.priority = priority;
    }

    if (tags) {
      query.tags = { $in: tags.split(',') };
    }

    if (persona) {
      query.persona = { $regex: persona, $options: 'i' };
    }

    if (industry) {
      query.industry = { $regex: industry, $options: 'i' };
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } },
      ];
    }

    // Pagination
    const skip = (page - 1) * limit;
    let ideas, total;
    
    if (global.usingMockDB && global.mockDB && global.mockDB.Idea) {
      // Use mock DB
      const allIdeas = await Idea.find(query);
      total = allIdeas.length;
      
      // Sort, skip, limit manually
      ideas = allIdeas
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(skip, skip + parseInt(limit));
      
      // Populate user and linked_brief_id manually
      const ContentBrief = require('../models/ContentBrief');
      ideas = await Promise.all(ideas.map(async (idea) => {
        const populatedIdea = {
          ...idea,
          user: {
            _id: idea.user,
            name: req.user.name || 'Test User',
            email: req.user.email || 'test@example.com',
          },
        };
        
        // Populate linked_brief_id if exists
        if (idea.linked_brief_id) {
          let brief;
          if (global.usingMockDB && global.mockDB && global.mockDB.ContentBrief) {
            brief = await global.mockDB.ContentBrief.findById(idea.linked_brief_id);
          } else {
            brief = await ContentBrief.findById(idea.linked_brief_id).select('title status');
          }
          if (brief) {
            populatedIdea.linked_brief_id = brief;
          }
        }
        
        return populatedIdea;
      }));
    } else {
      // Use real MongoDB
      total = await Idea.countDocuments(query);
      ideas = await Idea.find(query)
        .populate('user', 'name email')
        .populate('linked_brief_id', 'title status')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit));
    }

    res.status(200).json({
      success: true,
      count: ideas.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      data: ideas,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Lấy một ý tưởng theo ID
// @route   GET /api/ideas/:id
// @access  Private
exports.getIdeaById = async (req, res, next) => {
  try {
    const idea = await Idea.findById(req.params.id).populate(
      'user',
      'name email'
    );

    if (!idea) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy ý tưởng',
      });
    }

    // Kiểm tra quyền truy cập - chỉ user sở hữu mới xem được
    if (idea.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền truy cập ý tưởng này',
      });
    }

    res.status(200).json({
      success: true,
      data: idea,
    });
  } catch (error) {
    if (error.kind === 'ObjectId') {
      return res.status(404).json({
        success: false,
        message: 'ID không hợp lệ',
      });
    }
    next(error);
  }
};

// @desc    Tạo ý tưởng mới
// @route   POST /api/ideas
// @access  Private
exports.createIdea = async (req, res, next) => {
  try {
    // Kiểm tra validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array(),
      });
    }

    const { title, description, content, status, priority, tags, persona, industry } = req.body;

    let idea;
    
    if (global.usingMockDB && global.mockDB && global.mockDB.Idea) {
      // Use mock DB
      idea = await Idea.create({
        user: req.user._id,
        title,
        description,
        content,
        status,
        priority,
        tags,
        persona,
        industry,
      });
      
      // Populate user info manually for mock DB
      idea.user = {
        _id: req.user._id,
        name: req.user.name || 'Test User',
        email: req.user.email || 'test@example.com',
      };
    } else {
      // Use real MongoDB
      idea = await Idea.create({
        user: req.user._id,
        title,
        description,
        content,
        status,
        priority,
        tags,
        persona,
        industry,
      });
      
      // Populate user info
      await idea.populate('user', 'name email');
    }

    console.log(`✅ Idea created: ${idea._id}, Title: ${idea.title}`);
    console.log(`📦 Using Mock DB: ${global.usingMockDB}`);

    res.status(201).json({
      success: true,
      message: 'Tạo ý tưởng thành công',
      data: idea,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cập nhật ý tưởng
// @route   PUT /api/ideas/:id
// @access  Private
exports.updateIdea = async (req, res, next) => {
  try {
    // Kiểm tra validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array(),
      });
    }

    let idea = await Idea.findById(req.params.id);

    if (!idea) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy ý tưởng',
      });
    }

    // Kiểm tra quyền sở hữu
    if (idea.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền cập nhật ý tưởng này',
      });
    }

    const { title, description, content, status, priority, tags, persona, industry } = req.body;

    // Cập nhật các trường
    idea = await Idea.findByIdAndUpdate(
      req.params.id,
      { title, description, content, status, priority, tags, persona, industry },
      {
        new: true,
        runValidators: true,
      }
    ).populate('user', 'name email');

    res.status(200).json({
      success: true,
      message: 'Cập nhật ý tưởng thành công',
      data: idea,
    });
  } catch (error) {
    if (error.kind === 'ObjectId') {
      return res.status(404).json({
        success: false,
        message: 'ID không hợp lệ',
      });
    }
    next(error);
  }
};

// @desc    Xóa ý tưởng
// @route   DELETE /api/ideas/:id
// @access  Private
exports.deleteIdea = async (req, res, next) => {
  try {
    const idea = await Idea.findById(req.params.id);

    if (!idea) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy ý tưởng',
      });
    }

    // Kiểm tra quyền sở hữu
    if (idea.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền xóa ý tưởng này',
      });
    }

    await idea.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Xóa ý tưởng thành công',
      data: {},
    });
  } catch (error) {
    if (error.kind === 'ObjectId') {
      return res.status(404).json({
        success: false,
        message: 'ID không hợp lệ',
      });
    }
    next(error);
  }
};

// @desc    Convert Idea to Brief
// @route   POST /api/ideas/:id/convert-to-brief
// @access  Private
exports.convertToBrief = async (req, res, next) => {
  try {
    const idea = await Idea.findById(req.params.id);
    
    if (!idea) {
      return res.status(404).json({ 
        success: false, 
        message: 'Idea not found' 
      });
    }
    
    // Check ownership
    if (idea.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ 
        success: false, 
        message: 'Not authorized to convert this idea' 
      });
    }

    // Check if already converted
    if (idea.linked_brief_id) {
      return res.status(400).json({
        success: false,
        message: 'Idea already converted to brief',
        data: { briefId: idea.linked_brief_id }
      });
    }

    const ContentBrief = require('../models/ContentBrief');

    // Create brief from idea
    const briefData = {
      user: req.user._id,
      title: idea.title,
      objective: idea.content,
      targetAudience: idea.persona ? [idea.persona] : [],
      industry: idea.industry || '',
      persona: idea.persona || '',
      contentStructure: [],
      keywords: idea.tags || [],
      status: 'draft',
      idea_id: idea._id,
    };

    let brief;
    if (global.usingMockDB && global.mockDB && global.mockDB.ContentBrief) {
      brief = await global.mockDB.ContentBrief.create(briefData);
    } else {
      brief = new ContentBrief(briefData);
      await brief.save();
    }

    // Update idea with linked_brief_id
    await Idea.findByIdAndUpdate(idea._id, { 
      linked_brief_id: brief._id 
    });

    res.status(201).json({
      success: true,
      message: 'Idea converted to brief successfully',
      data: brief,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Lấy thống kê của user
// @route   GET /api/ideas/stats
// @access  Private
exports.getStats = async (req, res, next) => {
  try {
    // Chỉ lấy thống kê của user hiện tại
    const totalIdeas = await Idea.countDocuments({ user: req.user._id });
    const newIdeas = await Idea.countDocuments({
      user: req.user._id,
      status: 'new',
    });
    const selectedIdeas = await Idea.countDocuments({
      user: req.user._id,
      status: 'selected',
    });
    const approvedIdeas = await Idea.countDocuments({
      user: req.user._id,
      status: 'approved',
    });

    // Lấy các tags phổ biến của user
    const popularTags = await Idea.aggregate([
      { $match: { user: req.user._id } },
      { $unwind: '$tags' },
      { $group: { _id: '$tags', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]);

    // Thống kê theo priority
    const priorityStats = await Idea.aggregate([
      { $match: { user: req.user._id } },
      { $group: { _id: '$priority', count: { $sum: 1 } } },
    ]);

    res.status(200).json({
      success: true,
      data: {
        total: totalIdeas,
        new: newIdeas,
        selected: selectedIdeas,
        approved: approvedIdeas,
        draft: newIdeas, // Backward compat
        popularTags: popularTags.map((tag) => ({
          name: tag._id,
          count: tag.count,
        })),
        priorityStats: priorityStats.reduce((acc, item) => {
          acc[item._id] = item.count;
          return acc;
        }, {}),
      },
    });
  } catch (error) {
    next(error);
  }
};
