const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// ============================================
// USER SCHEMA
// ============================================
const userSchema = new mongoose.Schema({
  // ===== BASIC INFORMATION =====
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxlength: [50, 'Name cannot exceed 50 characters']
  },
  
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters'],
    select: false // Don't return password by default
  },
  
  phone: {
    type: String,
    default: '',
    trim: true
  },

  // ===== ADDRESS FIELDS =====
  address: {
    type: String,
    default: ''
  },
  city: {
    type: String,
    default: ''
  },
  state: {
    type: String,
    default: ''
  },
  zipCode: {
    type: String,
    default: ''
  },
  country: {
    type: String,
    default: 'Pakistan'
  },

  // ===== MULTIPLE ADDRESSES =====
  addresses: [{
    label: {
      type: String,
      enum: ['Home', 'Work', 'Other'],
      default: 'Home'
    },
    street: {
      type: String,
      required: true
    },
    city: {
      type: String,
      required: true
    },
    state: {
      type: String,
      default: ''
    },
    zipCode: {
      type: String,
      default: ''
    },
    country: {
      type: String,
      default: 'Pakistan'
    },
    phone: {
      type: String,
      default: ''
    },
    isDefault: {
      type: Boolean,
      default: false
    },
    instructions: {
      type: String,
      default: ''
    }
  }],

  // ===== PAYMENT METHODS =====
  paymentMethods: [{
    id: {
      type: Number,
      default: function() {
        return Date.now();
      }
    },
    type: {
      type: String,
      enum: ['card', 'easypaisa', 'jazzcash', 'bank'],
      required: true
    },
    // Card Details
    cardNumber: {
      type: String,
      default: ''
    },
    cardHolder: {
      type: String,
      default: ''
    },
    expiryMonth: {
      type: String,
      default: ''
    },
    expiryYear: {
      type: String,
      default: ''
    },
    // EasyPaisa / JazzCash
    easypaisaNumber: {
      type: String,
      default: ''
    },
    jazzcashNumber: {
      type: String,
      default: ''
    },
    // Bank Details
    bankName: {
      type: String,
      default: ''
    },
    accountNumber: {
      type: String,
      default: ''
    },
    isDefault: {
      type: Boolean,
      default: false
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],

  // ===== USER SETTINGS =====
  settings: {
    emailNotifications: {
      type: Boolean,
      default: true
    },
    smsNotifications: {
      type: Boolean,
      default: true
    },
    promotionalEmails: {
      type: Boolean,
      default: true
    },
    orderUpdates: {
      type: Boolean,
      default: true
    },
    language: {
      type: String,
      enum: ['en', 'ur'],
      default: 'en'
    },
    currency: {
      type: String,
      enum: ['PKR', 'USD', 'EUR', 'GBP'],
      default: 'PKR'
    }
  },

  // ===== ROLE & PERMISSIONS =====
  role: {
    type: String,
    enum: ['customer', 'admin', 'manager', 'baker', 'delivery', 'support', 'staff'],
    default: 'customer'
  },
  
  permissions: {
    type: [String],
    default: []
  },
  
  // ===== STATUS =====
  status: {
    type: String,
    enum: ['active', 'inactive', 'blocked'],
    default: 'active'
  },
  
  // ===== AVATAR =====
  avatar: {
    type: String,
    default: ''
  },
  
  // ===== ACTIVITY TRACKING =====
  joinDate: {
    type: Date,
    default: Date.now
  },
  
  lastActive: {
    type: Date,
    default: Date.now
  },
  
  // ===== CUSTOMER SPECIFIC =====
  orderCount: {
    type: Number,
    default: 0,
    min: 0
  },
  
  totalSpent: {
    type: Number,
    default: 0,
    min: 0
  },
  
  // ===== VERIFICATION =====
  emailVerified: {
    type: Boolean,
    default: false
  },
  
  resetPasswordToken: {
    type: String,
    default: null
  },
  
  resetPasswordExpire: {
    type: Date,
    default: null
  },

  // ===== FAVORITES / WISHLIST =====
  wishlist: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product'
  }],

  // ===== REVIEWS SUMMARY =====
  reviewsCount: {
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
  timestamps: true // Auto-adds createdAt and updatedAt
});

