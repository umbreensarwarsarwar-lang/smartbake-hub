const mongoose = require('mongoose');

const couponSchema = new mongoose.Schema({
  code: {
    type: String,
    required: [true, 'Coupon code is required'],
    unique: true,
    uppercase: true,
    trim: true
  },
  discountType: {
    type: String,
    enum: ['percentage', 'fixed', 'freeShipping'],
    required: [true, 'Discount type is required'],
    default: 'percentage'
  },
  discountValue: {
    type: Number,
    required: [true, 'Discount value is required'],
    min: 0
  },
  minOrder: {
    type: Number,
    default: 0,
    min: 0
  },
  maxDiscount: {
    type: Number,
    default: 0,
    min: 0
  },
  description: {
    type: String,
    default: ''
  },
  startDate: {
    type: Date,
    required: [true, 'Start date is required']
  },
  endDate: {
    type: Date,
    required: [true, 'End date is required']
  },
  usageLimit: {
    type: Number,
    default: 0,
    min: 0
  },
  usageCount: {
    type: Number,
    default: 0,
    min: 0
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'expired'],
    default: 'active'
  },
  applicableCategories: {
    type: [String],
    default: []
  },
  applicableProducts: {
    type: [mongoose.Schema.Types.ObjectId],
    ref: 'Product',
    default: []
  }
}, {
  timestamps: true
});

// Auto-update status based on date and usage
couponSchema.pre('save', function(next) {
  const now = new Date();
  
  if (this.status === 'active') {
    if (this.endDate && new Date(this.endDate) < now) {
      this.status = 'expired';
    }
    if (this.usageLimit > 0 && this.usageCount >= this.usageLimit) {
      this.status = 'expired';
    }
  }
  next();
});

// Check if coupon is valid
couponSchema.methods.isValid = function() {
  const now = new Date();
  if (this.status !== 'active') return false;
  if (this.startDate && new Date(this.startDate) > now) return false;
  if (this.endDate && new Date(this.endDate) < now) return false;
  if (this.usageLimit > 0 && this.usageCount >= this.usageLimit) return false;
  return true;
};

// Get discount amount
couponSchema.methods.getDiscount = function(orderTotal) {
  if (!this.isValid()) return 0;
  if (this.minOrder > 0 && orderTotal < this.minOrder) return 0;
  
  let discount = 0;
  if (this.discountType === 'percentage') {
    discount = (orderTotal * this.discountValue) / 100;
    if (this.maxDiscount > 0) {
      discount = Math.min(discount, this.maxDiscount);
    }
  } else if (this.discountType === 'fixed') {
    discount = this.discountValue;
  } else if (this.discountType === 'freeShipping') {
    discount = 0; // Free shipping handled separately
  }
  return Math.round(discount);
};

module.exports = mongoose.model('Coupon', couponSchema);