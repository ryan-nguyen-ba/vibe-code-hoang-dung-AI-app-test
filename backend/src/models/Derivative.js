const mongoose = require('mongoose');

/**
 * Derivative Schema
 * Stores channel-specific content derived from Content Packs
 * Platforms: twitter, linkedin, email, blog, seo
 */
const derivativeSchema = new mongoose.Schema(
  {
    pack_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ContentPack',
      required: true,
      index: true,
    },
    platform: {
      type: String,
      enum: ['twitter', 'linkedin', 'email', 'blog', 'seo'],
      required: true,
    },
    content: {
      type: mongoose.Schema.Types.Mixed, // string or string[] (for twitter thread)
      required: true,
    },
    version: {
      type: Number,
      default: 1,
    },
    // Optional metadata
    char_count: {
      type: Number,
      default: 0,
    },
    word_count: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true, // Adds createdAt and updatedAt
  }
);

// Indexes for performance
derivativeSchema.index({ pack_id: 1, platform: 1 });
derivativeSchema.index({ platform: 1 });
derivativeSchema.index({ createdAt: -1 });

// Pre-save hook to calculate char/word count
derivativeSchema.pre('save', function (next) {
  if (this.isModified('content')) {
    let text = '';
    if (Array.isArray(this.content)) {
      text = this.content.join(' ');
    } else if (typeof this.content === 'string') {
      text = this.content;
    }
    this.char_count = text.length;
    this.word_count = text.trim().split(/\s+/).filter(w => w.length > 0).length;
  }
  next();
});

// Export model or mock depending on connection
let DerivativeModel;

try {
  DerivativeModel = mongoose.model('Derivative', derivativeSchema);
} catch (e) {
  // Model already defined
  DerivativeModel = mongoose.model('Derivative');
}

// Wrap model to use mock DB when needed
const Derivative = new Proxy(DerivativeModel, {
  get(target, prop) {
    if (
      global.mockDB &&
      global.mockDB.Derivative &&
      ['find', 'findById', 'findOne', 'create', 'findByIdAndUpdate', 'findByIdAndDelete', 'countDocuments'].includes(prop)
    ) {
      return global.mockDB.Derivative[prop];
    }
    return target[prop];
  },
  construct(target, args) {
    const instance = new target(...args);

    if (global.mockDB && global.mockDB.Derivative) {
      instance.save = async function () {
        const data = this.toObject ? this.toObject() : this;
        return await global.mockDB.Derivative.create(data);
      };
    }

    return instance;
  },
});

module.exports = Derivative;


