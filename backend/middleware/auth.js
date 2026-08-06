// backend/middleware/auth.js

const jwt = require('jsonwebtoken');
const User = require('../models/User');

// ===== ✅ PROTECT MIDDLEWARE (For Order Routes) =====
const protect = async (req, res, next) => {
  try {
    let token;
    
    // Get token from header
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized, no token'
      });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // ✅ IMPORTANT: Get user from database
    const user = await User.findById(decoded.id || decoded.userId).select('-password');
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not found'
      });
    }

    // ✅ Set both formats for compatibility
    req.user = user;           // For protect middleware (order routes)
    req.userId = user._id;     // For auth middleware (cart routes)
    req.userRole = user.role;  // For admin checks

    next();
  } catch (error) {
    console.error('❌ Auth error:', error);
    return res.status(401).json({
      success: false,
      message: 'Not authorized, token failed'
    });
  }
};

// ===== ✅ AUTH MIDDLEWARE (For Cart Routes) =====
const auth = (req, res, next) => {
  try {
    // Get token from header
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ 
        success: false,
        message: 'No token provided. Please login first.' 
      });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // ✅ Set both formats for compatibility
    req.userId = decoded.userId || decoded.id;
    req.userRole = decoded.role;
    req.user = { id: req.userId, role: req.userRole };

    next();
  } catch (error) {
    return res.status(401).json({ 
      success: false,
      message: 'Invalid or expired token. Please login again.' 
    });
  }
};

// ===== ✅ CHECK IF USER IS ADMIN =====
const isAdmin = (req, res, next) => {
  const role = req.userRole || req.user?.role;
  if (role !== 'admin') {
    return res.status(403).json({ 
      success: false,
      message: 'Access denied. Admin only.' 
    });
  }
  next();
};

// ===== ✅ CHECK IF USER IS STAFF OR ADMIN =====
const isStaffOrAdmin = (req, res, next) => {
  const role = req.userRole || req.user?.role;
  if (role !== 'admin' && role !== 'staff') {
    return res.status(403).json({ 
      success: false,
      message: 'Access denied. Staff or Admin only.' 
    });
  }
  next();
};

// ===== ✅ EXPORT ALL =====
module.exports = { 
  protect,        // For order routes
  auth,           // For cart routes  
  isAdmin,        // For admin checks
  isStaffOrAdmin  // For staff checks
};