const mongoose = require('mongoose');

/**
 * DerivativeVersion Schema
 * Lưu các phiên bản của derivatives để có thể rollback
 */
const derivativeVersionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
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
    version_number: {
      type: Number,
      required: true,
      default: 1,
    },
    derivatives: {
      type: Map,
      of: String, // platformId -> content
      default: {},
    },
    note: {
      type: String,
      maxlength: [500, 'Note cannot exceed 500 characters'],
    },
    created_by: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index for faster queries
derivativeVersionSchema.index({ user: 1, brief_id: 1, pack_id: 1 });
derivativeVersionSchema.index({ createdAt: -1 });

// Export model or mock depending on connection
let DerivativeVersionModel;

try {
  DerivativeVersionModel = mongoose.model('DerivativeVersion', derivativeVersionSchema);
} catch (e) {
  // Model already defined
  DerivativeVersionModel = mongoose.model('DerivativeVersion');
}

// Wrap model to use mock DB when needed
const DerivativeVersion = new Proxy(DerivativeVersionModel, {
  get(target, prop) {
    if (
      global.mockDB &&
      global.mockDB.DerivativeVersion &&
      ['find', 'findById', 'findOne', 'create', 'findByIdAndUpdate', 'findByIdAndDelete', 'countDocuments'].includes(prop)
    ) {
      return global.mockDB.DerivativeVersion[prop];
    }
    return target[prop];
  },
  construct(target, args) {
    const instance = new target(...args);

    if (global.mockDB && global.mockDB.DerivativeVersion) {
      instance.save = async function () {
        const data = this.toObject ? this.toObject() : this;
        return await global.mockDB.DerivativeVersion.create(data);
      };
    }

    return instance;
  },
});

module.exports = DerivativeVersion;


