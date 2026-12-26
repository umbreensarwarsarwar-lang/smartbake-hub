// backend/models/Order.js

const mongoose = require('mongoose');

// ============================================
// ORDER ITEM SCHEMA
// ============================================
const orderItemSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 1
  },
  price: {
    type: Number,
    required: true
  },
  image: {
    type: String,
    default: ''
  },
  isCustom: {
    type: Boolean,
    default: false
  },
  customDetails: {
    type: String,
    default: ''
  }
});

// ============================================
// ORDER SCHEMA
// ============================================
const orderSchema = new mongoose.Schema({
  // Order Identification
  orderId: {
    type: String,
    unique: true
  },
  
  // Customer Information
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  customerName: {
    type: String,
    required: true
  },
  customerEmail: {
    type: String,
    required: true
  },
  customerPhone: {
    type: String,
    default: ''
  },
  
  // ✅ Alias for customer (for frontend compatibility)
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  
  // Order Items
  items: [orderItemSchema],
  
  // Pricing
  subtotal: {
    type: Number,
    required: true
  },
  tax: {
    type: Number,
    default: 0
  },
  deliveryFee: {
    type: Number,
    default: 0
  },
  discount: {
    type: Number,
    default: 0
  },
  couponCode: {
    type: String,
    default: ''
  },
  total: {
    type: Number,
    required: true
  },
  
  // Order Status
  status: {
    type: String,
    enum: ['Pending', 'Processing', 'Preparing', 'Out for Delivery', 'Delivered', 'Cancelled'],
    default: 'Pending',
    index: true
  },
  
  // Delivery Information
  deliveryAddress: {
    street: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, default: '' },
    zipCode: { type: String, default: '' },
    country: { type: String, default: 'Pakistan' }
  },
  deliveryInstructions: {
    type: String,
    default: ''
  },
  estimatedDelivery: {
    type: Date,
    default: null
  },
  
  // ============================================
  // ✅ PAYMENT INFORMATION (UPDATED WITH STRIPE)
  // ============================================
  paymentMethod: {
    type: String,
    enum: ['easypaisa', 'jazzcash', 'bankTransfer', 'creditCard', 'cashOnDelivery', 'stripe'],
    default: 'cashOnDelivery'
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed', 'refunded'],
    default: 'pending'
  },
  
  // ✅ STRIPE FIELDS (ADD THESE)
  stripePaymentId: {
    type: String,
    default: ''
  },
  stripeSessionId: {
    type: String,
    default: ''
  },
  
  // Custom Orders
  isCustomOrder: {
    type: Boolean,
    default: false
  },
  customDetails: {
    type: String,
    default: ''
  },
  
  // Cancellation Info
  cancelledAt: {
    type: Date,
    default: null
  },
  cancellationReason: {
    type: String,
    default: ''
  },
  
  // Reorder Info
  isReorder: {
    type: Boolean,
    default: false
  },
  originalOrderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    default: null
  },
  
  // Additional Info
  notes: {
    type: String,
    default: ''
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  
  // Delivery Date & Time (Optional)
  deliveryDate: {
    type: String,
    default: ''
  },
  deliveryTime: {
    type: String,
    default: 'ASAP'
  }

}, {
  timestamps: true
});

// ============================================
// INDEXES
// ============================================
orderSchema.index({ orderId: 1 });
orderSchema.index({ customer: 1, createdAt: -1 });
orderSchema.index({ status: 1, createdAt: -1 });

// ============================================
// MIDDLEWARE: Generate Order ID before saving
// ============================================
orderSchema.pre('save', async function(next) {
  if (!this.orderId) {
    const count = await this.constructor.countDocuments();
    const prefix = 'SBH';
    const date = new Date();
    const year = date.getFullYear().toString().slice(-2);
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const num = String(count + 1).padStart(4, '0');
    this.orderId = `${prefix}${year}${month}${day}${num}`;
  }
  next();
});

// ============================================
// VIRTUAL: Get order summary
// ============================================
orderSchema.virtual('customerSummary').get(function() {
  return {
    id: this.customer,
    name: this.customerName,
    email: this.customerEmail
  };
});

