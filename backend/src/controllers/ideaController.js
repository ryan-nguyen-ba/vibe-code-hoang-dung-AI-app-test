const Idea = require('../models/Idea');
const { validationResult } = require('express-validator');

// @desc    Lấy tất cả ý tưởng của user
// @route   GET /api/ideas
// @access  Private
exports.getAllIdeas = async (req, res, next) => {
  try {
    const { status, priority, tags, search, page = 1, limit = 10 } = req.query;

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

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } },
      ];
    }

    // Pagination
    const skip = (page - 1) * limit;
    const total = await Idea.countDocuments(query);

    const ideas = await Idea.find(query)
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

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

    const { title, description, content, status, priority, tags } = req.body;

    const idea = await Idea.create({
      user: req.user._id,
      title,
      description,
      content,
      status,
      priority,
      tags,
    });

    // Populate user info
    await idea.populate('user', 'name email');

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

    const { title, description, content, status, priority, tags } = req.body;

    // Cập nhật các trường
    idea = await Idea.findByIdAndUpdate(
      req.params.id,
      { title, description, content, status, priority, tags },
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

// @desc    Lấy thống kê của user
// @route   GET /api/ideas/stats
// @access  Private
exports.getStats = async (req, res, next) => {
  try {
    // Chỉ lấy thống kê của user hiện tại
    const totalIdeas = await Idea.countDocuments({ user: req.user._id });
    const draftIdeas = await Idea.countDocuments({
      user: req.user._id,
      status: 'draft',
    });
    const inProgressIdeas = await Idea.countDocuments({
      user: req.user._id,
      status: 'in-progress',
    });
    const publishedIdeas = await Idea.countDocuments({
      user: req.user._id,
      status: 'published',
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
        draft: draftIdeas,
        inProgress: inProgressIdeas,
        published: publishedIdeas,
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
