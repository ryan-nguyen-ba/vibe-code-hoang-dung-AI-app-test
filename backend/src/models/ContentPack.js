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

module.exports = mongoose.model('ContentPack', contentPackSchema);

