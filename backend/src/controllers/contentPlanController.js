const ContentPlan = require('../models/ContentPlan');
const Idea = require('../models/Idea');
const { validationResult } = require('express-validator');
const { generateContentPlanFromIdea } = require('../services/contentPlanService');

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
    
    let contentPlans, total;
    
    // Handle Mock DB vs MongoDB
    if (global.usingMockDB && global.mockDB && global.mockDB.ContentPlan) {
      total = await ContentPlan.countDocuments(query);
      // Mock DB: find() returns query builder directly (not async)
      contentPlans = await ContentPlan.find(query)
        .populate('idea', 'title description')
        .populate('user', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit));
    } else {
      total = await ContentPlan.countDocuments(query);
      contentPlans = await ContentPlan.find(query)
        .populate('idea', 'title description')
        .populate('user', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit));
    }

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
    let contentPlan;
    
    // Handle Mock DB vs MongoDB
    if (global.usingMockDB && global.mockDB && global.mockDB.ContentPlan) {
      contentPlan = await ContentPlan.findById(req.params.id);
      // Mock DB findById returns object with populate method
      if (contentPlan && typeof contentPlan.populate === 'function') {
        contentPlan = await contentPlan.populate('idea').populate('user');
      }
    } else {
      contentPlan = await ContentPlan.findById(req.params.id)
        .populate('idea', 'title description content')
        .populate('user', 'name email');
    }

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

    let contentPlans;
    
    // Handle Mock DB vs MongoDB
    if (global.usingMockDB && global.mockDB && global.mockDB.ContentPlan) {
      contentPlans = await ContentPlan.find({
        idea: ideaId,
        user: req.user._id,
      })
        .populate('idea', 'title description')
        .sort({ createdAt: -1 });
    } else {
      contentPlans = await ContentPlan.find({
        idea: ideaId,
        user: req.user._id,
      })
        .populate('idea', 'title description')
        .sort({ createdAt: -1 });
    }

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
    let ideaDoc;
    
    if (global.usingMockDB && global.mockDB && global.mockDB.Idea) {
      // For mock DB, try to find idea but allow creation even if not found
      // (since ideas might come from testRoutes which uses different storage)
      ideaDoc = await global.mockDB.Idea.findById(idea);
      
      // If not found, create a minimal idea object for creation
      // This allows ContentPlan creation with any idea ID when using mock DB
      if (!ideaDoc) {
        ideaDoc = { _id: idea, user: req.user._id };
      } else {
        // Check ownership if idea has user field
        if (ideaDoc.user && ideaDoc.user.toString() !== req.user._id.toString()) {
          return res.status(403).json({
            success: false,
            message: 'Bạn không có quyền tạo kế hoạch cho ý tưởng này',
          });
        }
      }
    } else {
      // Real MongoDB - strict validation
      ideaDoc = await Idea.findById(idea);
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
    }

    let contentPlan;
    
    // Handle Mock DB vs MongoDB
    if (global.usingMockDB && global.mockDB && global.mockDB.ContentPlan) {
      contentPlan = await global.mockDB.ContentPlan.create({
        user: req.user._id,
        idea,
        content,
        targetAudience,
        keyPoints: keyPoints || [],
        status: status || 'draft',
      });
      
      // Mock DB populate - manually fetch related data
      try {
        const ideaDoc = await Idea.findById(idea);
        if (ideaDoc) {
          contentPlan.idea = {
            _id: ideaDoc._id,
            title: ideaDoc.title,
            description: ideaDoc.description,
          };
        }
      } catch (err) {
        console.error('Error populating idea:', err);
      }
      
      try {
        const userDoc = global.mockDB.User ? await global.mockDB.User.findById(req.user._id) : req.user;
        if (userDoc) {
          contentPlan.user = {
            _id: userDoc._id || req.user._id,
            name: userDoc.name || 'Test User',
            email: userDoc.email || 'test@example.com',
          };
        } else {
          contentPlan.user = {
            _id: req.user._id,
            name: req.user.name || 'Test User',
            email: req.user.email || 'test@example.com',
          };
        }
      } catch (err) {
        console.error('Error populating user:', err);
        contentPlan.user = {
          _id: req.user._id,
          name: req.user.name || 'Test User',
          email: req.user.email || 'test@example.com',
        };
      }
    } else {
      contentPlan = await ContentPlan.create({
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
    }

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

    let contentPlan;
    
    // Handle Mock DB vs MongoDB
    if (global.usingMockDB && global.mockDB && global.mockDB.ContentPlan) {
      contentPlan = await ContentPlan.findById(req.params.id);
      if (contentPlan && contentPlan.then) {
        contentPlan = await contentPlan;
      }
    } else {
      contentPlan = await ContentPlan.findById(req.params.id);
    }

    if (!contentPlan) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy kế hoạch nội dung',
      });
    }

    // Kiểm tra quyền sở hữu
    const userId = contentPlan.user?._id || contentPlan.user;
    if (userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền cập nhật kế hoạch nội dung này',
      });
    }

    const { content, targetAudience, keyPoints, status } = req.body;

    // Nếu có thay đổi idea, kiểm tra quyền
    const ideaId = contentPlan.idea?._id || contentPlan.idea;
    if (req.body.idea && req.body.idea !== ideaId.toString()) {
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

    // Update content plan
    if (global.usingMockDB && global.mockDB && global.mockDB.ContentPlan) {
      contentPlan = await ContentPlan.findByIdAndUpdate(
        req.params.id,
        updateData,
        {
          new: true,
          runValidators: true,
        }
      );
      // Populate manually for mock DB if needed
      if (contentPlan && contentPlan.populate) {
        contentPlan = await contentPlan.populate('idea').populate('user');
      }
    } else {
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
    }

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
    let contentPlan;
    const userId = req.user._id || req.user.id;
    
    // Handle Mock DB vs MongoDB
    if (global.usingMockDB && global.mockDB && global.mockDB.ContentPlan) {
      // Mock DB: findById returns a query builder (thenable)
      const queryBuilder = ContentPlan.findById(req.params.id);
      contentPlan = await queryBuilder;
      
      if (!contentPlan) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy kế hoạch nội dung',
        });
      }

      // Extract user ID from plan (could be string or object)
      const planUserId = typeof contentPlan.user === 'object' && contentPlan.user?._id
        ? contentPlan.user._id
        : contentPlan.user;

      // Kiểm tra quyền sở hữu
      if (planUserId && planUserId.toString() !== userId.toString()) {
        return res.status(403).json({
          success: false,
          message: 'Bạn không có quyền xóa kế hoạch nội dung này',
        });
      }

      // Delete using mock DB
      await global.mockDB.ContentPlan.findByIdAndDelete(req.params.id);
    } else {
      // MongoDB
      contentPlan = await ContentPlan.findById(req.params.id);

      if (!contentPlan) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy kế hoạch nội dung',
        });
      }

      // Kiểm tra quyền sở hữu
      if (contentPlan.user.toString() !== userId.toString()) {
        return res.status(403).json({
          success: false,
          message: 'Bạn không có quyền xóa kế hoạch nội dung này',
        });
      }

      await ContentPlan.findByIdAndDelete(req.params.id);
    }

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

