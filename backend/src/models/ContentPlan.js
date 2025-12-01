const mongoose = require('mongoose');

const contentPlanSchema = new mongoose.Schema(
  {
    idea: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Idea',
      required: [true, 'Vui lòng chọn ý tưởng liên kết'],
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    content: {
      type: String,
      required: [true, 'Vui lòng nhập nội dung kế hoạch'],
      trim: true,
      maxlength: [5000, 'Nội dung kế hoạch không được quá 5000 ký tự'],
    },
    targetAudience: {
      type: String,
      required: [true, 'Vui lòng nhập đối tượng người đọc'],
      trim: true,
      maxlength: [500, 'Đối tượng người đọc không được quá 500 ký tự'],
    },
    keyPoints: {
      type: [String],
      default: [],
      validate: {
        validator: function (points) {
          return points.every((point) => point.trim().length > 0);
        },
        message: 'Các điểm chính không được để trống',
      },
    },
    status: {
      type: String,
      enum: {
        values: ['draft', 'review', 'approved', 'rejected'],
        message: 'Trạng thái phải là draft, review, approved hoặc rejected',
      },
      default: 'draft',
    },
  },
  {
    timestamps: true, // Tự động thêm createdAt và updatedAt
  }
);

// Index để tối ưu tìm kiếm
contentPlanSchema.index({ idea: 1, user: 1 });
contentPlanSchema.index({ status: 1 });
contentPlanSchema.index({ createdAt: -1 });
contentPlanSchema.index({ content: 'text', targetAudience: 'text' });

// Virtual để populate idea khi query
contentPlanSchema.virtual('ideaDetails', {
  ref: 'Idea',
  localField: 'idea',
  foreignField: '_id',
  justOne: true,
});

const ContentPlan = mongoose.model('ContentPlan', contentPlanSchema);

module.exports = ContentPlan;

