const mongoose = require('mongoose');

const deliverySchema = new mongoose.Schema({
  orderId: {
    type: String,
    required: true,
    unique: true
  },
  customerName: {
    type: String,
    required: true
  },
  customerPhone: {
    type: String,
    required: true
  },
  address: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'assigned', 'pickedUp', 'outForDelivery', 'delivered', 'cancelled'],
    default: 'pending'
  },
  deliveryPerson: {
    type: String,
    default: null
  },
  deliveryPersonId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  orderTime: {
    type: Date,
    default: Date.now
  },
  estimatedDelivery: {
    type: Date,
    default: null
  },
  items: {
    type: [String],
    default: []
  },
  total: {
    type: Number,
    required: true
  },
  deliveryNotes: {
    type: String,
    default: ''
  },
  assignedAt: {
    type: Date,
    default: null
  },
  pickedUpAt: {
    type: Date,
    default: null
  },
  deliveredAt: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Delivery', deliverySchema);