// ============================================
// VIRTUAL: Get order summary with orderId
// ============================================
orderSchema.virtual('summary').get(function() {
  return {
    id: this.orderId,
    customer: this.customerName,
    total: this.total,
    status: this.status,
    date: this.createdAt
  };
});

// ============================================
// VIRTUAL: Get order progress
// ============================================
orderSchema.virtual('progress').get(function() {
  const statusOrder = ['Pending', 'Processing', 'Preparing', 'Out for Delivery', 'Delivered'];
  const index = statusOrder.indexOf(this.status);
  return index === -1 ? 0 : Math.round((index / (statusOrder.length - 1)) * 100);
});

// ============================================
// STATIC METHOD: Get orders by customer
// ============================================
orderSchema.statics.getByCustomer = async function(customerId) {
  return this.find({ customer: customerId })
    .sort({ createdAt: -1 });
};

// ============================================
// STATIC METHOD: Get pending orders
// ============================================
orderSchema.statics.getPending = async function() {
  return this.find({ 
    status: { $in: ['Pending', 'Processing', 'Preparing'] } 
  }).sort({ createdAt: 1 });
};

// ============================================
// STATIC METHOD: Get customer stats
// ============================================
orderSchema.statics.getCustomerStats = async function(customerId) {
  const total = await this.countDocuments({ customer: customerId });
  const delivered = await this.countDocuments({ 
    customer: customerId, 
    status: 'Delivered' 
  });
  const processing = await this.countDocuments({ 
    customer: customerId, 
    status: { $in: ['Pending', 'Processing', 'Preparing', 'Out for Delivery'] } 
  });
  const cancelled = await this.countDocuments({ 
    customer: customerId, 
    status: 'Cancelled' 
  });
  
  const result = await this.aggregate([
    { $match: { customer: customerId, status: 'Delivered' } },
    { $group: { _id: null, totalSpent: { $sum: '$total' } } }
  ]);
  const totalSpent = result.length > 0 ? result[0].totalSpent : 0;
  
  return { total, delivered, processing, cancelled, totalSpent };
};

// ============================================
// STATIC METHOD: Get revenue stats
// ============================================
orderSchema.statics.getRevenueStats = async function() {
  const result = await this.aggregate([
    { $match: { status: 'Delivered' } },
    { $group: { _id: null, totalRevenue: { $sum: '$total' } } }
  ]);
  return result.length > 0 ? result[0].totalRevenue : 0;
};

// ============================================
// INSTANCE METHOD: Can cancel order
// ============================================
orderSchema.methods.canCancel = function() {
  return this.status !== 'Delivered' && this.status !== 'Cancelled';
};

// ============================================
// INSTANCE METHOD: Cancel order
// ============================================
orderSchema.methods.cancel = async function(reason = 'Cancelled by customer') {
  if (!this.canCancel()) {
    throw new Error('Order cannot be cancelled');
  }
  this.status = 'Cancelled';
  this.cancelledAt = new Date();
  this.cancellationReason = reason;
  this.paymentStatus = 'refunded';
  return this.save();
};

// ============================================
// INSTANCE METHOD: Check if payment is Stripe
// ============================================
orderSchema.methods.isStripePayment = function() {
  return this.paymentMethod === 'stripe';
};

// ============================================
// INSTANCE METHOD: Check if payment is completed
// ============================================
orderSchema.methods.isPaid = function() {
  return this.paymentStatus === 'paid';
};

// ============================================
// STATIC METHOD: Get orders by payment status
// ============================================
orderSchema.statics.getByPaymentStatus = async function(status) {
  return this.find({ paymentStatus: status })
    .sort({ createdAt: -1 });
};

// ============================================
// STATIC METHOD: Get Stripe orders
// ============================================
orderSchema.statics.getStripeOrders = async function() {
  return this.find({ 
    paymentMethod: 'stripe',
    stripePaymentId: { $ne: '' }
  }).sort({ createdAt: -1 });
};

// Create the model
const Order = mongoose.model('Order', orderSchema);

module.exports = Order;