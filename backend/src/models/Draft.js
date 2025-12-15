const mongoose = require('mongoose');

const draftSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    name: {
      type: String,
      required: [true, 'Pack name is required'],
      maxlength: [200, 'Pack name cannot exceed 200 characters'],
      trim: true,
    },
    status: {
      type: String,
      enum: ['draft', 'generating', 'completed', 'error'],
      default: 'draft',
    },
    progress: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    errorMessage: {
      type: String,
      maxlength: [500, 'Error message cannot exceed 500 characters'],
    },
    ideas: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Idea',
    }],
    contentBrief: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ContentBrief',
    },
    generatedContent: {
      type: String,
    },
    settings: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  { timestamps: true }
);

// Index for faster queries
draftSchema.index({ user: 1, status: 1 });
draftSchema.index({ name: 'text' });

module.exports = mongoose.model('Draft', draftSchema);








