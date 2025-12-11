const { body } = require('express-validator');

// ========== AUTH VALIDATION ==========

// Validation rules cho register
exports.registerValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Vui lòng nhập tên')
    .isLength({ max: 50 })
    .withMessage('Tên không được quá 50 ký tự'),

  body('email')
    .trim()
    .notEmpty()
    .withMessage('Vui lòng nhập email')
    .isEmail()
    .withMessage('Email không hợp lệ')
    .normalizeEmail(),

  body('password')
    .notEmpty()
    .withMessage('Vui lòng nhập mật khẩu')
    .isLength({ min: 6 })
    .withMessage('Mật khẩu phải có ít nhất 6 ký tự'),
];

// Validation rules cho login
exports.loginValidation = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Vui lòng nhập email')
    .isEmail()
    .withMessage('Email không hợp lệ')
    .normalizeEmail(),

  body('password').notEmpty().withMessage('Vui lòng nhập mật khẩu'),
];

// ========== IDEA VALIDATION ==========

// Validation rules cho việc tạo ý tưởng
exports.createIdeaValidation = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Tiêu đề không được để trống')
    .isLength({ max: 200 })
    .withMessage('Tiêu đề không được quá 200 ký tự'),

  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Mô tả không được quá 500 ký tự'),

  body('content')
    .trim()
    .notEmpty()
    .withMessage('Nội dung không được để trống')
    .isLength({ max: 10000 })
    .withMessage('Nội dung không được quá 10000 ký tự'),

  body('status')
    .optional()
    .isIn(['draft', 'in-progress', 'published'])
    .withMessage('Trạng thái phải là draft, in-progress hoặc published'),

  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high'])
    .withMessage('Priority phải là low, medium hoặc high'),

  body('tags')
    .optional()
    .isArray()
    .withMessage('Tags phải là một mảng'),

  body('tags.*')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Tag không được để trống'),
];

// Validation rules cho việc cập nhật ý tưởng
exports.updateIdeaValidation = [
  body('title')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Tiêu đề không được để trống')
    .isLength({ max: 200 })
    .withMessage('Tiêu đề không được quá 200 ký tự'),

  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Mô tả không được quá 500 ký tự'),

  body('content')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Nội dung không được để trống')
    .isLength({ max: 10000 })
    .withMessage('Nội dung không được quá 10000 ký tự'),

  body('status')
    .optional()
    .isIn(['draft', 'in-progress', 'published'])
    .withMessage('Trạng thái phải là draft, in-progress hoặc published'),

  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high'])
    .withMessage('Priority phải là low, medium hoặc high'),

  body('tags')
    .optional()
    .isArray()
    .withMessage('Tags phải là một mảng'),

  body('tags.*')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Tag không được để trống'),
];

// ========== WEB SOURCE VALIDATION ==========

exports.createWebSourceValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Source name is required')
    .isLength({ max: 200 })
    .withMessage('Source name cannot exceed 200 characters'),

  body('url')
    .trim()
    .notEmpty()
    .withMessage('URL is required'),

  body('status')
    .optional()
    .isIn(['active', 'paused', 'error'])
    .withMessage('Status must be active, paused, or error'),

  body('checkInterval')
    .optional()
    .isInt({ min: 60000 })
    .withMessage('Check interval must be at least 60000ms (1 minute)'),

  body('notes')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Notes cannot exceed 1000 characters'),
];

exports.updateWebSourceValidation = [
  body('name')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Source name cannot exceed 200 characters'),

  body('url')
    .optional()
    .trim(),

  body('status')
    .optional()
    .isIn(['active', 'paused', 'error'])
    .withMessage('Status must be active, paused, or error'),
];

// ========== RULE VALIDATION ==========

exports.createRuleValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Rule name is required')
    .isLength({ max: 200 })
    .withMessage('Rule name cannot exceed 200 characters'),

  body('description')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Description cannot exceed 1000 characters'),

  body('monitor')
    .trim()
    .notEmpty()
    .withMessage('Monitor is required'),

  body('conditions')
    .isArray({ min: 1 })
    .withMessage('At least one condition is required'),

  body('action')
    .isIn(['createDraft', 'notifySlack', 'createIdea', 'sendEmail'])
    .withMessage('Invalid action type'),

  body('status')
    .optional()
    .isIn(['active', 'inactive'])
    .withMessage('Status must be active or inactive'),
];

