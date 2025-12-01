const mongoose = require('mongoose');

/**
 * ScheduledPost Schema
 * Quản lý lịch đăng bài cho tweets đã generate
 */
const ScheduledPostSchema = new mongoose.Schema({
  // Reference to original idea (optional trong chế độ mock)
  ideaId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Idea',
    required: false,
  },

  // Tweet content to publish
  tweetContent: {
    type: String,
    required: [true, 'Tweet content is required'],
    maxlength: [280, 'Tweet cannot exceed 280 characters'],
  },

  // Scheduled publish time
  scheduledFor: {
    type: Date,
    required: [true, 'Scheduled time is required'],
  },

  // Workflow status
  status: {
    type: String,
    enum: ['draft', 'pending_review', 'approved', 'published', 'rejected', 'failed'],
    default: 'draft',
  },

  // Approval workflow
  approver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },

  approvedAt: {
    type: Date,
  },

  reviewNotes: {
    type: String,
    maxlength: 500,
  },

  // Publishing
  publishedAt: {
    type: Date,
  },

  publishError: {
    type: String,
  },

  // Analytics (mock data)
  analytics: {
    views: {
      type: Number,
      default: 0,
    },
    likes: {
      type: Number,
      default: 0,
    },
    shares: {
      type: Number,
      default: 0,
    },
    comments: {
      type: Number,
      default: 0,
    },
    engagementRate: {
      type: Number,
      default: 0,
    },
    lastUpdated: {
      type: Date,
    },
  },

  // Metadata
  tone: {
    type: String,
    enum: ['formal', 'casual', 'funny', 'professional'],
  },

  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium',
  },
}, {
  timestamps: true,
});

// Indexes for performance
ScheduledPostSchema.index({ scheduledFor: 1, status: 1 });
ScheduledPostSchema.index({ status: 1 });
ScheduledPostSchema.index({ ideaId: 1 });

// Virtual for engagement rate calculation
ScheduledPostSchema.virtual('calculatedEngagementRate').get(function() {
  if (!this.analytics.views || this.analytics.views === 0) return 0;
  const total = this.analytics.likes + this.analytics.shares + this.analytics.comments;
  return ((total / this.analytics.views) * 100).toFixed(2);
});

// Methods
ScheduledPostSchema.methods.approve = function(approverId, notes) {
  this.status = 'approved';
  this.approver = approverId;
  this.approvedAt = new Date();
  if (notes) this.reviewNotes = notes;
  return this.save();
};

ScheduledPostSchema.methods.reject = function(approverId, notes) {
  this.status = 'rejected';
  this.approver = approverId;
  this.approvedAt = new Date();
  this.reviewNotes = notes || 'Rejected';
  return this.save();
};

ScheduledPostSchema.methods.publish = function() {
  this.status = 'published';
  this.publishedAt = new Date();
  return this.save();
};

// Export model or mock depending on connection
let ScheduledPostModel;

try {
  ScheduledPostModel = mongoose.model('ScheduledPost', ScheduledPostSchema);
} catch (e) {
  // Model already defined
  ScheduledPostModel = mongoose.model('ScheduledPost');
}

// Wrap model to use mock DB when needed
const ScheduledPost = new Proxy(ScheduledPostModel, {
  get(target, prop) {
    // If global mockDB exists and has ScheduledPost, use it for query methods
    if (global.mockDB && global.mockDB.ScheduledPost && ['find', 'findById', 'findOne', 'create', 'findByIdAndUpdate', 'findByIdAndDelete', 'aggregate'].includes(prop)) {
      return global.mockDB.ScheduledPost[prop];
    }
    return target[prop];
  },
  construct(target, args) {
    const instance = new target(...args);
    
    // Override save method to use mock DB if available
    if (global.mockDB && global.mockDB.ScheduledPost) {
      instance.save = async function() {
        const data = this.toObject ? this.toObject() : this;
        return await global.mockDB.ScheduledPost.create(data);
      };
    }
    
    return instance;
  }
});

module.exports = ScheduledPost;

