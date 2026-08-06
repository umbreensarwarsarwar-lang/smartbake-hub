const mongoose = require('mongoose');

const wishlistSchema = new mongoose.Schema({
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
    image: {
      type: String,
      default: ''
    },
    category: {
      type: String,
      default: ''
    },
    rating: {
      type: Number,
      default: 0
    },
    addedAt: {
      type: Date,
      default: Date.now
    }
  }],
  totalItems: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Indexes for faster queries
wishlistSchema.index({ userId: 1 });
wishlistSchema.index({ 'items.productId': 1 });

// Method to add item to wishlist
wishlistSchema.methods.addItem = async function(product) {
  const exists = this.items.some(item => 
    item.productId.toString() === product._id.toString()
  );
  
  if (!exists) {
    this.items.push({
      productId: product._id,
      name: product.name,
      price: product.price,
      image: product.image || '',
      category: product.category || '',
      rating: product.rating || 0
    });
    this.totalItems = this.items.length;
    return this.save();
  }
  return this;
};

// Method to remove item from wishlist
wishlistSchema.methods.removeItem = function(productId) {
  this.items = this.items.filter(item => 
    item.productId.toString() !== productId.toString()
  );
  this.totalItems = this.items.length;
  return this.save();
};

// Method to check if product is in wishlist
wishlistSchema.methods.isInWishlist = function(productId) {
  return this.items.some(item => 
    item.productId.toString() === productId.toString()
  );
};

// Static method to get or create wishlist
wishlistSchema.statics.getOrCreate = async function(userId) {
  let wishlist = await this.findOne({ userId });
  if (!wishlist) {
    wishlist = new this({ userId, items: [] });
    await wishlist.save();
  }
  return wishlist;
};

module.exports = mongoose.model('Wishlist', wishlistSchema);