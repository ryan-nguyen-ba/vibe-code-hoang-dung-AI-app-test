const mongoose = require('mongoose');

/**
 * Content Schema
 * Stores published long-form content derived from Content Packs
 */
const contentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    pack_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ContentPack',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [300, 'Title cannot exceed 300 characters'],
    },
    body: {
      type: String,
      required: [true, 'Body content is required'],
    },
    excerpt: {
      type: String,
      trim: true,
      maxlength: [500, 'Excerpt cannot exceed 500 characters'],
    },
    word_count: {
      type: Number,
      default: 0,
    },
    reading_time_minutes: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ['draft', 'review', 'published'],
      default: 'draft',
      index: true,
    },
    industry: {
      type: String,
      trim: true,
      maxlength: [200, 'Industry cannot exceed 200 characters'],
    },
    persona: {
      type: String,
      trim: true,
      maxlength: [200, 'Persona cannot exceed 200 characters'],
    },
    published_at: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true, // Adds createdAt and updatedAt
  }
);

// Indexes for performance
contentSchema.index({ user: 1, status: 1 });
contentSchema.index({ pack_id: 1 });
contentSchema.index({ title: 'text', body: 'text' });
contentSchema.index({ industry: 1 });
contentSchema.index({ persona: 1 });

// Pre-save hook to auto-calculate word_count and reading_time
contentSchema.pre('save', function (next) {
  if (this.isModified('body')) {
    // Calculate word count
    const text = this.body || '';
    const words = text.trim().split(/\s+/).filter(w => w.length > 0);
    this.word_count = words.length;
    
    // Calculate reading time (assuming 200 words per minute)
    this.reading_time_minutes = Math.ceil(words.length / 200);
  }
  next();
});

// Export model or mock depending on connection
let ContentModel;

try {
  ContentModel = mongoose.model('Content', contentSchema);
} catch (e) {
  // Model already defined
  ContentModel = mongoose.model('Content');
}

// Wrap model to use mock DB when needed
const Content = new Proxy(ContentModel, {
  get(target, prop) {
    // If global mockDB exists and has Content, use it for query methods
    if (global.mockDB && global.mockDB.Content && ['find', 'findById', 'findOne', 'create', 'findByIdAndUpdate', 'findByIdAndDelete', 'countDocuments'].includes(prop)) {
      return global.mockDB.Content[prop];
    }
    return target[prop];
  },
  construct(target, args) {
    const instance = new target(...args);
    
    // Override save method to use mock DB if available
    if (global.mockDB && global.mockDB.Content) {
      instance.save = async function() {
        const data = this.toObject ? this.toObject() : this;
        // Auto-calculate word_count and reading_time before saving
        if (data.body) {
          const words = data.body.trim().split(/\s+/).filter(w => w.length > 0);
          data.word_count = words.length;
          data.reading_time_minutes = Math.ceil(words.length / 200);
        }
        return await global.mockDB.Content.create(data);
      };
    }
    
    return instance;
  }
});

module.exports = Content;
