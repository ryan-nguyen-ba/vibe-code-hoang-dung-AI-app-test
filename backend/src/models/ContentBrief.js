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
      maxlength: [2000, 'Objective cannot exceed 2000 characters'],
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
      enum: ['draft', 'completed', 'archived'],
      default: 'draft',
    },
    relatedIdeas: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Idea',
    }],
  },
  { timestamps: true }
);

// Index for faster queries
contentBriefSchema.index({ user: 1, status: 1 });
contentBriefSchema.index({ title: 'text', objective: 'text' });

module.exports = mongoose.model('ContentBrief', contentBriefSchema);





