const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['sales', 'products', 'customers', 'inventory', 'financial', 'custom'],
    required: true
  },
  title: {
    type: String,
    required: true
  },
  dateRange: {
    start: { type: Date, required: true },
    end: { type: Date, required: true }
  },
  filters: {
    type: Map,
    of: String,
    default: {}
  },
  data: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  generatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['generated', 'exported', 'scheduled'],
    default: 'generated'
  },
  filePath: {
    type: String,
    default: ''
  },
  fileSize: {
    type: Number,
    default: 0
  },
  notes: {
    type: String,
    default: ''
  },
  isScheduled: {
    type: Boolean,
    default: false
  },
  scheduleFrequency: {
    type: String,
    enum: ['daily', 'weekly', 'monthly', null],
    default: null
  },
  recipients: {
    type: [String],
    default: []
  }
}, {
  timestamps: true
});

// Index for faster queries
reportSchema.index({ type: 1, createdAt: -1 });
reportSchema.index({ generatedBy: 1 });
reportSchema.index({ status: 1 });

module.exports = mongoose.model('Report', reportSchema);