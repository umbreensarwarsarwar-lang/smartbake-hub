const express = require('express');
const router = express.Router();
const Coupon = require('../../models/Coupon');
const { auth, isAdmin } = require('../../middleware/auth');

console.log('✅ Coupon routes loaded successfully!');

// ============================================
// GET ALL COUPONS
// ============================================
router.get('/', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 GET /api/admin/coupons called');
    const coupons = await Coupon.find().sort({ createdAt: -1 });
    console.log(`✅ Found ${coupons.length} coupons`);
    res.json(coupons);
  } catch (error) {
    console.error('❌ Error fetching coupons:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// GET SINGLE COUPON
// ============================================
router.get('/:id', auth, isAdmin, async (req, res) => {
  try {
    const coupon = await Coupon.findById(req.params.id);
    if (!coupon) {
      return res.status(404).json({ message: 'Coupon not found' });
    }
    res.json(coupon);
  } catch (error) {
    console.error('❌ Error fetching coupon:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// GET COUPON BY CODE
// ============================================
router.get('/code/:code', auth, isAdmin, async (req, res) => {
  try {
    const coupon = await Coupon.findOne({ 
      code: req.params.code.toUpperCase() 
    });
    if (!coupon) {
      return res.status(404).json({ message: 'Coupon not found' });
    }
    res.json(coupon);
  } catch (error) {
    console.error('❌ Error fetching coupon:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// CREATE COUPON
// ============================================
router.post('/', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 POST /api/admin/coupons called');
    const { 
      code, discountType, discountValue, minOrder, maxDiscount,
      description, startDate, endDate, usageLimit, status,
      applicableCategories, applicableProducts
    } = req.body;

    // Check if coupon already exists
    const existingCoupon = await Coupon.findOne({ 
      code: code.toUpperCase() 
    });
    if (existingCoupon) {
      return res.status(400).json({ message: 'Coupon code already exists' });
    }

    const newCoupon = new Coupon({
      code: code.toUpperCase(),
      discountType: discountType || 'percentage',
      discountValue: parseFloat(discountValue) || 0,
      minOrder: parseFloat(minOrder) || 0,
      maxDiscount: parseFloat(maxDiscount) || 0,
      description: description || '',
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      usageLimit: parseInt(usageLimit) || 0,
      status: status || 'active',
      applicableCategories: applicableCategories || [],
      applicableProducts: applicableProducts || []
    });

    await newCoupon.save();
    console.log(`✅ Coupon "${newCoupon.code}" created successfully!`);
    res.status(201).json(newCoupon);
  } catch (error) {
    console.error('❌ Error creating coupon:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// UPDATE COUPON
// ============================================
router.put('/:id', auth, isAdmin, async (req, res) => {
  try {
    console.log(`📡 PUT /api/admin/coupons/${req.params.id}`);
    const { 
      code, discountType, discountValue, minOrder, maxDiscount,
      description, startDate, endDate, usageLimit, status,
      applicableCategories, applicableProducts
    } = req.body;

    const coupon = await Coupon.findById(req.params.id);
    if (!coupon) {
      return res.status(404).json({ message: 'Coupon not found' });
    }

    // Check if code is being changed and already exists
    if (code && code.toUpperCase() !== coupon.code) {
      const existingCoupon = await Coupon.findOne({ 
        code: code.toUpperCase() 
      });
      if (existingCoupon) {
        return res.status(400).json({ message: 'Coupon code already exists' });
      }
      coupon.code = code.toUpperCase();
    }

    if (discountType) coupon.discountType = discountType;
    if (discountValue !== undefined) coupon.discountValue = parseFloat(discountValue);
    if (minOrder !== undefined) coupon.minOrder = parseFloat(minOrder);
    if (maxDiscount !== undefined) coupon.maxDiscount = parseFloat(maxDiscount);
    if (description !== undefined) coupon.description = description;
    if (startDate) coupon.startDate = new Date(startDate);
    if (endDate) coupon.endDate = new Date(endDate);
    if (usageLimit !== undefined) coupon.usageLimit = parseInt(usageLimit);
    if (status) coupon.status = status;
    if (applicableCategories) coupon.applicableCategories = applicableCategories;
    if (applicableProducts) coupon.applicableProducts = applicableProducts;

    await coupon.save();
    console.log(`✅ Coupon "${coupon.code}" updated successfully!`);
    res.json(coupon);
  } catch (error) {
    console.error('❌ Error updating coupon:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// TOGGLE COUPON STATUS
// ============================================
router.put('/:id/toggle-status', auth, isAdmin, async (req, res) => {
  try {
    console.log(`📡 PUT /api/admin/coupons/${req.params.id}/toggle-status`);
    
    const coupon = await Coupon.findById(req.params.id);
    if (!coupon) {
      return res.status(404).json({ message: 'Coupon not found' });
    }

    const newStatus = coupon.status === 'active' ? 'inactive' : 'active';
    coupon.status = newStatus;
    await coupon.save();

    console.log(`✅ Coupon "${coupon.code}" ${newStatus === 'active' ? 'activated' : 'deactivated'}`);
    res.json({ 
      message: `Coupon ${newStatus === 'active' ? 'activated' : 'deactivated'} successfully`,
      coupon: coupon
    });
  } catch (error) {
    console.error('❌ Error toggling coupon status:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// VALIDATE COUPON
// ============================================
router.get('/validate/:code', auth, isAdmin, async (req, res) => {
  try {
    const coupon = await Coupon.findOne({ 
      code: req.params.code.toUpperCase() 
    });
    
    if (!coupon) {
      return res.status(404).json({ 
        valid: false, 
        message: 'Coupon not found' 
      });
    }

    const isValid = coupon.isValid();
    res.json({
      valid: isValid,
      coupon: isValid ? coupon : null,
      message: isValid ? 'Coupon is valid' : 'Coupon is expired or invalid'
    });
  } catch (error) {
    console.error('❌ Error validating coupon:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// DELETE COUPON
// ============================================
router.delete('/:id', auth, isAdmin, async (req, res) => {
  try {
    console.log(`🗑️ DELETE /api/admin/coupons/${req.params.id}`);
    
    const coupon = await Coupon.findById(req.params.id);
    if (!coupon) {
      return res.status(404).json({ message: 'Coupon not found' });
    }

    await coupon.deleteOne();
    console.log(`✅ Coupon "${coupon.code}" deleted successfully!`);
    res.json({ message: 'Coupon deleted successfully' });
  } catch (error) {
    console.error('❌ Error deleting coupon:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// GET COUPON STATS
// ============================================
router.get('/stats/summary', auth, isAdmin, async (req, res) => {
  try {
    const total = await Coupon.countDocuments();
    const active = await Coupon.countDocuments({ status: 'active' });
    const inactive = await Coupon.countDocuments({ status: 'inactive' });
    const expired = await Coupon.countDocuments({ status: 'expired' });
    
    const savingsResult = await Coupon.aggregate([
      { $group: { 
        _id: null, 
        totalSavings: { 
          $sum: { $multiply: ['$usageCount', '$discountValue'] } 
        } 
      } }
    ]);
    const totalSavings = savingsResult.length > 0 ? savingsResult[0].totalSavings : 0;

    res.json({
      total,
      active,
      inactive,
      expired,
      totalSavings
    });
  } catch (error) {
    console.error('❌ Error fetching coupon stats:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// SEARCH COUPONS
// ============================================
router.get('/search/:query', auth, isAdmin, async (req, res) => {
  try {
    const query = req.params.query;
    const coupons = await Coupon.find({
      $or: [
        { code: { $regex: query, $options: 'i' } },
        { description: { $regex: query, $options: 'i' } }
      ]
    });
    res.json(coupons);
  } catch (error) {
    console.error('❌ Error searching coupons:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;