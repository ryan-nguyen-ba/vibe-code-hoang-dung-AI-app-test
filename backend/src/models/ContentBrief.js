const mongoose = require('mongoose');

const contentBriefSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Article title is required'],
      maxlength: [200, 'Title cannot exceed 200 characters'],
      trim: true,
    },
    objective: {
      type: String,
      required: [true, 'Main objective is required'],
      maxlength: [10000, 'Objective cannot exceed 10000 characters'],
    },
    targetAudience: [{
      type: String,
      trim: true,
    }],
    toneOfVoice: {
      type: String,
      enum: ['professional', 'casual', 'witty', 'informative'],
      default: 'professional',
    },
    contentStructure: [{
      type: String,
      trim: true,
    }],
    keywords: [{
      type: String,
      trim: true,
    }],
    seoMetaTitle: {
      type: String,
      maxlength: [60, 'SEO meta title cannot exceed 60 characters'],
    },
    seoMetaDescription: {
      type: String,
      maxlength: [160, 'SEO meta description cannot exceed 160 characters'],
    },
    template: {
      type: String,
      enum: ['seo-blog', 'press-release', 'social-media', 'email-newsletter', 'custom'],
      default: 'custom',
    },
    status: {
      type: String,
      enum: ['draft', 'review', 'approved'],
      default: 'draft',
    },
    cta: {
      type: String,
      trim: true,
      maxlength: [500, 'CTA cannot exceed 500 characters'],
    },
    idea_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Idea',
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
    references: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Document',
    }],
    relatedIdeas: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Idea',
    }],
    contentPlan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ContentPlan',
      default: null,
    },
  },
  { timestamps: true }
);

// Index for faster queries
contentBriefSchema.index({ user: 1, status: 1 });
contentBriefSchema.index({ title: 'text', objective: 'text' });

// Export model or mock depending on connection
let ContentBriefModel;

try {
  ContentBriefModel = mongoose.model('ContentBrief', contentBriefSchema);
} catch (e) {
  // Model already defined
  ContentBriefModel = mongoose.model('ContentBrief');
}

// Wrap model to use mock DB when needed
const ContentBrief = new Proxy(ContentBriefModel, {
  get(target, prop) {
    // If global mockDB exists and has ContentBrief, use it for query methods
    if (global.mockDB && global.mockDB.ContentBrief && ['find', 'findById', 'findOne', 'create', 'findByIdAndUpdate', 'countDocuments'].includes(prop)) {
      return global.mockDB.ContentBrief[prop];
    }
    return target[prop];
  },
  construct(target, args) {
    const instance = new target(...args);
    
    // Override save method to use mock DB if available
    if (global.mockDB && global.mockDB.ContentBrief) {
      instance.save = async function() {
        const data = this.toObject ? this.toObject() : this;
        return await global.mockDB.ContentBrief.create(data);
      };
    }
    
    return instance;
  }
});

module.exports = ContentBrief;





