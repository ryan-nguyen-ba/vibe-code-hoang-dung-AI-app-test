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

// Export model or mock depending on connection
let ContentPlanModel;

try {
  ContentPlanModel = mongoose.model('ContentPlan', contentPlanSchema);
} catch (e) {
  // Model already defined
  ContentPlanModel = mongoose.model('ContentPlan');
}

// Wrap model to use mock DB when needed
const ContentPlan = new Proxy(ContentPlanModel, {
  get(target, prop) {
    // If global mockDB exists and has ContentPlan, use it for query methods
    if (global.mockDB && global.mockDB.ContentPlan && ['find', 'findById', 'findOne', 'create', 'findByIdAndUpdate', 'countDocuments'].includes(prop)) {
      return global.mockDB.ContentPlan[prop];
    }
    return target[prop];
  },
  construct(target, args) {
    const instance = new target(...args);
    
    // Override save method to use mock DB if available
    if (global.mockDB && global.mockDB.ContentPlan) {
      instance.save = async function() {
        const data = this.toObject ? this.toObject() : this;
        return await global.mockDB.ContentPlan.create(data);
      };
    }
    
    return instance;
  }
});

module.exports = ContentPlan;