// @desc    AI tự động tạo kế hoạch nội dung từ ý tưởng
// @route   POST /api/content-plans/generate
// @access  Private
exports.generateContentPlanFromIdea = async (req, res, next) => {
  try {
    const { ideaId, provider = 'openai', targetAudience, ideaData } = req.body;

    // Validate input
    if (!ideaId) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng cung cấp ID của ý tưởng',
      });
    }

    console.log(`\n🔍 Looking for idea with ID: ${ideaId}`);
    console.log(`👤 User ID: ${req.user._id}`);
    console.log(`📦 Using Mock DB: ${global.usingMockDB}`);

    // Lấy idea từ database
    let ideaDoc;
    
    if (global.usingMockDB && global.mockDB && global.mockDB.Idea) {
      // Tìm idea trong mock DB, kết hợp cả ID và user filter để đảm bảo ownership
      const allIdeas = await global.mockDB.Idea.find({ user: req.user._id });
      ideaDoc = allIdeas.find(i => i._id === ideaId || String(i._id) === String(ideaId));
      
      console.log(`📋 Found ${allIdeas.length} ideas for user`);
      console.log(`✅ Idea found: ${ideaDoc ? 'YES' : 'NO'}`);
      
      if (!ideaDoc) {
        // Fallback: Tìm không filter user (để debug)
        ideaDoc = await global.mockDB.Idea.findById(ideaId);
        if (ideaDoc) {
          console.log(`⚠️  Idea found but belongs to different user: ${ideaDoc.user} vs ${req.user._id}`);
        }
      }
    } else {
      // Real DB: Tìm idea và kiểm tra ownership
      ideaDoc = await Idea.findById(ideaId);
      
      if (ideaDoc && ideaDoc.user) {
        // Populate user để kiểm tra ownership
        if (typeof ideaDoc.user === 'object' && ideaDoc.user._id) {
          ideaDoc.user = ideaDoc.user._id;
        }
      }
    }

    // Fallback: nếu không tìm thấy trong DB nhưng frontend gửi kèm dữ liệu idea (demo/mode mock)
    if (!ideaDoc && ideaData) {
      console.log(`ℹ️  Idea not found in DB, using ideaData from request for demo mode`);
      ideaDoc = {
        _id: ideaId,
        user: req.user._id,
        title: ideaData.title || '',
        description: ideaData.description || '',
        content: ideaData.content || ideaData.description || '',
        tags: ideaData.tags || [],
      };
    }

    if (!ideaDoc) {
      console.log(`❌ Idea not found with ID: ${ideaId}`);
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy ý tưởng. Vui lòng kiểm tra lại ID hoặc đảm bảo ý tưởng thuộc về bạn.',
      });
    }

    // Kiểm tra quyền sở hữu
    const ideaUserId = ideaDoc.user?.toString ? ideaDoc.user.toString() : String(ideaDoc.user);
    const currentUserId = req.user._id?.toString ? req.user._id.toString() : String(req.user._id);
    
    if (ideaUserId !== currentUserId) {
      console.log(`❌ Ownership mismatch: Idea user=${ideaUserId}, Current user=${currentUserId}`);
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền tạo kế hoạch cho ý tưởng này',
      });
    }

    console.log(`🚀 Generating content plan for idea: ${ideaId}`);

    // Generate content plan từ idea sử dụng AI
    const generatedPlan = await generateContentPlanFromIdea(ideaDoc, {
      provider,
      targetAudience,
    });

    // Lưu vào database
    let contentPlan;
    
    if (global.usingMockDB && global.mockDB && global.mockDB.ContentPlan) {
      contentPlan = await global.mockDB.ContentPlan.create({
        user: req.user._id,
        idea: ideaId,
        content: generatedPlan.content,
        targetAudience: generatedPlan.targetAudience,
        keyPoints: generatedPlan.keyPoints || [],
        status: 'draft',
      });

      // Populate fields manually
      if (ideaDoc) {
        contentPlan.idea = {
          _id: ideaDoc._id,
          title: ideaDoc.title,
          description: ideaDoc.description,
        };
      }
      
      contentPlan.user = {
        _id: req.user._id,
        name: req.user.name || 'Test User',
        email: req.user.email || 'test@example.com',
      };
    } else {
      contentPlan = await ContentPlan.create({
        user: req.user._id,
        idea: ideaId,
        content: generatedPlan.content,
        targetAudience: generatedPlan.targetAudience,
        keyPoints: generatedPlan.keyPoints || [],
        status: 'draft',
      });

      await contentPlan.populate('idea', 'title description');
      await contentPlan.populate('user', 'name email');
    }

    res.status(201).json({
      success: true,
      message: 'Tạo kế hoạch nội dung thành công bằng AI',
      data: contentPlan,
      metadata: generatedPlan.metadata,
    });

  } catch (error) {
    console.error('Error generating content plan:', error);
    next(error);
  }
};

