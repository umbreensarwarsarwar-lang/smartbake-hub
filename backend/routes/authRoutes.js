const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { auth } = require('../middleware/auth');

console.log('✅ Auth routes loaded successfully!');

// ============================================
// REGISTER - Create new account
// ============================================
router.post('/register', async (req, res) => {
  try {
    console.log('📡 POST /api/auth/register called');
    const { name, email, password, phone, address } = req.body;

    // ===== VALIDATION =====
    if (!name || !email || !password) {
      return res.status(400).json({ 
        message: 'Please provide name, email and password' 
      });
    }

    if (password.length < 6) {
      return res.status(400).json({ 
        message: 'Password must be at least 6 characters long' 
      });
    }

    // ===== CHECK IF USER EXISTS =====
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ 
        message: 'User already exists with this email' 
      });
    }

    // ===== CREATE NEW USER =====
    const user = new User({
      name,
      email: email.toLowerCase().trim(),
      password,
      phone: phone || '',
      address: address || '',
      role: 'customer', // Default role for registration
      status: 'active',
      emailVerified: true,
      joinDate: new Date(),
      lastActive: new Date()
    });

    await user.save();
    console.log(`✅ New user registered: ${user.email}`);

    // ===== GENERATE TOKEN =====
    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET || 'your_jwt_secret_key_here',
      { expiresIn: '7d' }
    );

    // ===== RETURN RESPONSE =====
    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        status: user.status,
        address: user.address,
        joinDate: user.joinDate
      }
    });
  } catch (error) {
    console.error('❌ Registration error:', error);
    res.status(500).json({ 
      message: 'Server error', 
      error: error.message 
    });
  }
});

// ============================================
// LOGIN - Authenticate user
// ============================================
router.post('/login', async (req, res) => {
  try {
    console.log('📡 POST /api/auth/login called');
    const { email, password } = req.body;

    // ===== VALIDATION =====
    if (!email || !password) {
      return res.status(400).json({ 
        message: 'Please provide email and password' 
      });
    }

    // ===== FIND USER =====
    const user = await User.findOne({ 
      email: email.toLowerCase().trim() 
    }).select('+password');

    if (!user) {
      console.log(`❌ Login failed: User not found - ${email}`);
      return res.status(401).json({ 
        message: 'Invalid email or password' 
      });
    }

    // ===== CHECK PASSWORD =====
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      console.log(`❌ Login failed: Invalid password - ${email}`);
      return res.status(401).json({ 
        message: 'Invalid email or password' 
      });
    }

    // ===== CHECK STATUS =====
    if (user.status === 'blocked') {
      console.log(`❌ Login failed: Account blocked - ${email}`);
      return res.status(403).json({ 
        message: 'Your account has been blocked. Please contact support.' 
      });
    }

    // ===== UPDATE LAST ACTIVE =====
    user.lastActive = new Date();
    await user.save();
    console.log(`✅ User logged in: ${user.email}`);

    // ===== GENERATE TOKEN =====
    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET || 'your_jwt_secret_key_here',
      { expiresIn: '7d' }
    );

    // ===== RETURN RESPONSE =====
    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        status: user.status,
        address: user.address,
        avatar: user.avatar,
        joinDate: user.joinDate,
        lastActive: user.lastActive,
        orderCount: user.orderCount,
        totalSpent: user.totalSpent
      }
    });
  } catch (error) {
    console.error('❌ Login error:', error);
    res.status(500).json({ 
      message: 'Server error', 
      error: error.message 
    });
  }
});

// ============================================
// LOGOUT - (Client side - just for structure)
// ============================================
router.post('/logout', async (req, res) => {
  try {
    console.log('📡 POST /api/auth/logout called');
    // JWT is stateless, logout is handled client-side
    res.json({
      success: true,
      message: 'Logged out successfully'
    });
  } catch (error) {
    console.error('❌ Logout error:', error);
    res.status(500).json({ 
      message: 'Server error', 
      error: error.message 
    });
  }
});

// ============================================
// GET CURRENT USER - Get logged in user info
// ============================================
router.get('/me', auth, async (req, res) => {
  try {
    console.log('📡 GET /api/auth/me called');
    
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ 
        message: 'User not found' 
      });
    }

    res.json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        status: user.status,
        address: user.address,
        avatar: user.avatar,
        joinDate: user.joinDate,
        lastActive: user.lastActive,
        orderCount: user.orderCount,
        totalSpent: user.totalSpent,
        permissions: user.permissions
      }
    });
  } catch (error) {
    console.error('❌ Error fetching user:', error);
    res.status(500).json({ 
      message: 'Server error', 
      error: error.message 
    });
  }
});

