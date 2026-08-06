const mongoose = require('mongoose');

const inventorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Item name is required'],
    trim: true
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['Raw Materials', 'Packaging', 'Finished Goods', 'Baking Supplies', 'Decorations', 'Dairy', 'Fruits', 'Flours']
  },
  quantity: {
    type: Number,
    required: [true, 'Quantity is required'],
    min: 0,
    default: 0
  },
  unit: {
    type: String,
    required: [true, 'Unit is required'],
    enum: ['kg', 'g', 'lb', 'oz', 'L', 'mL', 'pcs', 'boxes', 'bags', 'cups', 'tbsp', 'tsp']
  },
  reorderLevel: {
    type: Number,
    required: [true, 'Reorder level is required'],
    min: 0,
    default: 10
  },
  supplier: {
    type: String,
    default: ''
  },
  cost: {
    type: Number,
    default: 0,
    min: 0
  },
  location: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['inStock', 'lowStock', 'outOfStock'],
    default: 'inStock'
  }
}, {
  timestamps: true
});

// Auto-update status before saving
inventorySchema.pre('save', function(next) {
  if (this.quantity <= 0) {
    this.status = 'outOfStock';
  } else if (this.quantity <= this.reorderLevel) {
    this.status = 'lowStock';
  } else {
    this.status = 'inStock';
  }
  next();
});

module.exports = mongoose.model('Inventory', inventorySchema);