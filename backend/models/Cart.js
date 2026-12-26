// backend/models/Cart.js
const mongoose = require('mongoose');

const cartSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  items: [{
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: false  // ✅ Changed to false for custom items
    },
    name: {
      type: String,
      required: true
    },
    price: {
      type: Number,
      required: true,
      min: 0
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
    customization: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    },
    isCustom: {
      type: Boolean,
      default: false
    },
    addedAt: {
      type: Date,
      default: Date.now
    }
  }],
  totalItems: {
    type: Number,
    default: 0,
    min: 0
  },
  total: {
    type: Number,
    default: 0,
    min: 0
  }
}, {
  timestamps: true
});

// ===== PRE-SAVE HOOK: Calculate totals =====
cartSchema.pre('save', function(next) {
  this.totalItems = this.items.reduce((sum, item) => sum + item.quantity, 0);
  this.total = this.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  next();
});

// ===== ✅ FIXED: Add item to cart =====
cartSchema.methods.addItem = async function(product, quantity = 1, customization = {}) {
  // Check if product already exists (only for regular products with productId)
  const existingItem = this.items.find(item => 
    item.productId && item.productId.toString() === product._id.toString()
  );
  
  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    this.items.push({
      productId: product._id || null,
      name: product.name || 'Custom Item',
      price: product.price || 0,
      quantity: quantity,
      image: product.images && product.images.length > 0 ? product.images[0] : (product.image || ''),
      customization: customization || {},
      isCustom: product.isCustom || false
    });
  }
  
  // Recalculate totals
  this.totalItems = this.items.reduce((sum, item) => sum + item.quantity, 0);
  this.total = this.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  
  return this.save();
};

// ===== ✅ FIXED: Add custom item =====
cartSchema.methods.addCustomItem = async function(name, price, quantity = 1, customization = {}, image = '') {
  this.items.push({
    productId: null,
    name: name || 'Custom Item',
    price: price || 0,
    quantity: quantity,
    image: image || '',
    customization: customization || {},
    isCustom: true
  });
  
  this.totalItems = this.items.reduce((sum, item) => sum + item.quantity, 0);
  this.total = this.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  
  return this.save();
};

// ===== ✅ FIXED: Remove item from cart =====
cartSchema.methods.removeItem = async function(itemId) {
  this.items = this.items.filter(item => item._id.toString() !== itemId.toString());
  
  this.totalItems = this.items.reduce((sum, item) => sum + item.quantity, 0);
  this.total = this.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  
  return this.save();
};

// ===== ✅ FIXED: Remove by productId =====
cartSchema.methods.removeProduct = async function(productId) {
  this.items = this.items.filter(item => 
    !item.productId || item.productId.toString() !== productId.toString()
  );
  
  this.totalItems = this.items.reduce((sum, item) => sum + item.quantity, 0);
  this.total = this.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  
  return this.save();
};

// ===== ✅ FIXED: Update item quantity =====
cartSchema.methods.updateQuantity = async function(itemId, quantity) {
  const item = this.items.id(itemId);
  
  if (item) {
    if (quantity <= 0) {
      return this.removeItem(itemId);
    }
    item.quantity = quantity;
    
    this.totalItems = this.items.reduce((sum, item) => sum + item.quantity, 0);
    this.total = this.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    return this.save();
  }
  return this;
};

// ===== ✅ FIXED: Update quantity by productId =====
cartSchema.methods.updateProductQuantity = async function(productId, quantity) {
  const item = this.items.find(item => 
    item.productId && item.productId.toString() === productId.toString()
  );
  
  if (item) {
    if (quantity <= 0) {
      return this.removeProduct(productId);
    }
    item.quantity = quantity;
    
    this.totalItems = this.items.reduce((sum, item) => sum + item.quantity, 0);
    this.total = this.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    return this.save();
  }
  return this;
};

// ===== ✅ FIXED: Clear cart =====
cartSchema.methods.clearCart = async function() {
  this.items = [];
  this.totalItems = 0;
  this.total = 0;
  return this.save();
};

// ===== ✅ FIXED: Get cart total =====
cartSchema.methods.getTotal = function() {
  return this.total;
};

// ===== ✅ FIXED: Get item count =====
cartSchema.methods.getItemCount = function() {
  return this.totalItems;
};

// ===== ✅ FIXED: Check if product exists in cart =====
cartSchema.methods.hasProduct = function(productId) {
  return this.items.some(item => 
    item.productId && item.productId.toString() === productId.toString()
  );
};

// ===== ✅ FIXED: Get item by productId =====
cartSchema.methods.getItemByProduct = function(productId) {
  return this.items.find(item => 
    item.productId && item.productId.toString() === productId.toString()
  );
};

// ===== ✅ FIXED: Get cart items with product details =====
cartSchema.methods.getItemsWithDetails = async function() {
  const items = [];
  for (const item of this.items) {
    let product = null;
    if (item.productId) {
      try {
        const Product = mongoose.model('Product');
        product = await Product.findById(item.productId).select('name price images stock description');
      } catch (err) {
        // Product not found
      }
    }
    items.push({
      ...item.toObject(),
      product: product
    });
  }
  return items;
};

module.exports = mongoose.model('Cart', cartSchema);