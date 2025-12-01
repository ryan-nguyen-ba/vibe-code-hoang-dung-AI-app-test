const ContentPlan = require('../models/ContentPlan');
const Idea = require('../models/Idea');
const { validationResult } = require('express-validator');

// @desc    Lấy tất cả kế hoạch nội dung của user
// @route   GET /api/content-plans
// @access  Private
exports.getAllContentPlans = async (req, res, next) => {
  try {
    const { ideaId, status, search, page = 1, limit = 10 } = req.query;

    // Xây dựng query filter - chỉ lấy plans của user hiện tại
    const query = { user: req.user._id };

    if (ideaId) {
      query.idea = ideaId;
    }

    if (status) {
      query.status = status;
    }

    if (search) {
      query.$or = [
        { content: { $regex: search, $options: 'i' } },
        { targetAudience: { $regex: search, $options: 'i' } },
      ];
    }

    // Pagination
    const skip = (page - 1) * limit;
    const total = await ContentPlan.countDocuments(query);

    const contentPlans = await ContentPlan.find(query)
      .populate('idea', 'title description')
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.status(200).json({
      success: true,
      count: contentPlans.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      data: contentPlans,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Lấy một kế hoạch nội dung theo ID
// @route   GET /api/content-plans/:id
// @access  Private
exports.getContentPlanById = async (req, res, next) => {
  try {
    const contentPlan = await ContentPlan.findById(req.params.id)
      .populate('idea', 'title description content')
      .populate('user', 'name email');

    if (!contentPlan) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy kế hoạch nội dung',
      });
    }

    // Kiểm tra quyền truy cập - chỉ user sở hữu mới xem được
    if (contentPlan.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền truy cập kế hoạch nội dung này',
      });
    }

    res.status(200).json({
      success: true,
      data: contentPlan,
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

// @desc    Lấy tất cả kế hoạch nội dung theo idea_id
// @route   GET /api/content-plans/idea/:ideaId
// @access  Private
exports.getContentPlansByIdeaId = async (req, res, next) => {
  try {
    const { ideaId } = req.params;

    // Kiểm tra idea có tồn tại và thuộc về user không
    const idea = await Idea.findById(ideaId);
    if (!idea) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy ý tưởng',
      });
    }

    if (idea.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền truy cập ý tưởng này',
      });
    }

    const contentPlans = await ContentPlan.find({
      idea: ideaId,
      user: req.user._id,
    })
      .populate('idea', 'title description')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: contentPlans.length,
      data: contentPlans,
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

// @desc    Tạo kế hoạch nội dung mới
// @route   POST /api/content-plans
// @access  Private
exports.createContentPlan = async (req, res, next) => {
  try {
    // Kiểm tra validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array(),
      });
    }

    const { idea, content, targetAudience, keyPoints, status } = req.body;

    // Kiểm tra idea có tồn tại và thuộc về user không
    const ideaDoc = await Idea.findById(idea);
    if (!ideaDoc) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy ý tưởng',
      });
    }

    if (ideaDoc.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền tạo kế hoạch cho ý tưởng này',
      });
    }

    const contentPlan = await ContentPlan.create({
      user: req.user._id,
      idea,
      content,
      targetAudience,
      keyPoints: keyPoints || [],
      status: status || 'draft',
    });

    // Populate các thông tin liên quan
    await contentPlan.populate('idea', 'title description');
    await contentPlan.populate('user', 'name email');

    res.status(201).json({
      success: true,
      message: 'Tạo kế hoạch nội dung thành công',
      data: contentPlan,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cập nhật kế hoạch nội dung
// @route   PUT /api/content-plans/:id
// @access  Private
exports.updateContentPlan = async (req, res, next) => {
  try {
    // Kiểm tra validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array(),
      });
    }

    let contentPlan = await ContentPlan.findById(req.params.id);

    if (!contentPlan) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy kế hoạch nội dung',
      });
    }

    // Kiểm tra quyền sở hữu
    if (contentPlan.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền cập nhật kế hoạch nội dung này',
      });
    }

    const { content, targetAudience, keyPoints, status } = req.body;

    // Nếu có thay đổi idea, kiểm tra quyền
    if (req.body.idea && req.body.idea !== contentPlan.idea.toString()) {
      const ideaDoc = await Idea.findById(req.body.idea);
      if (!ideaDoc) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy ý tưởng mới',
        });
      }

      if (ideaDoc.user.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: 'Bạn không có quyền liên kết với ý tưởng này',
        });
      }
    }

    // Cập nhật các trường
    const updateData = {};
    if (content !== undefined) updateData.content = content;
    if (targetAudience !== undefined) updateData.targetAudience = targetAudience;
    if (keyPoints !== undefined) updateData.keyPoints = keyPoints;
    if (status !== undefined) updateData.status = status;
    if (req.body.idea) updateData.idea = req.body.idea;

    contentPlan = await ContentPlan.findByIdAndUpdate(
      req.params.id,
      updateData,
      {
        new: true,
        runValidators: true,
      }
    )
      .populate('idea', 'title description')
      .populate('user', 'name email');

    res.status(200).json({
      success: true,
      message: 'Cập nhật kế hoạch nội dung thành công',
      data: contentPlan,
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

// @desc    Xóa kế hoạch nội dung
// @route   DELETE /api/content-plans/:id
// @access  Private
exports.deleteContentPlan = async (req, res, next) => {
  try {
    const contentPlan = await ContentPlan.findById(req.params.id);

    if (!contentPlan) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy kế hoạch nội dung',
      });
    }

    // Kiểm tra quyền sở hữu
    if (contentPlan.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền xóa kế hoạch nội dung này',
      });
    }

    await contentPlan.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Xóa kế hoạch nội dung thành công',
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

// @desc    Lấy thống kê kế hoạch nội dung
// @route   GET /api/content-plans/stats
// @access  Private
exports.getStats = async (req, res, next) => {
  try {
    // Chỉ lấy thống kê của user hiện tại
    const totalPlans = await ContentPlan.countDocuments({ user: req.user._id });
    const draftPlans = await ContentPlan.countDocuments({
      user: req.user._id,
      status: 'draft',
    });
    const reviewPlans = await ContentPlan.countDocuments({
      user: req.user._id,
      status: 'review',
    });
    const approvedPlans = await ContentPlan.countDocuments({
      user: req.user._id,
      status: 'approved',
    });
    const rejectedPlans = await ContentPlan.countDocuments({
      user: req.user._id,
      status: 'rejected',
    });

    res.status(200).json({
      success: true,
      data: {
        total: totalPlans,
        draft: draftPlans,
        review: reviewPlans,
        approved: approvedPlans,
        rejected: rejectedPlans,
      },
    });
  } catch (error) {
    next(error);
  }
};


