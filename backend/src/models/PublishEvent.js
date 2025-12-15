const mongoose = require('mongoose');

/**
 * PublishEvent Schema
 * Log các sự kiện publish derivatives
 */
const publishEventSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    event_type: {
      type: String,
      enum: ['derivative.published', 'derivative.scheduled', 'derivative.failed'],
      required: true,
      default: 'derivative.published',
    },
    platform: {
      type: String,
      required: true,
      enum: ['twitter', 'linkedin', 'facebook', 'instagram', 'tiktok'],
    },
    content: {
      type: String,
      required: true,
    },
    brief_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ContentBrief',
      required: false,
    },
    pack_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ContentPack',
      required: false,
    },
    status: {
      type: String,
      enum: ['success', 'failed', 'pending'],
      default: 'success',
    },
    error_message: {
      type: String,
    },
    metadata: {
      type: Map,
      of: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

// Index for faster queries
publishEventSchema.index({ user: 1, createdAt: -1 });
publishEventSchema.index({ event_type: 1, platform: 1 });
publishEventSchema.index({ status: 1 });

// Export model or mock depending on connection
let PublishEventModel;

try {
  PublishEventModel = mongoose.model('PublishEvent', publishEventSchema);
} catch (e) {
  // Model already defined
  PublishEventModel = mongoose.model('PublishEvent');
}

// Wrap model to use mock DB when needed
const PublishEvent = new Proxy(PublishEventModel, {
  get(target, prop) {
    if (
      global.mockDB &&
      global.mockDB.PublishEvent &&
      ['find', 'findById', 'findOne', 'create', 'findByIdAndUpdate', 'findByIdAndDelete', 'countDocuments'].includes(prop)
    ) {
      return global.mockDB.PublishEvent[prop];
    }
    return target[prop];
  },
  construct(target, args) {
    const instance = new target(...args);

    if (global.mockDB && global.mockDB.PublishEvent) {
      instance.save = async function () {
        const data = this.toObject ? this.toObject() : this;
        return await global.mockDB.PublishEvent.create(data);
      };
    }

    return instance;
  },
});

module.exports = PublishEvent;


