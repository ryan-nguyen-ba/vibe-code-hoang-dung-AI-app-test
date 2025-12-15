const mongoose = require('mongoose');

const ideaSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Vui lòng nhập tiêu đề'],
      trim: true,
      maxlength: [200, 'Tiêu đề không được quá 200 ký tự'],
    },
    content: {
      type: String,
      required: [true, 'Vui lòng nhập nội dung'],
      maxlength: [5000, 'Nội dung không được quá 5000 ký tự'],
    },
    status: {
      type: String,
      enum: {
        values: ['draft', 'published'],
        message: 'Trạng thái phải là draft hoặc published',
      },
      default: 'draft',
    },
    tags: {
      type: [String],
      default: [],
      validate: {
        validator: function (tags) {
          return tags.every((tag) => tag.trim().length > 0);
        },
        message: 'Tags không được để trống',
      },
    },
  },
  {
    timestamps: true, // Tự động thêm createdAt và updatedAt
  }
);

// Index để tối ưu tìm kiếm
ideaSchema.index({ title: 'text', content: 'text' });
ideaSchema.index({ status: 1 });
ideaSchema.index({ tags: 1 });

const Idea = mongoose.model('Idea', ideaSchema);

module.exports = Idea;










