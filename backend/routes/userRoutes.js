// backend/routes/userRoutes.js

const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { auth } = require('../middleware/auth');
const bcrypt = require('bcryptjs');

console.log('✅ User routes loaded successfully!');

// ============================================
// GET USER PROFILE
// ============================================
router.get('/profile', auth, async (req, res) => {
  try {
    console.log(`📡 GET /api/user/profile for user: ${req.userId}`);
    const user = await User.findById(req.userId).select('-password');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error('❌ Error fetching profile:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// ============================================
// UPDATE USER PROFILE
// ============================================
router.put('/profile', auth, async (req, res) => {
  try {
    console.log(`📡 PUT /api/user/profile for user: ${req.userId}`);
    const { name, email, phone, address, city, state, zipCode, country } = req.body;
    
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (name) user.name = name;
    if (email) user.email = email;
    if (phone) user.phone = phone;
    if (address) user.address = address;
    if (city) user.city = city;
    if (state) user.state = state;
    if (zipCode) user.zipCode = zipCode;
    if (country) user.country = country;

    await user.save();

    console.log(`✅ Profile updated for user: ${user.email}`);
    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        name: user.name,
        email: user.email,
        phone: user.phone,
        address: user.address,
        city: user.city,
        state: user.state,
        zipCode: user.zipCode,
        country: user.country
      }
    });
  } catch (error) {
    console.error('❌ Error updating profile:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// ============================================
// CHANGE PASSWORD
// ============================================
router.put('/password', auth, async (req, res) => {
  try {
    console.log(`📡 PUT /api/user/password for user: ${req.userId}`);
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Current password and new password are required'
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters long'
      });
    }

    const user = await User.findById(req.userId).select('+password');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();

    console.log(`✅ Password changed for user: ${user.email}`);
    res.json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    console.error('❌ Error changing password:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// ============================================
// GET USER STATS
// ============================================
router.get('/stats', auth, async (req, res) => {
  try {
    console.log(`📡 GET /api/user/stats for user: ${req.userId}`);
    const Order = require('../models/Order');
    
    // Get user to get totalSpent and orderCount
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const totalOrders = await Order.countDocuments({ 
      $or: [
        { userId: req.userId },
        { customer: req.userId }
      ]
    });
    
    const deliveredOrders = await Order.countDocuments({ 
      $or: [
        { userId: req.userId },
        { customer: req.userId }
      ],
      status: 'Delivered' 
    });
    
    const pendingOrders = await Order.countDocuments({ 
      $or: [
        { userId: req.userId },
        { customer: req.userId }
      ],
      status: { $in: ['Pending', 'Processing', 'Preparing'] } 
    });
    
    const cancelledOrders = await Order.countDocuments({ 
      $or: [
        { userId: req.userId },
        { customer: req.userId }
      ],
      status: 'Cancelled' 
    });
    
    const result = await Order.aggregate([
      { 
        $match: { 
          $or: [
            { userId: req.userId },
            { customer: req.userId }
          ],
          status: 'Delivered' 
        } 
      },
      { $group: { _id: null, totalSpent: { $sum: '$total' } } }
    ]);
    const totalSpent = result.length > 0 ? result[0].totalSpent : 0;

    // Calculate average order value
    const averageOrderValue = totalOrders > 0 ? Math.round(totalSpent / totalOrders) : 0;

    res.json({
      success: true,
      data: {
        totalOrders,
        deliveredOrders,
        pendingOrders,
        cancelledOrders,
        totalSpent,
        averageOrderValue
      }
    });
  } catch (error) {
    console.error('❌ Error fetching stats:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// ============================================
// GET USER ORDERS
// ============================================
router.get('/orders', auth, async (req, res) => {
  try {
    console.log(`📡 GET /api/user/orders for user: ${req.userId}`);
    const Order = require('../models/Order');
    
    const orders = await Order.find({ 
      $or: [
        { userId: req.userId },
        { customer: req.userId }
      ]
    })
    .sort({ createdAt: -1 });
    
    res.json({
      success: true,
      data: orders
    });
  } catch (error) {
    console.error('❌ Error fetching orders:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// ============================================
// GET USER ADDRESSES
// ============================================
router.get('/addresses', auth, async (req, res) => {
  try {
    console.log(`📡 GET /api/user/addresses for user: ${req.userId}`);
    const user = await User.findById(req.userId).select('addresses');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    res.json({
      success: true,
      data: user.addresses || []
    });
  } catch (error) {
    console.error('❌ Error fetching addresses:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// ============================================
// UPDATE USER ADDRESSES
// ============================================
router.put('/addresses', auth, async (req, res) => {
  try {
    console.log(`📡 PUT /api/user/addresses for user: ${req.userId}`);
    const { addresses } = req.body;
    
    if (!addresses || !Array.isArray(addresses)) {
      return res.status(400).json({
        success: false,
        message: 'Addresses must be an array'
      });
    }

    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    user.addresses = addresses;
    await user.save();

    console.log(`✅ Addresses updated for user: ${user.email}`);
    res.json({
      success: true,
      message: 'Addresses updated successfully',
      data: user.addresses
    });
  } catch (error) {
    console.error('❌ Error updating addresses:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// ============================================
// ADD SINGLE ADDRESS
// ============================================
router.post('/addresses', auth, async (req, res) => {
  try {
    console.log(`📡 POST /api/user/addresses for user: ${req.userId}`);
    const { label, street, city, state, zipCode, country, phone, instructions, isDefault } = req.body;

    if (!street || !city) {
      return res.status(400).json({
        success: false,
        message: 'Street and city are required'
      });
    }

    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // If this is set as default, remove default from others
    if (isDefault) {
      user.addresses = user.addresses.map(addr => ({
        ...addr,
        isDefault: false
      }));
    }

    // If no default exists and this is the first address, make it default
    const shouldBeDefault = isDefault || user.addresses.length === 0;

    user.addresses.push({
      label: label || 'Home',
      street,
      city,
      state: state || '',
      zipCode: zipCode || '',
      country: country || 'Pakistan',
      phone: phone || '',
      instructions: instructions || '',
      isDefault: shouldBeDefault
    });

    await user.save();

    console.log(`✅ Address added for user: ${user.email}`);
    res.status(201).json({
      success: true,
      message: 'Address added successfully',
      data: user.addresses
    });
  } catch (error) {
    console.error('❌ Error adding address:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// ============================================
// DELETE ADDRESS
// ============================================
router.delete('/addresses/:index', auth, async (req, res) => {
  try {
    console.log(`📡 DELETE /api/user/addresses/${req.params.index} for user: ${req.userId}`);
    const index = parseInt(req.params.index);

    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (index < 0 || index >= user.addresses.length) {
      return res.status(404).json({
        success: false,
        message: 'Address not found'
      });
    }

    // Check if deleting default address
    const isDefault = user.addresses[index].isDefault;

    // Remove address
    user.addresses.splice(index, 1);

    // If default was deleted and there are other addresses, make first one default
    if (isDefault && user.addresses.length > 0) {
      user.addresses[0].isDefault = true;
    }

    await user.save();

    console.log(`✅ Address deleted for user: ${user.email}`);
    res.json({
      success: true,
      message: 'Address deleted successfully',
      data: user.addresses
    });
  } catch (error) {
    console.error('❌ Error deleting address:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// ============================================
// GET PAYMENT METHODS
// ============================================
router.get('/payment-methods', auth, async (req, res) => {
  try {
    console.log(`📡 GET /api/user/payment-methods for user: ${req.userId}`);
    const user = await User.findById(req.userId).select('paymentMethods');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    res.json({
      success: true,
      data: user.paymentMethods || []
    });
  } catch (error) {
    console.error('❌ Error fetching payment methods:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// ============================================
// UPDATE PAYMENT METHODS
// ============================================
router.put('/payment-methods', auth, async (req, res) => {
  try {
    console.log(`📡 PUT /api/user/payment-methods for user: ${req.userId}`);
    const { paymentMethods } = req.body;

    if (!paymentMethods || !Array.isArray(paymentMethods)) {
      return res.status(400).json({
        success: false,
        message: 'Payment methods must be an array'
      });
    }

    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    user.paymentMethods = paymentMethods;
    await user.save();

    console.log(`✅ Payment methods updated for user: ${user.email}`);
    res.json({
      success: true,
      message: 'Payment methods updated successfully',
      data: user.paymentMethods
    });
  } catch (error) {
    console.error('❌ Error updating payment methods:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// ============================================
// ADD PAYMENT METHOD
// ============================================
router.post('/payment-methods', auth, async (req, res) => {
  try {
    console.log(`📡 POST /api/user/payment-methods for user: ${req.userId}`);
    const { type, cardNumber, cardHolder, expiryMonth, expiryYear, easypaisaNumber, jazzcashNumber, bankName, accountNumber, isDefault } = req.body;

    if (!type || !['card', 'easypaisa', 'jazzcash', 'bank'].includes(type)) {
      return res.status(400).json({
        success: false,
        message: 'Valid payment type is required'
      });
    }

    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Validate based on type
    if (type === 'card' && (!cardNumber || !cardHolder || !expiryMonth || !expiryYear)) {
      return res.status(400).json({
        success: false,
        message: 'All card details are required'
      });
    }
    if (type === 'easypaisa' && !easypaisaNumber) {
      return res.status(400).json({
        success: false,
        message: 'EasyPaisa number is required'
      });
    }
    if (type === 'jazzcash' && !jazzcashNumber) {
      return res.status(400).json({
        success: false,
        message: 'JazzCash number is required'
      });
    }
    if (type === 'bank' && (!bankName || !accountNumber)) {
      return res.status(400).json({
        success: false,
        message: 'Bank name and account number are required'
      });
    }

    // If this is set as default, remove default from others
    if (isDefault) {
      user.paymentMethods = user.paymentMethods.map(pm => ({
        ...pm,
        isDefault: false
      }));
    }

    const newPayment = {
      id: Date.now(),
      type,
      cardNumber: cardNumber || '',
      cardHolder: cardHolder || '',
      expiryMonth: expiryMonth || '',
      expiryYear: expiryYear || '',
      easypaisaNumber: easypaisaNumber || '',
      jazzcashNumber: jazzcashNumber || '',
      bankName: bankName || '',
      accountNumber: accountNumber || '',
      isDefault: isDefault || user.paymentMethods.length === 0,
      createdAt: new Date()
    };

    user.paymentMethods.push(newPayment);
    await user.save();

    console.log(`✅ Payment method added for user: ${user.email}`);
    res.status(201).json({
      success: true,
      message: 'Payment method added successfully',
      data: user.paymentMethods
    });
  } catch (error) {
    console.error('❌ Error adding payment method:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// ============================================
// DELETE PAYMENT METHOD
// ============================================
router.delete('/payment-methods/:id', auth, async (req, res) => {
  try {
    console.log(`📡 DELETE /api/user/payment-methods/${req.params.id} for user: ${req.userId}`);
    const paymentId = parseInt(req.params.id);

    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const index = user.paymentMethods.findIndex(pm => pm.id === paymentId);
    if (index === -1) {
      return res.status(404).json({
        success: false,
        message: 'Payment method not found'
      });
    }

    const isDefault = user.paymentMethods[index].isDefault;

    // Remove payment method
    user.paymentMethods.splice(index, 1);

    // If default was deleted and there are other payment methods, make first one default
    if (isDefault && user.paymentMethods.length > 0) {
      user.paymentMethods[0].isDefault = true;
    }

    await user.save();

    console.log(`✅ Payment method deleted for user: ${user.email}`);
    res.json({
      success: true,
      message: 'Payment method deleted successfully',
      data: user.paymentMethods
    });
  } catch (error) {
    console.error('❌ Error deleting payment method:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// ============================================
// SET DEFAULT PAYMENT METHOD
// ============================================
router.put('/payment-methods/:id/default', auth, async (req, res) => {
  try {
    console.log(`📡 PUT /api/user/payment-methods/${req.params.id}/default for user: ${req.userId}`);
    const paymentId = parseInt(req.params.id);

    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const paymentExists = user.paymentMethods.some(pm => pm.id === paymentId);
    if (!paymentExists) {
      return res.status(404).json({
        success: false,
        message: 'Payment method not found'
      });
    }

    user.paymentMethods = user.paymentMethods.map(pm => ({
      ...pm,
      isDefault: pm.id === paymentId
    }));

    await user.save();

    console.log(`✅ Default payment method set for user: ${user.email}`);
    res.json({
      success: true,
      message: 'Default payment method updated successfully',
      data: user.paymentMethods
    });
  } catch (error) {
    console.error('❌ Error setting default payment method:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// ============================================
// GET USER SETTINGS
// ============================================
router.get('/settings', auth, async (req, res) => {
  try {
    console.log(`📡 GET /api/user/settings for user: ${req.userId}`);
    const user = await User.findById(req.userId).select('settings');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    res.json({
      success: true,
      data: user.settings || {
        emailNotifications: true,
        smsNotifications: true,
        promotionalEmails: true,
        orderUpdates: true,
        language: 'en',
        currency: 'PKR'
      }
    });
  } catch (error) {
    console.error('❌ Error fetching settings:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// ============================================
// UPDATE USER SETTINGS
// ============================================
router.put('/settings', auth, async (req, res) => {
  try {
    console.log(`📡 PUT /api/user/settings for user: ${req.userId}`);
    const { emailNotifications, smsNotifications, promotionalEmails, orderUpdates, language, currency } = req.body;

    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (!user.settings) {
      user.settings = {};
    }

    if (emailNotifications !== undefined) user.settings.emailNotifications = emailNotifications;
    if (smsNotifications !== undefined) user.settings.smsNotifications = smsNotifications;
    if (promotionalEmails !== undefined) user.settings.promotionalEmails = promotionalEmails;
    if (orderUpdates !== undefined) user.settings.orderUpdates = orderUpdates;
    if (language !== undefined) user.settings.language = language;
    if (currency !== undefined) user.settings.currency = currency;

    await user.save();

    console.log(`✅ Settings updated for user: ${user.email}`);
    res.json({
      success: true,
      message: 'Settings updated successfully',
      data: user.settings
    });
  } catch (error) {
    console.error('❌ Error updating settings:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// ============================================
// DELETE USER ACCOUNT (Soft Delete)
// ============================================
router.delete('/account', auth, async (req, res) => {
  try {
    console.log(`📡 DELETE /api/user/account for user: ${req.userId}`);
    const { password } = req.body;

    if (!password) {
      return res.status(400).json({
        success: false,
        message: 'Password is required to delete account'
      });
    }

    const user = await User.findById(req.userId).select('+password');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: 'Password is incorrect'
      });
    }

    // Soft delete - set status to inactive
    user.status = 'inactive';
    user.email = `${user.email}_deleted_${Date.now()}`;
    await user.save();

    console.log(`✅ Account deleted for user: ${user.email}`);
    res.json({
      success: true,
      message: 'Account deleted successfully'
    });
  } catch (error) {
    console.error('❌ Error deleting account:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

module.exports = router;