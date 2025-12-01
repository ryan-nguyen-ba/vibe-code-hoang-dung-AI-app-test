const mongoose = require('mongoose');

const webSourceSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    name: {
      type: String,
      required: [true, 'Source name is required'],
      maxlength: [200, 'Source name cannot exceed 200 characters'],
      trim: true,
    },
    url: {
      type: String,
      required: [true, 'URL is required'],
      trim: true,
      validate: {
        validator: function(v) {
          return /^https?:\/\/.+/.test(v) || /^[a-zA-Z0-9][a-zA-Z0-9-]{1,61}[a-zA-Z0-9]\.[a-zA-Z]{2,}(\/.*)?$/.test(v);
        },
        message: 'Please provide a valid URL',
      },
    },
    status: {
      type: String,
      enum: ['active', 'paused', 'error'],
      default: 'active',
    },
    lastChecked: {
      type: Date,
      default: Date.now,
    },
    checkInterval: {
      type: Number,
      default: 3600000, // 1 hour in milliseconds
    },
    webhookUrl: {
      type: String,
      trim: true,
    },
    notes: {
      type: String,
      maxlength: [1000, 'Notes cannot exceed 1000 characters'],
    },
  },
  { timestamps: true }
);

// Index for faster queries
webSourceSchema.index({ user: 1, status: 1 });
webSourceSchema.index({ url: 1 });

module.exports = mongoose.model('WebSource', webSourceSchema);





