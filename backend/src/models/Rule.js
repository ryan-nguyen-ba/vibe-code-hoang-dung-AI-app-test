const mongoose = require('mongoose');

const conditionSchema = new mongoose.Schema({
  field: {
    type: String,
    required: true,
    enum: ['score', 'keyword', 'sentiment', 'source'],
  },
  operator: {
    type: String,
    required: true,
    enum: ['equals', 'contains', 'greaterThan', 'lessThan', 'notEquals'],
  },
  value: {
    type: mongoose.Schema.Types.Mixed,
    required: true,
  },
}, { _id: false });

const ruleSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    name: {
      type: String,
      required: [true, 'Rule name is required'],
      maxlength: [200, 'Rule name cannot exceed 200 characters'],
      trim: true,
    },
    description: {
      type: String,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    monitor: {
      type: String,
      required: [true, 'Monitor is required'],
      trim: true,
    },
    keywords: [{
      type: String,
      trim: true,
    }],
    conditions: {
      type: [conditionSchema],
      required: true,
      validate: {
        validator: function(v) {
          return v.length > 0;
        },
        message: 'At least one condition is required',
      },
    },
    action: {
      type: String,
      required: true,
      enum: ['createDraft', 'notifySlack', 'createIdea', 'sendEmail'],
    },
    actionConfig: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active',
    },
  },
  { timestamps: true }
);

// Index for faster queries
ruleSchema.index({ user: 1, status: 1 });
ruleSchema.index({ monitor: 1 });

module.exports = mongoose.model('Rule', ruleSchema);