// ============================================
// INDEXES
// ============================================
userSchema.index({ email: 1 });
userSchema.index({ role: 1 });
userSchema.index({ status: 1 });
userSchema.index({ createdAt: -1 });

// ============================================
// MIDDLEWARE: Hash password before saving
// ============================================
userSchema.pre('save', async function(next) {
  // Only hash if password is modified
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// ============================================
// MIDDLEWARE: Auto-set permissions based on role
// ============================================
userSchema.pre('save', function(next) {
  // Only set permissions if role changed or new document
  if (this.isModified('role') || this.isNew) {
    this.permissions = getPermissionsForRole(this.role);
  }
  
  // Ensure only one default address
  if (this.isModified('addresses')) {
    const defaultAddresses = this.addresses.filter(addr => addr.isDefault);
    if (defaultAddresses.length > 1) {
      this.addresses = this.addresses.map(addr => ({
        ...addr,
        isDefault: false
      }));
      // Set the first one as default if there was any default
      if (this.addresses.length > 0) {
        this.addresses[0].isDefault = true;
      }
    }
  }

  // Ensure only one default payment method
  if (this.isModified('paymentMethods')) {
    const defaultPayments = this.paymentMethods.filter(pm => pm.isDefault);
    if (defaultPayments.length > 1) {
      this.paymentMethods = this.paymentMethods.map(pm => ({
        ...pm,
        isDefault: false
      }));
      if (this.paymentMethods.length > 0) {
        this.paymentMethods[0].isDefault = true;
      }
    }
  }

  next();
});

// ============================================
// INSTANCE METHODS
// ============================================

// Compare entered password with hashed password
userSchema.methods.comparePassword = async function(candidatePassword) {
  try {
    return await bcrypt.compare(candidatePassword, this.password);
  } catch (error) {
    throw error;
  }
};

// Update last active timestamp
userSchema.methods.updateLastActive = async function() {
  this.lastActive = new Date();
  return this.save();
};

// Increment order count
userSchema.methods.incrementOrderCount = async function() {
  this.orderCount += 1;
  return this.save();
};

// Add to total spent
userSchema.methods.addToTotalSpent = async function(amount) {
  this.totalSpent += amount;
  return this.save();
};

// Check if user has permission
userSchema.methods.hasPermission = function(permission) {
  if (this.role === 'admin') return true;
  return this.permissions.includes(permission);
};

// Get default address
userSchema.methods.getDefaultAddress = function() {
  const defaultAddr = this.addresses.find(addr => addr.isDefault);
  if (defaultAddr) {
    return defaultAddr;
  }
  // If no default, return first address or null
  return this.addresses.length > 0 ? this.addresses[0] : null;
};

// Get default payment method
userSchema.methods.getDefaultPayment = function() {
  const defaultPayment = this.paymentMethods.find(pm => pm.isDefault);
  if (defaultPayment) {
    return defaultPayment;
  }
  return this.paymentMethods.length > 0 ? this.paymentMethods[0] : null;
};

// Add address
userSchema.methods.addAddress = async function(addressData) {
  // If this is the first address or set as default
  if (addressData.isDefault || this.addresses.length === 0) {
    // Remove default from all existing addresses
    this.addresses = this.addresses.map(addr => ({
      ...addr,
      isDefault: false
    }));
    addressData.isDefault = true;
  }
  this.addresses.push(addressData);
  return this.save();
};

// Remove address
userSchema.methods.removeAddress = async function(addressIndex) {
  if (addressIndex >= 0 && addressIndex < this.addresses.length) {
    const removed = this.addresses.splice(addressIndex, 1);
    // If removed address was default and there are other addresses, set first as default
    if (removed[0]?.isDefault && this.addresses.length > 0) {
      this.addresses[0].isDefault = true;
    }
    return this.save();
  }
  return this;
};

// Add payment method
userSchema.methods.addPaymentMethod = async function(paymentData) {
  if (paymentData.isDefault || this.paymentMethods.length === 0) {
    this.paymentMethods = this.paymentMethods.map(pm => ({
      ...pm,
      isDefault: false
    }));
    paymentData.isDefault = true;
  }
  paymentData.id = Date.now();
  this.paymentMethods.push(paymentData);
  return this.save();
};

// Remove payment method
userSchema.methods.removePaymentMethod = async function(paymentId) {
  const index = this.paymentMethods.findIndex(pm => pm.id === paymentId);
  if (index !== -1) {
    const removed = this.paymentMethods.splice(index, 1);
    // If removed was default, set first as default
    if (removed[0]?.isDefault && this.paymentMethods.length > 0) {
      this.paymentMethods[0].isDefault = true;
    }
    return this.save();
  }
  return this;
};

// Set default payment method
userSchema.methods.setDefaultPayment = async function(paymentId) {
  this.paymentMethods = this.paymentMethods.map(pm => ({
    ...pm,
    isDefault: pm.id === paymentId
  }));
  return this.save();
};

// ============================================
// STATIC METHODS
// ============================================

// Get all staff members (non-customers)
userSchema.statics.getStaff = function() {
  return this.find({
    role: { $in: ['admin', 'manager', 'baker', 'delivery', 'support', 'staff'] }
  }).sort({ createdAt: -1 }).select('-password');
};

// Get all customers
userSchema.statics.getCustomers = function() {
  return this.find({ role: 'customer' })
    .sort({ createdAt: -1 })
    .select('-password');
};

// Get active users
userSchema.statics.getActiveUsers = function() {
  return this.find({ status: 'active' }).select('-password');
};

// Get users by role
userSchema.statics.getByRole = function(role) {
  return this.find({ role }).select('-password');
};

// Get user stats
userSchema.statics.getStats = function() {
  return this.aggregate([
    {
      $group: {
        _id: '$role',
        count: { $sum: 1 },
        active: {
          $sum: { $cond: [{ $eq: ['$status', 'active'] }, 1, 0] }
        },
        inactive: {
          $sum: { $cond: [{ $eq: ['$status', 'inactive'] }, 1, 0] }
        },
        blocked: {
          $sum: { $cond: [{ $eq: ['$status', 'blocked'] }, 1, 0] }
        }
      }
    }
  ]);
};

// Search users
userSchema.statics.searchUsers = function(query) {
  return this.find({
    $or: [
      { name: { $regex: query, $options: 'i' } },
      { email: { $regex: query, $options: 'i' } },
      { phone: { $regex: query, $options: 'i' } }
    ]
  }).select('-password');
};

// ============================================
// VIRTUAL PROPERTIES
// ============================================

// Display name
userSchema.virtual('displayName').get(function() {
  return this.name;
});

// Is admin
userSchema.virtual('isAdmin').get(function() {
  return this.role === 'admin';
});

// Is staff
userSchema.virtual('isStaff').get(function() {
  return ['admin', 'manager', 'baker', 'delivery', 'support', 'staff'].includes(this.role);
});

// Full address as string
userSchema.virtual('fullAddress').get(function() {
  const parts = [];
  if (this.address) parts.push(this.address);
  if (this.city) parts.push(this.city);
  if (this.state) parts.push(this.state);
  if (this.country) parts.push(this.country);
  return parts.join(', ');
});

// Address count
userSchema.virtual('addressCount').get(function() {
  return this.addresses.length;
});

// Payment methods count
userSchema.virtual('paymentCount').get(function() {
  return this.paymentMethods.length;
});

// ============================================
// HELPER FUNCTION: Get permissions for role
// ============================================
function getPermissionsForRole(role) {
  const permissionsMap = {
    'admin': ['all'],
    'manager': ['orders', 'products', 'customers', 'reports', 'staff', 'settings'],
    'baker': ['products', 'inventory', 'orders'],
    'delivery': ['orders', 'delivery', 'tracking'],
    'support': ['customers', 'orders', 'reviews'],
    'staff': ['orders', 'customers', 'products'],
    'customer': ['orders', 'profile', 'wishlist']
  };
  return permissionsMap[role] || [];
}

// ============================================
// EXPORT MODEL
// ============================================
module.exports = mongoose.model('User', userSchema);