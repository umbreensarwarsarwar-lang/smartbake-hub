const mongoose = require('mongoose');

const cartSchema = new mongoose.Schema({
  user: {  // ✅ Changed from 'userId' to 'user' to match auth middleware
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  items: [{
    product: {  // ✅ Changed from 'productId' to 'product' for populate
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true
    },
    name: {
      type: String,
      required: true
    },
    price: {
      type: Number,
      required: true
    },
    quantity: {
      type: Number,
      required: true,
      default: 1,
      min: 1
    },
    image: {
      type: String,
      default: ''
    },
    customizations: {  // ✅ Changed from 'customization' to match frontend
      type: mongoose.Schema.Types.Mixed,
      default: {}
    },
    addedAt: {
      type: Date,
      default: Date.now
    }
  }],
  totalItems: {
    type: Number,
    default: 0
  },
  subtotal: {  // ✅ Changed from 'totalPrice' to match frontend
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// ===== PRE-SAVE HOOK: Calculate totals =====
cartSchema.pre('save', function(next) {
  this.totalItems = this.items.reduce((sum, item) => sum + item.quantity, 0);
  this.subtotal = this.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  next();
});

// ===== METHOD: Add item to cart =====
cartSchema.methods.addItem = async function(product, quantity = 1, customizations = {}) {
  const existingItem = this.items.find(item => 
    item.product.toString() === product._id.toString()
  );
  
  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    this.items.push({
      product: product._id,
      name: product.name,
      price: product.price,
      quantity: quantity,
      image: product.images && product.images.length > 0 ? product.images[0] : '',
      customizations: customizations
    });
  }
  
  // Recalculate totals
  this.totalItems = this.items.reduce((sum, item) => sum + item.quantity, 0);
  this.subtotal = this.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  
  return this.save();
};

// ===== METHOD: Remove item from cart =====
cartSchema.methods.removeItem = async function(productId) {
  this.items = this.items.filter(item => 
    item.product.toString() !== productId.toString()
  );
  
  // Recalculate totals
  this.totalItems = this.items.reduce((sum, item) => sum + item.quantity, 0);
  this.subtotal = this.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  
  return this.save();
};

// ===== METHOD: Update item quantity =====
cartSchema.methods.updateQuantity = async function(productId, quantity) {
  const item = this.items.find(item => 
    item.product.toString() === productId.toString()
  );
  
  if (item) {
    if (quantity <= 0) {
      return this.removeItem(productId);
    }
    item.quantity = quantity;
    
    // Recalculate totals
    this.totalItems = this.items.reduce((sum, item) => sum + item.quantity, 0);
    this.subtotal = this.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    return this.save();
  }
  return this;
};

// ===== METHOD: Clear cart =====
cartSchema.methods.clearCart = async function() {
  this.items = [];
  this.totalItems = 0;
  this.subtotal = 0;
  return this.save();
};

module.exports = mongoose.model('Cart', cartSchema);