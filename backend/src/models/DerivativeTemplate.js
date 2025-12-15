const mongoose = require('mongoose');

/**
 * DerivativeTemplate Schema
 * Stores user-defined templates for generating derivatives
 */
const derivativeTemplateSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
      index: true,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 500,
    },
    prompt: {
      type: String,
      required: true,
      trim: true,
    },
    output_format: {
      type: String,
      required: true,
      enum: ['twitter', 'linkedin', 'newsletter', 'blog', 'seo', 'custom'],
      default: 'custom',
    },
    platform: {
      type: String,
      enum: ['twitter', 'linkedin', 'facebook', 'instagram', 'tiktok', 'newsletter', 'blog', 'seo', 'custom'],
      default: 'custom',
    },
    // Template variables/placeholders that can be replaced
    variables: {
      type: [String],
      default: [],
    },
    // User who created the template
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    // Whether this is a default/system template
    is_default: {
      type: Boolean,
      default: false,
      index: true,
    },
    // Whether template is active
    is_active: {
      type: Boolean,
      default: true,
      index: true,
    },
    // Usage statistics
    usage_count: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true, // createdAt, updatedAt
  }
);

// Indexes for performance
derivativeTemplateSchema.index({ user: 1, is_active: 1 });
derivativeTemplateSchema.index({ platform: 1, is_default: 1 });
derivativeTemplateSchema.index({ name: 'text', description: 'text' });

// Method to increment usage count
derivativeTemplateSchema.methods.incrementUsage = async function() {
  this.usage_count += 1;
  return this.save();
};

// Export model or mock depending on connection
let DerivativeTemplateModel;

try {
  DerivativeTemplateModel = mongoose.model('DerivativeTemplate', derivativeTemplateSchema);
} catch (e) {
  // Model already defined
  DerivativeTemplateModel = mongoose.model('DerivativeTemplate');
}

// Wrap model to use mock DB when needed
const DerivativeTemplate = new Proxy(DerivativeTemplateModel, {
  get(target, prop) {
    // If global mockDB exists and has DerivativeTemplate, use it for query methods
    if (global.mockDB && global.mockDB.DerivativeTemplate && ['find', 'findById', 'findOne', 'create', 'findByIdAndUpdate', 'findByIdAndDelete', 'countDocuments'].includes(prop)) {
      return global.mockDB.DerivativeTemplate[prop];
    }
    return target[prop];
  },
  construct(target, args) {
    const instance = new target(...args);
    
    // Override save method to use mock DB if available
    if (global.mockDB && global.mockDB.DerivativeTemplate) {
      instance.save = async function() {
        const data = this.toObject ? this.toObject() : this;
        return await global.mockDB.DerivativeTemplate.create(data);
      };
    }
    
    return instance;
  }
});

module.exports = DerivativeTemplate;