// ========== CONTENT BRIEF VALIDATION ==========

exports.createBriefValidation = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Article title is required')
    .isLength({ max: 200 })
    .withMessage('Title cannot exceed 200 characters'),

  body('objective')
    .trim()
    .notEmpty()
    .withMessage('Main objective is required')
    .isLength({ max: 2000 })
    .withMessage('Objective cannot exceed 2000 characters'),

  body('toneOfVoice')
    .optional()
    .isIn(['professional', 'casual', 'witty', 'informative'])
    .withMessage('Invalid tone of voice'),

  body('template')
    .optional()
    .isIn(['seo-blog', 'press-release', 'social-media', 'email-newsletter', 'custom'])
    .withMessage('Invalid template'),

  body('status')
    .optional()
    .isIn(['draft', 'completed', 'archived'])
    .withMessage('Status must be draft, completed, or archived'),
];

// ========== DRAFT VALIDATION ==========

exports.createDraftValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Pack name is required')
    .isLength({ max: 200 })
    .withMessage('Pack name cannot exceed 200 characters'),

  body('status')
    .optional()
    .isIn(['draft', 'generating', 'completed', 'error'])
    .withMessage('Status must be draft, generating, completed, or error'),

  body('progress')
    .optional()
    .isInt({ min: 0, max: 100 })
    .withMessage('Progress must be between 0 and 100'),
];

// ========== CONTENT PLAN VALIDATION ==========

// Validation rules cho việc tạo kế hoạch nội dung
exports.createContentPlanValidation = [
  body('idea')
    .notEmpty()
    .withMessage('Vui lòng chọn ý tưởng liên kết')
    .custom((value) => {
      if (!value || String(value).trim() === '') {
        throw new Error('Vui lòng chọn ý tưởng liên kết');
      }
      
      const strValue = String(value).trim();
      
      // If using mock DB, accept any non-empty string
      if (global && global.usingMockDB) {
        return true;
      }
      
      // For real MongoDB, validate ObjectId format
      const mongoIdRegex = /^[0-9a-fA-F]{24}$/;
      if (mongoIdRegex.test(strValue)) {
        return true;
      }
      
      throw new Error('ID ý tưởng không hợp lệ');
    }),

  body('content')
    .trim()
    .notEmpty()
    .withMessage('Nội dung kế hoạch không được để trống')
    .isLength({ max: 5000 })
    .withMessage('Nội dung kế hoạch không được quá 5000 ký tự'),

  body('targetAudience')
    .trim()
    .notEmpty()
    .withMessage('Đối tượng người đọc không được để trống')
    .isLength({ max: 500 })
    .withMessage('Đối tượng người đọc không được quá 500 ký tự'),

  body('keyPoints')
    .optional()
    .isArray()
    .withMessage('Các điểm chính phải là một mảng'),

  body('keyPoints.*')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Điểm chính không được để trống'),

  body('status')
    .optional()
    .isIn(['draft', 'review', 'approved', 'rejected'])
    .withMessage('Trạng thái phải là draft, review, approved hoặc rejected'),
];

// Validation rules cho việc cập nhật kế hoạch nội dung
exports.updateContentPlanValidation = [
  body('idea')
    .optional()
    .custom((value) => {
      if (!value) return true; // Optional field
      
      // Accept both MongoDB ObjectId format and mock DB format
      const mongoIdRegex = /^[0-9a-fA-F]{24}$/;
      const mockIdRegex = /^(mock_|test_)[0-9a-zA-Z_]+$/;
      
      if (mongoIdRegex.test(value) || mockIdRegex.test(value)) {
        return true;
      }
      
      throw new Error('ID ý tưởng không hợp lệ');
    }),

  body('content')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Nội dung kế hoạch không được để trống')
    .isLength({ max: 5000 })
    .withMessage('Nội dung kế hoạch không được quá 5000 ký tự'),

  body('targetAudience')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Đối tượng người đọc không được để trống')
    .isLength({ max: 500 })
    .withMessage('Đối tượng người đọc không được quá 500 ký tự'),

  body('keyPoints')
    .optional()
    .isArray()
    .withMessage('Các điểm chính phải là một mảng'),

  body('keyPoints.*')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Điểm chính không được để trống'),

  body('status')
    .optional()
    .isIn(['draft', 'review', 'approved', 'rejected'])
    .withMessage('Trạng thái phải là draft, review, approved hoặc rejected'),
];