// ============================================
// UPDATE PROFILE - Update current user profile
// ============================================
router.put('/profile', auth, async (req, res) => {
  try {
    console.log('📡 PUT /api/auth/profile called');
    const { name, phone, address } = req.body;

    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ 
        message: 'User not found' 
      });
    }

    if (name) user.name = name;
    if (phone !== undefined) user.phone = phone;
    if (address !== undefined) user.address = address;

    user.lastActive = new Date();
    await user.save();

    console.log(`✅ Profile updated for user: ${user.email}`);
    res.json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        status: user.status,
        address: user.address,
        avatar: user.avatar
      }
    });
  } catch (error) {
    console.error('❌ Error updating profile:', error);
    res.status(500).json({ 
      message: 'Server error', 
      error: error.message 
    });
  }
});

// ============================================
// CHANGE PASSWORD - Update user password
// ============================================
router.put('/change-password', auth, async (req, res) => {
  try {
    console.log('📡 PUT /api/auth/change-password called');
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ 
        message: 'Please provide current and new password' 
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ 
        message: 'New password must be at least 6 characters' 
      });
    }

    const user = await User.findById(req.userId).select('+password');
    if (!user) {
      return res.status(404).json({ 
        message: 'User not found' 
      });
    }

    // Verify current password
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({ 
        message: 'Current password is incorrect' 
      });
    }

    // Update password
    user.password = newPassword;
    await user.save();

    console.log(`✅ Password changed for user: ${user.email}`);
    res.json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    console.error('❌ Error changing password:', error);
    res.status(500).json({ 
      message: 'Server error', 
      error: error.message 
    });
  }
});

// ============================================
// FORGOT PASSWORD - Request password reset
// ============================================
router.post('/forgot-password', async (req, res) => {
  try {
    console.log('📡 POST /api/auth/forgot-password called');
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ 
        message: 'Please provide email address' 
      });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(404).json({ 
        message: 'No account found with this email' 
      });
    }

    // Generate reset token
    const resetToken = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET || 'your_jwt_secret_key_here',
      { expiresIn: '1h' }
    );

    user.resetPasswordToken = resetToken;
    user.resetPasswordExpire = Date.now() + 3600000; // 1 hour
    await user.save();

    console.log(`✅ Password reset token generated for: ${user.email}`);

    // In production, send email with reset link
    res.json({
      success: true,
      message: 'Password reset link sent to your email',
      resetToken: resetToken // Only for testing, remove in production
    });
  } catch (error) {
    console.error('❌ Error generating reset token:', error);
    res.status(500).json({ 
      message: 'Server error', 
      error: error.message 
    });
  }
});

// ============================================
// RESET PASSWORD - Reset password with token
// ============================================
router.post('/reset-password', async (req, res) => {
  try {
    console.log('📡 POST /api/auth/reset-password called');
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
      return res.status(400).json({ 
        message: 'Please provide token and new password' 
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ 
        message: 'Password must be at least 6 characters' 
      });
    }

    // Verify token
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET || 'your_jwt_secret_key_here');
    } catch (error) {
      return res.status(400).json({ 
        message: 'Invalid or expired reset token' 
      });
    }

    // Find user with valid token
    const user = await User.findOne({
      _id: decoded.userId,
      resetPasswordToken: token,
      resetPasswordExpire: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({ 
        message: 'Invalid or expired reset token' 
      });
    }

    // Update password
    user.password = newPassword;
    user.resetPasswordToken = null;
    user.resetPasswordExpire = null;
    await user.save();

    console.log(`✅ Password reset successfully for: ${user.email}`);
    res.json({
      success: true,
      message: 'Password reset successfully'
    });
  } catch (error) {
    console.error('❌ Error resetting password:', error);
    res.status(500).json({ 
      message: 'Server error', 
      error: error.message 
    });
  }
});

// ============================================
// VERIFY EMAIL - Verify user email
// ============================================
router.get('/verify-email/:token', async (req, res) => {
  try {
    console.log('📡 GET /api/auth/verify-email called');
    const { token } = req.params;

    if (!token) {
      return res.status(400).json({ 
        message: 'Verification token required' 
      });
    }

    // Verify token
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET || 'your_jwt_secret_key_here');
    } catch (error) {
      return res.status(400).json({ 
        message: 'Invalid or expired verification token' 
      });
    }

    const user = await User.findById(decoded.userId);
    if (!user) {
      return res.status(404).json({ 
        message: 'User not found' 
      });
    }

    user.emailVerified = true;
    await user.save();

    console.log(`✅ Email verified for user: ${user.email}`);
    res.json({
      success: true,
      message: 'Email verified successfully'
    });
  } catch (error) {
    console.error('❌ Error verifying email:', error);
    res.status(500).json({ 
      message: 'Server error', 
      error: error.message 
    });
  }
});

module.exports = router;