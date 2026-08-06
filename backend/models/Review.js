const mongoose = require('mongoose');

// ✅ FIX: Don't require Product here - use mongoose.model() when needed

const reviewSchema = new mongoose.Schema({
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
    index: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  userName: {
    type: String,
    required: true,
    trim: true
  },
  userEmail: {
    type: String,
    required: true,
    trim: true,
    lowercase: true
  },
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },
  title: {
    type: String,
    trim: true,
    maxlength: 100
  },
  comment: {
    type: String,
    required: true,
    trim: true,
    maxlength: 1000
  },
  images: {
    type: [String],
    default: []
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  likes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  helpful: {
    type: Number,
    default: 0
  },
  replies: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    userName: {
      type: String,
      trim: true
    },
    comment: {
      type: String,
      trim: true,
      maxlength: 500
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  isRecommended: {
    type: Boolean,
    default: true
  },
  adminReply: {
    comment: {
      type: String,
      trim: true
    },
    repliedAt: {
      type: Date,
      default: null
    },
    repliedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  }
}, {
  timestamps: true
});

// ============================================
// INDEXES
// ============================================
reviewSchema.index({ productId: 1, createdAt: -1 });
reviewSchema.index({ userId: 1 });
reviewSchema.index({ rating: 1 });
reviewSchema.index({ status: 1 });
reviewSchema.index({ createdAt: -1 });

// ============================================
// VIRTUALS
// ============================================
reviewSchema.virtual('ratingStars').get(function() {
  return '⭐'.repeat(Math.floor(this.rating));
});

reviewSchema.virtual('isPositive').get(function() {
  return this.rating >= 4;
});

reviewSchema.virtual('isNegative').get(function() {
  return this.rating <= 2;
});

// ============================================
// STATIC METHODS
// ============================================

// Get average rating for a product
reviewSchema.statics.getAverageRating = async function(productId) {
  try {
    const result = await this.aggregate([
      { $match: { productId: productId, status: 'approved' } },
      { $group: { 
        _id: '$productId', 
        average: { $avg: '$rating' }, 
        count: { $sum: 1 } 
      }}
    ]);
    return result.length > 0 ? result[0] : { average: 0, count: 0 };
  } catch (error) {
    console.error('Error getting average rating:', error);
    return { average: 0, count: 0 };
  }
};

// Get rating distribution for a product
reviewSchema.statics.getRatingDistribution = async function(productId) {
  try {
    const distribution = await this.aggregate([
      { $match: { productId: productId, status: 'approved' } },
      { $group: { 
        _id: '$rating', 
        count: { $sum: 1 } 
      }},
      { $sort: { _id: -1 } }
    ]);
    
    // Convert to object with 1-5 keys
    const result = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    distribution.forEach(item => {
      result[item._id] = item.count;
    });
    return result;
  } catch (error) {
    console.error('Error getting rating distribution:', error);
    return { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  }
};

// Get product reviews with pagination
reviewSchema.statics.getProductReviews = async function(productId, page = 1, limit = 10, sort = 'newest') {
  try {
    const skip = (page - 1) * limit;
    const sortOptions = {
      'newest': { createdAt: -1 },
      'oldest': { createdAt: 1 },
      'highest': { rating: -1 },
      'lowest': { rating: 1 },
      'helpful': { helpful: -1 }
    };
    
    const sortOrder = sortOptions[sort] || sortOptions['newest'];
    
    const reviews = await this.find({ 
      productId: productId, 
      status: 'approved' 
    })
    .sort(sortOrder)
    .skip(skip)
    .limit(limit)
    .lean();
    
    const total = await this.countDocuments({ 
      productId: productId, 
      status: 'approved' 
    });
    
    return {
      reviews,
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
      hasNext: page < Math.ceil(total / limit),
      hasPrev: page > 1
    };
  } catch (error) {
    console.error('Error getting product reviews:', error);
    return { reviews: [], total: 0, page: 1, pages: 0 };
  }
};

// Get all reviews for admin
reviewSchema.statics.getAdminReviews = async function(page = 1, limit = 20, filter = {}) {
  try {
    const skip = (page - 1) * limit;
    const query = {};
    
    if (filter.status) query.status = filter.status;
    if (filter.rating) query.rating = parseInt(filter.rating);
    if (filter.search) {
      query.$or = [
        { userName: { $regex: filter.search, $options: 'i' } },
        { comment: { $regex: filter.search, $options: 'i' } },
        { title: { $regex: filter.search, $options: 'i' } }
      ];
    }
    
    const reviews = await this.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('productId', 'name image price')
      .lean();
    
    const total = await this.countDocuments(query);
    
    return {
      reviews,
      total,
      page,
      limit,
      pages: Math.ceil(total / limit)
    };
  } catch (error) {
    console.error('Error getting admin reviews:', error);
    return { reviews: [], total: 0, page: 1, pages: 0 };
  }
};

// Get review stats
reviewSchema.statics.getStats = async function() {
  try {
    const total = await this.countDocuments();
    const pending = await this.countDocuments({ status: 'pending' });
    const approved = await this.countDocuments({ status: 'approved' });
    const rejected = await this.countDocuments({ status: 'rejected' });
    
    const ratingStats = await this.aggregate([
      { $match: { status: 'approved' } },
      { $group: { _id: null, avg: { $avg: '$rating' }, max: { $max: '$rating' }, min: { $min: '$rating' } } }
    ]);
    
    return {
      total,
      pending,
      approved,
      rejected,
      averageRating: ratingStats.length > 0 ? Math.round(ratingStats[0].avg * 10) / 10 : 0,
      maxRating: ratingStats.length > 0 ? ratingStats[0].max : 0,
      minRating: ratingStats.length > 0 ? ratingStats[0].min : 0
    };
  } catch (error) {
    console.error('Error getting review stats:', error);
    return { total: 0, pending: 0, approved: 0, rejected: 0, averageRating: 0 };
  }
};

// ============================================
// INSTANCE METHODS
// ============================================

// Like a review
reviewSchema.methods.like = async function(userId) {
  try {
    if (!this.likes.includes(userId)) {
      this.likes.push(userId);
      this.helpful += 1;
      return this.save();
    }
    return this;
  } catch (error) {
    console.error('Error liking review:', error);
    throw error;
  }
};

// Unlike a review
reviewSchema.methods.unlike = async function(userId) {
  try {
    const index = this.likes.indexOf(userId);
    if (index !== -1) {
      this.likes.splice(index, 1);
      this.helpful = Math.max(0, this.helpful - 1);
      return this.save();
    }
    return this;
  } catch (error) {
    console.error('Error unliking review:', error);
    throw error;
  }
};

// Add admin reply
reviewSchema.methods.addAdminReply = async function(comment, userId) {
  try {
    this.adminReply = {
      comment,
      repliedAt: new Date(),
      repliedBy: userId
    };
    this.status = 'approved';
    return this.save();
  } catch (error) {
    console.error('Error adding admin reply:', error);
    throw error;
  }
};

// ============================================
// HOOKS
// ============================================

// ✅ FIX: Use mongoose.model() instead of require()
reviewSchema.post('save', async function() {
  try {
    // Get the Product model from mongoose
    const Product = mongoose.model('Product');
    const result = await this.constructor.getAverageRating(this.productId);
    if (result.count > 0) {
      await Product.findByIdAndUpdate(this.productId, {
        averageRating: Math.round(result.average * 10) / 10,
        reviewCount: result.count
      });
    }
  } catch (error) {
    console.error('Error updating product rating on save:', error);
  }
});

reviewSchema.post('remove', async function() {
  try {
    const Product = mongoose.model('Product');
    const result = await this.constructor.getAverageRating(this.productId);
    if (result.count > 0) {
      await Product.findByIdAndUpdate(this.productId, {
        averageRating: Math.round(result.average * 10) / 10,
        reviewCount: result.count
      });
    } else {
      await Product.findByIdAndUpdate(this.productId, {
        averageRating: 0,
        reviewCount: 0
      });
    }
  } catch (error) {
    console.error('Error updating product rating on remove:', error);
  }
});

// ============================================
// ✅ FIX: Model creation with overwrite check
// ============================================
let Review;
try {
  Review = mongoose.model('Review');
} catch (error) {
  Review = mongoose.model('Review', reviewSchema);
}

module.exports = Review;