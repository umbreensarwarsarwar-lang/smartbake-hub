const express = require('express');
const router = express.Router();
const Wishlist = require('../models/Wishlist');
const Product = require('../models/Product');
const { auth } = require('../middleware/auth');

console.log('✅ Wishlist routes loaded successfully!');

// ===== GET WISHLIST =====
router.get('/', auth, async (req, res) => {
  try {
    let wishlist = await Wishlist.findOne({ userId: req.userId });
    
    if (!wishlist) {
      wishlist = new Wishlist({ userId: req.userId, items: [] });
      await wishlist.save();
    }
    
    res.json({
      success: true,
      data: wishlist
    });
  } catch (error) {
    console.error('❌ Error fetching wishlist:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// ===== ADD TO WISHLIST =====
router.post('/add', auth, async (req, res) => {
  try {
    const { productId } = req.body;
    
    if (!productId) {
      return res.status(400).json({
        success: false,
        message: 'Product ID is required'
      });
    }
    
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }
    
    let wishlist = await Wishlist.findOne({ userId: req.userId });
    if (!wishlist) {
      wishlist = new Wishlist({ userId: req.userId, items: [] });
    }
    
    const exists = wishlist.items.some(item => 
      item.productId.toString() === product._id.toString()
    );
    
    if (exists) {
      return res.status(400).json({
        success: false,
        message: 'Item already in wishlist'
      });
    }
    
    wishlist.items.push({
      productId: product._id,
      name: product.name,
      price: product.price,
      image: product.image || '',
      category: product.category || '',
      rating: product.rating || 0,
      addedAt: new Date()
    });
    wishlist.totalItems = wishlist.items.length;
    await wishlist.save();
    
    res.json({
      success: true,
      message: 'Item added to wishlist successfully',
      data: wishlist
    });
  } catch (error) {
    console.error('❌ Error adding to wishlist:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// ===== REMOVE FROM WISHLIST =====
router.delete('/remove/:productId', auth, async (req, res) => {
  try {
    const { productId } = req.params;
    
    let wishlist = await Wishlist.findOne({ userId: req.userId });
    if (!wishlist) {
      return res.status(404).json({
        success: false,
        message: 'Wishlist not found'
      });
    }
    
    wishlist.items = wishlist.items.filter(item => 
      item.productId.toString() !== productId
    );
    wishlist.totalItems = wishlist.items.length;
    await wishlist.save();
    
    res.json({
      success: true,
      message: 'Item removed from wishlist successfully',
      data: wishlist
    });
  } catch (error) {
    console.error('❌ Error removing from wishlist:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// ===== CHECK IF IN WISHLIST =====
router.get('/check/:productId', auth, async (req, res) => {
  try {
    const { productId } = req.params;
    
    const wishlist = await Wishlist.findOne({ userId: req.userId });
    const exists = wishlist ? wishlist.items.some(item => 
      item.productId.toString() === productId
    ) : false;
    
    res.json({
      success: true,
      data: { exists }
    });
  } catch (error) {
    console.error('❌ Error checking wishlist:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

module.exports = router;