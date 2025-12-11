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
        values: ['new', 'shortlisted', 'approved', 'archived'],
        message: 'Trạng thái phải là new, shortlisted, approved hoặc archived',
      },
      default: 'new',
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
    persona: {
      type: String,
      trim: true,
      maxlength: [200, 'Persona không được quá 200 ký tự'],
    },
    industry: {
      type: String,
      trim: true,
      maxlength: [200, 'Industry không được quá 200 ký tự'],
    },
    linked_brief_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ContentBrief',
      default: null,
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
ideaSchema.index({ persona: 1 });
ideaSchema.index({ industry: 1 });

// Export model or mock depending on connection
let IdeaModel;

try {
  IdeaModel = mongoose.model('Idea', ideaSchema);
} catch (e) {
  // Model already defined
  IdeaModel = mongoose.model('Idea');
}

// Wrap model to use mock DB when needed
const Idea = new Proxy(IdeaModel, {
  get(target, prop) {
    // If global mockDB exists and has Idea, use it for query methods
    if (global.mockDB && global.mockDB.Idea && ['find', 'findById', 'findOne', 'create', 'findByIdAndUpdate', 'findByIdAndDelete', 'countDocuments'].includes(prop)) {
      return global.mockDB.Idea[prop];
    }
    return target[prop];
  },
  construct(target, args) {
    const instance = new target(...args);
    
    // Override save method to use mock DB if available
    if (global.mockDB && global.mockDB.Idea) {
      instance.save = async function() {
        const data = this.toObject ? this.toObject() : this;
        return await global.mockDB.Idea.create(data);
      };
    }
    
    return instance;
  }
});

module.exports = Idea;

