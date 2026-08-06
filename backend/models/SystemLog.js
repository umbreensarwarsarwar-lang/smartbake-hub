const mongoose = require('mongoose');

const systemLogSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['info', 'success', 'error', 'warning', 'debug'],
    required: true,
    default: 'info'
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  message: {
    type: String,
    required: true,
    trim: true
  },
  user: {
    type: String,
    default: 'System'
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  ip: {
    type: String,
    default: ''
  },
  userAgent: {
    type: String,
    default: ''
  },
  module: {
    type: String,
    default: 'system'
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  isRead: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Indexes for faster queries
systemLogSchema.index({ timestamp: -1 });
systemLogSchema.index({ type: 1 });
systemLogSchema.index({ module: 1 });
systemLogSchema.index({ isRead: 1 });

// Static method to create a log entry
systemLogSchema.statics.log = async function(data) {
  const log = new this(data);
  await log.save();
  return log;
};

// Static method to get stats
systemLogSchema.statics.getStats = async function() {
  const total = await this.countDocuments();
  const info = await this.countDocuments({ type: 'info' });
  const success = await this.countDocuments({ type: 'success' });
  const error = await this.countDocuments({ type: 'error' });
  const warning = await this.countDocuments({ type: 'warning' });
  const debug = await this.countDocuments({ type: 'debug' });
  
  return { total, info, success, error, warning, debug };
};

// Static method to clear old logs
systemLogSchema.statics.clearOldLogs = async function(days = 30) {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - days);
  return await this.deleteMany({ timestamp: { $lt: cutoffDate } });
};

module.exports = mongoose.model('SystemLog', systemLogSchema);