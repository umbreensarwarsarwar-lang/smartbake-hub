const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Category name is required'],
    unique: true,
    trim: true
  },
  description: {
    type: String,
    default: ''
  },
  icon: {
    type: String,
    default: '📁'
  },
  status: {
    type: String,
    enum: ['Active', 'Inactive'],
    default: 'Active'
  },
  productCount: {
    type: Number,
    default: 0
  },
  items: [{
    name: { type: String, required: true },
    price: { type: Number, required: true },
    image: { type: String, default: '/images/default.jpg' },
    description: { type: String, default: '' },
    stock: { type: Number, default: 0 },
    status: { type: String, default: 'In Stock' }
  }]
}, {
  timestamps: true
});

// Auto-update productCount before saving
categorySchema.pre('save', function(next) {
  this.productCount = this.items.length;
  next();
});

module.exports = mongoose.model('Category', categorySchema);