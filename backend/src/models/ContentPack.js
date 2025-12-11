const mongoose = require('mongoose');

/**
 * ContentPack Schema
 * Stores generated content packs associated with content briefs
 */
const contentPackSchema = new mongoose.Schema(
  {
    pack_id: {
      type: String,
      required: true,
      unique: true,
      default: () => require('crypto').randomUUID(),
    },
    brief_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ContentBrief',
      required: true,
      index: true,
    },
    draft_content: {
      type: String,
      default: '',
    },
    word_count: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ['draft', 'review', 'approved', 'published'],
      default: 'draft',
      index: true,
    },
    audience: {
      type: String,
      trim: true,
    },
    // Metadata
    provider: {
      type: String,
      enum: ['openai', 'gemini', 'anthropic', 'deepseek'],
    },
    model: {
      type: String,
    },
  },
  {
    timestamps: true, // Tự động thêm createdAt và updatedAt
  }
);

// Indexes for performance
contentPackSchema.index({ brief_id: 1, status: 1 });
contentPackSchema.index({ pack_id: 1 });

// Pre-save hook để tự động tính word_count
contentPackSchema.pre('save', function (next) {
  if (this.isModified('draft_content')) {
    // Đếm từ trong nội dung (loại bỏ khoảng trắng thừa)
    const text = this.draft_content || '';
    this.word_count = text.trim().split(/\s+/).filter(word => word.length > 0).length;
  }
  next();
});

// Export model or mock depending on connection
let ContentPackModel;

try {
  ContentPackModel = mongoose.model('ContentPack', contentPackSchema);
} catch (e) {
  // Model already defined
  ContentPackModel = mongoose.model('ContentPack');
}

// Wrap model to use mock DB when needed
const ContentPack = new Proxy(ContentPackModel, {
  get(target, prop) {
    // If global mockDB exists and has ContentPack, use it for query methods
    if (global.mockDB && global.mockDB.ContentPack && ['find', 'findById', 'findOne', 'create', 'findByIdAndUpdate', 'countDocuments'].includes(prop)) {
      return global.mockDB.ContentPack[prop];
    }
    return target[prop];
  },
  construct(target, args) {
    const instance = new target(...args);
    
    // Override save method to use mock DB if available
    if (global.mockDB && global.mockDB.ContentPack) {
      instance.save = async function() {
        const data = this.toObject ? this.toObject() : this;
        return await global.mockDB.ContentPack.create(data);
      };
    }
    
    return instance;
  }
});

module.exports = ContentPack;

