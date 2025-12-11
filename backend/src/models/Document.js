const mongoose = require('mongoose');

/**
 * Document Schema
 * Quản lý tài liệu với metadata và vector embeddings cho similarity search
 */
const documentSchema = new mongoose.Schema(
  {
    // Basic information
    title: {
      type: String,
      required: [true, 'Tiêu đề là bắt buộc'],
      trim: true,
      maxlength: [500, 'Tiêu đề không được quá 500 ký tự'],
      index: true,
    },
    url: {
      type: String,
      trim: true,
      default: '',
    },
    content: {
      type: String,
      required: [true, 'Nội dung là bắt buộc'],
      trim: true,
    },
    
    // Metadata
    author: {
      type: String,
      trim: true,
      default: '',
      index: true,
    },
    published_date: {
      type: Date,
      index: true,
    },
    tags: {
      type: [String],
      default: [],
      index: true,
      validate: {
        validator: function (tags) {
          return tags.every((tag) => tag && tag.trim().length > 0);
        },
        message: 'Tags không được để trống',
      },
    },
    version: {
      type: Number,
      default: 1,
    },
    published: {
      type: Boolean,
      default: false,
    },
    
    // Vector embeddings for similarity search
    chunks: [
      {
        text: {
          type: String,
          required: true,
        },
        start_index: {
          type: Number,
          default: 0,
        },
        end_index: {
          type: Number,
        },
        embedding: {
          type: [Number], // Vector embedding array
        },
      },
    ],
    
    // File metadata
    file_name: {
      type: String,
      trim: true,
    },
    file_size: {
      type: Number, // in bytes
    },
    file_type: {
      type: String,
      trim: true,
    },
    
    // User reference
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: false,
    },
    
    // Status
    status: {
      type: String,
      enum: ['draft', 'processing', 'completed', 'error'],
      default: 'draft',
      index: true,
    },
    
    // Processing metadata
    processed_at: {
      type: Date,
    },
    processing_error: {
      type: String,
    },
  },
  {
    timestamps: true, // Tự động thêm createdAt và updatedAt
  }
);

// Indexes for performance
documentSchema.index({ title: 'text', content: 'text', author: 'text' });
documentSchema.index({ tags: 1 });
documentSchema.index({ author: 1 });
documentSchema.index({ published_date: 1 });
documentSchema.index({ status: 1 });
documentSchema.index({ user: 1 });

// Virtual for formatted published date
documentSchema.virtual('published_date_formatted').get(function () {
  if (!this.published_date) return null;
  return this.published_date.toISOString().split('T')[0];
});

// Virtual for chunk count
documentSchema.virtual('chunkCount').get(function () {
  return this.chunks ? this.chunks.length : 0;
});

// Method to get document summary
documentSchema.methods.getSummary = function (maxLength = 200) {
  if (!this.content) return '';
  if (this.content.length <= maxLength) return this.content;
  return this.content.substring(0, maxLength) + '...';
};

// Export model or mock depending on connection
let DocumentModel;

try {
  DocumentModel = mongoose.model('Document', documentSchema);
} catch (e) {
  // Model already defined
  DocumentModel = mongoose.model('Document');
}

// Wrap model to use mock DB when needed
const Document = new Proxy(DocumentModel, {
  get(target, prop) {
    // If global mockDB exists and has Document, use it for query methods
    if (
      global.mockDB &&
      global.mockDB.Document &&
      ['find', 'findById', 'findOne', 'create', 'findByIdAndUpdate', 'findByIdAndDelete', 'countDocuments'].includes(prop)
    ) {
      return global.mockDB.Document[prop];
    }
    return target[prop];
  },
  construct(target, args) {
    const instance = new target(...args);

    // Override save method to use mock DB if available
    if (global.mockDB && global.mockDB.Document) {
      instance.save = async function () {
        const data = this.toObject ? this.toObject() : this;
        return await global.mockDB.Document.create(data);
      };
    }

    return instance;
  },
});

module.exports = Document;



