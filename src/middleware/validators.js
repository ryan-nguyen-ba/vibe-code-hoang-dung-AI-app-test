const { body } = require('express-validator');

// Validation rules cho việc tạo ý tưởng
exports.createIdeaValidation = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Tiêu đề không được để trống')
    .isLength({ max: 200 })
    .withMessage('Tiêu đề không được quá 200 ký tự'),

  body('content')
    .trim()
    .notEmpty()
    .withMessage('Nội dung không được để trống')
    .isLength({ max: 5000 })
    .withMessage('Nội dung không được quá 5000 ký tự'),

  body('status')
    .optional()
    .isIn(['draft', 'published'])
    .withMessage('Trạng thái phải là draft hoặc published'),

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

  body('content')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Nội dung không được để trống')
    .isLength({ max: 5000 })
    .withMessage('Nội dung không được quá 5000 ký tự'),

  body('status')
    .optional()
    .isIn(['draft', 'published'])
    .withMessage('Trạng thái phải là draft hoặc published'),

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










