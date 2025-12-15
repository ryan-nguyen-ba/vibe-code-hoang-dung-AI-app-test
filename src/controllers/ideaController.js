const Idea = require('../models/Idea');
const { validationResult } = require('express-validator');

// @desc    Lấy tất cả ý tưởng
// @route   GET /api/ideas
// @access  Public
exports.getAllIdeas = async (req, res, next) => {
  try {
    const { status, tags, search, page = 1, limit = 10 } = req.query;

    // Xây dựng query filter
    const query = {};

    if (status) {
      query.status = status;
    }

    if (tags) {
      query.tags = { $in: tags.split(',') };
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } },
      ];
    }

    // Pagination
    const skip = (page - 1) * limit;
    const total = await Idea.countDocuments(query);

    const ideas = await Idea.find(query)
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
// @access  Public
exports.getIdeaById = async (req, res, next) => {
  try {
    const idea = await Idea.findById(req.params.id);

    if (!idea) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy ý tưởng',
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
// @access  Public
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

    const { title, content, status, tags } = req.body;

    const idea = await Idea.create({
      title,
      content,
      status,
      tags,
    });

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
// @access  Public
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

    const { title, content, status, tags } = req.body;

    let idea = await Idea.findById(req.params.id);

    if (!idea) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy ý tưởng',
      });
    }

    // Cập nhật các trường
    idea = await Idea.findByIdAndUpdate(
      req.params.id,
      { title, content, status, tags },
      {
        new: true,
        runValidators: true,
      }
    );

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
// @access  Public
exports.deleteIdea = async (req, res, next) => {
  try {
    const idea = await Idea.findById(req.params.id);

    if (!idea) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy ý tưởng',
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

// @desc    Lấy thống kê
// @route   GET /api/ideas/stats
// @access  Public
exports.getStats = async (req, res, next) => {
  try {
    const totalIdeas = await Idea.countDocuments();
    const draftIdeas = await Idea.countDocuments({ status: 'draft' });
    const publishedIdeas = await Idea.countDocuments({ status: 'published' });

    // Lấy các tags phổ biến
    const popularTags = await Idea.aggregate([
      { $unwind: '$tags' },
      { $group: { _id: '$tags', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]);

    res.status(200).json({
      success: true,
      data: {
        total: totalIdeas,
        draft: draftIdeas,
        published: publishedIdeas,
        popularTags: popularTags.map((tag) => ({
          name: tag._id,
          count: tag.count,
        })),
      },
    });
  } catch (error) {
    next(error);
  }
};










