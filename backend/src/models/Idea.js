const mongoose = require('mongoose');

const ideaSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Vui lòng nhập tiêu đề'],
      trim: true,
      maxlength: [200, 'Tiêu đề không được quá 200 ký tự'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Mô tả không được quá 500 ký tự'],
    },
    content: {
      type: String,
      required: [true, 'Vui lòng nhập nội dung'],
      maxlength: [10000, 'Nội dung không được quá 10000 ký tự'],
    },
    status: {
      type: String,
      enum: {
        values: ['draft', 'in-progress', 'published'],
        message: 'Trạng thái phải là draft, in-progress hoặc published',
      },
      default: 'draft',
    },
    priority: {
      type: String,
      enum: {
        values: ['low', 'medium', 'high'],
        message: 'Priority phải là low, medium hoặc high',
      },
      default: 'medium',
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
    scheduledPosts: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'ScheduledPost',
      },
    ],
  },
  {
    timestamps: true, // Tự động thêm createdAt và updatedAt
  }
);

// Index để tối ưu tìm kiếm
ideaSchema.index({ title: 'text', content: 'text', description: 'text' });
ideaSchema.index({ status: 1 });
ideaSchema.index({ priority: 1 });
ideaSchema.index({ tags: 1 });
ideaSchema.index({ user: 1 });

const Idea = mongoose.model('Idea', ideaSchema);

module.exports = Idea;

