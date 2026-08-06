const mongoose = require('mongoose');

// ============================================
// PRODUCT SCHEMA
// ============================================
const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true,
    maxlength: [100, 'Product name cannot exceed 100 characters']
  },
  description: {
    type: String,
    default: '',
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative']
  },
  // ✅ FIX: Changed from String to ObjectId reference
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: [true, 'Category is required']
  },
  // ✅ Keep categoryName for display purposes
  categoryName: {
    type: String,
    default: ''
  },
  image: {
    type: String,
    default: '/images/cakes/placeholder.jpg'
  },
  images: [{
    type: String,
    default: []
  }],
  stock: {
    type: Number,
    default: 0,
    min: [0, 'Stock cannot be negative']
  },
  unit: {
    type: String,
    default: '1 pc'
  },
  rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  sales: {
    type: Number,
    default: 0,
    min: 0
  },
  featured: {
    type: Boolean,
    default: false
  },
  isCustomizable: {
    type: Boolean,
    default: false
  },
  customOptions: {
    sizes: {
      type: [String],
      default: []
    },
    flavors: {
      type: [String],
      default: []
    },
    toppings: {
      type: [String],
      default: []
    }
  },
  dietaryInfo: {
    isVegetarian: { type: Boolean, default: true },
    isVegan: { type: Boolean, default: false },
    isGlutenFree: { type: Boolean, default: false },
    isNutFree: { type: Boolean, default: false }
  },
  allergens: {
    type: [String],
    default: []
  },
  preparationTime: {
    type: Number,
    default: 30 // minutes
  },
  calories: {
    type: Number,
    default: 0
  },
  ingredients: {
    type: [String],
    default: []
  },
  isActive: {
    type: Boolean,
    default: true
  },
  tags: {
    type: [String],
    default: []
  },
  reviewCount: {
    type: Number,
    default: 0
  },
  averageRating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  }
}, {
  timestamps: true
});

// ============================================
// INDEXES
// ============================================
productSchema.index({ name: 'text', description: 'text' });
productSchema.index({ category: 1 });
productSchema.index({ price: 1 });
productSchema.index({ featured: 1 });
productSchema.index({ isActive: 1 });

// ============================================
// VIRTUALS
// ============================================
productSchema.virtual('formattedPrice').get(function() {
  return `Rs. ${this.price.toLocaleString()}`;
});

productSchema.virtual('stockStatus').get(function() {
  if (this.stock <= 0) return 'Out of Stock';
  if (this.stock < 10) return 'Low Stock';
  return 'In Stock';
});

productSchema.virtual('ratingStars').get(function() {
  const fullStars = Math.floor(this.rating);
  const hasHalfStar = this.rating % 1 >= 0.5;
  let stars = '⭐'.repeat(fullStars);
  if (hasHalfStar) stars += '⭐';
  return stars || '☆☆☆☆☆';
});

// ============================================
// STATIC METHODS
// ============================================

// Get all categories (returns category objects with counts)
productSchema.statics.getCategories = async function() {
  return this.aggregate([
    { $match: { isActive: true } },
    { $group: {
      _id: '$category',
      count: { $sum: 1 }
    }},
    { $lookup: {
      from: 'categories',
      localField: '_id',
      foreignField: '_id',
      as: 'categoryInfo'
    }},
    { $unwind: {
      path: '$categoryInfo',
      preserveNullAndEmptyArrays: true
    }}
  ]);
};

// Get products by category with limit
productSchema.statics.getByCategory = async function(categoryId, limit = 10) {
  return this.find({ 
    category: categoryId, 
    isActive: true 
  })
  .limit(limit)
  .sort({ sales: -1 })
  .populate('category', 'name slug');
};

// Get products by category name (for backwards compatibility)
productSchema.statics.getByCategoryName = async function(categoryName, limit = 10) {
  return this.find({ 
    categoryName: categoryName, 
    isActive: true 
  })
  .limit(limit)
  .sort({ sales: -1 });
};

// Get featured products
productSchema.statics.getFeatured = async function(limit = 8) {
  return this.find({ featured: true, isActive: true })
    .limit(limit)
    .sort({ sales: -1 })
    .populate('category', 'name slug');
};

// Get new arrivals
productSchema.statics.getNewArrivals = async function(limit = 8) {
  return this.find({ isActive: true })
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate('category', 'name slug');
};

// Get best sellers
productSchema.statics.getBestSellers = async function(limit = 8) {
  return this.find({ isActive: true })
    .sort({ sales: -1 })
    .limit(limit)
    .populate('category', 'name slug');
};

// Search products
productSchema.statics.searchProducts = async function(query) {
  return this.find(
    { 
      $text: { $search: query },
      isActive: true 
    },
    { score: { $meta: 'textScore' } }
  )
  .sort({ score: { $meta: 'textScore' } })
  .populate('category', 'name slug');
};

// Update rating when review is added/updated
productSchema.statics.updateRating = async function(productId) {
  const Review = mongoose.model('Review');
  const result = await Review.aggregate([
    { $match: { product: productId } },
    { $group: { 
      _id: '$product', 
      average: { $avg: '$rating' }, 
      count: { $sum: 1 } 
    }}
  ]);
  
  if (result.length > 0) {
    await this.findByIdAndUpdate(productId, {
      averageRating: Math.round(result[0].average * 10) / 10,
      reviewCount: result[0].count
    });
  }
  return result.length > 0 ? result[0] : null;
};

// ============================================
// INSTANCE METHODS
// ============================================

// Check if product is in stock
productSchema.methods.isInStock = function(quantity = 1) {
  return this.stock >= quantity;
};

// Reduce stock when order is placed
productSchema.methods.reduceStock = async function(quantity = 1) {
  if (!this.isInStock(quantity)) {
    throw new Error(`Not enough stock. Available: ${this.stock}`);
  }
  this.stock -= quantity;
  this.sales += quantity;
  return this.save();
};

// Increase stock when order is cancelled
productSchema.methods.increaseStock = async function(quantity = 1) {
  this.stock += quantity;
  return this.save();
};

// ============================================
// PRE/MIDDLEWARE
// ============================================

// Ensure price and stock are numbers before saving
productSchema.pre('save', function(next) {
  if (this.price) this.price = Number(this.price);
  if (this.stock) this.stock = Number(this.stock);
  if (this.sales) this.sales = Number(this.sales);
  next();
});

// ============================================
// MODEL CREATION (WITH OVERWRITE CHECK)
// ============================================

// ✅ FIX: Check if model already exists before creating
let Product;
try {
  Product = mongoose.model('Product');
} catch (error) {
  Product = mongoose.model('Product', productSchema);
}

module.exports = Product;