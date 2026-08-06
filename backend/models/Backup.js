const mongoose = require('mongoose');

const backupSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  type: {
    type: String,
    enum: ['full', 'database', 'files', 'settings'],
    required: true
  },
  size: {
    type: String,
    default: '0 MB'
  },
  sizeBytes: {
    type: Number,
    default: 0
  },
  status: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'in-progress'],
    default: 'pending'
  },
  items: {
    type: String,
    default: 'All Data'
  },
  filePath: {
    type: String,
    default: ''
  },
  fileName: {
    type: String,
    default: ''
  },
  fileType: {
    type: String,
    default: 'zip'
  },
  createdBy: {
    type: String,
    default: 'Admin'
  },
  createdByUser: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  restoredAt: {
    type: Date,
    default: null
  },
  restoredBy: {
    type: String,
    default: ''
  },
  errorMessage: {
    type: String,
    default: ''
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Indexes
backupSchema.index({ timestamp: -1 });
backupSchema.index({ type: 1 });
backupSchema.index({ status: 1 });

// Static method to get stats
backupSchema.statics.getStats = async function() {
  const total = await this.countDocuments();
  const completed = await this.countDocuments({ status: 'completed' });
  const failed = await this.countDocuments({ status: 'failed' });
  const pending = await this.countDocuments({ status: 'pending' });
  
  // Calculate total size
  const sizeResult = await this.aggregate([
    { $match: { status: 'completed' } },
    { $group: { _id: null, totalSize: { $sum: '$sizeBytes' } } }
  ]);
  const totalSizeBytes = sizeResult.length > 0 ? sizeResult[0].totalSize : 0;
  
  // Format total size
  let totalSize = '0 MB';
  if (totalSizeBytes > 0) {
    if (totalSizeBytes > 1024 * 1024 * 1024) {
      totalSize = (totalSizeBytes / (1024 * 1024 * 1024)).toFixed(1) + ' GB';
    } else if (totalSizeBytes > 1024 * 1024) {
      totalSize = (totalSizeBytes / (1024 * 1024)).toFixed(1) + ' MB';
    } else {
      totalSize = (totalSizeBytes / 1024).toFixed(1) + ' KB';
    }
  }
  
  return { total, completed, failed, pending, totalSize };
};

// Method to format size
backupSchema.methods.formatSize = function() {
  const bytes = this.sizeBytes;
  if (bytes === 0) return '0 MB';
  if (bytes > 1024 * 1024 * 1024) {
    return (bytes / (1024 * 1024 * 1024)).toFixed(1) + ' GB';
  } else if (bytes > 1024 * 1024) {
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  } else {
    return (bytes / 1024).toFixed(1) + ' KB';
  }
};

module.exports = mongoose.model('Backup', backupSchema);