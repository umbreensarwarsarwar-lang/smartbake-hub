// backend/routes/cartRoutes.js
const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const { protect } = require('../middleware/auth');

console.log('✅ Cart routes loaded successfully!');

// ===== HELPER: Check if ID is valid ObjectId =====
const isValidObjectId = (id) => {
  return mongoose.Types.ObjectId.isValid(id);
};

// ===== HELPER: Find product by various methods =====
const findProduct = async (productId) => {
  let product = null;
  
  if (isValidObjectId(productId)) {
    product = await Product.findById(productId);
  }
  
  if (!product) {
    product = await Product.findOne({ 
      $or: [
        { slug: productId.toString() },
        { name: productId.toString() }
      ]
    });
  }
  
  if (!product && !isNaN(productId)) {
    product = await Product.findOne({ productId: Number(productId) });
  }
  
  return product;
};

// ============================================
// ✅ GET CART - FIXED: REMOVED POPULATE
// ============================================
router.get('/', protect, async (req, res) => {
  try {
    const userId = req.user._id || req.userId;
    
    console.log(`📦 Fetching cart for user: ${userId}`);
    
    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'User ID is required'
      });
    }

    // ✅ Remove .populate() - it's causing the error
    let cart = await Cart.findOne({ userId: userId });
    
    if (!cart) {
      cart = new Cart({ 
        userId: userId, 
        items: [] 
      });
      await cart.save();
      console.log(`✅ New cart created for user: ${userId}`);
    }
    
    // ✅ Calculate total from cart items directly
    let total = 0;
    cart.items.forEach(item => {
      total += item.price * item.quantity;
    });
    cart.total = total;
    cart.totalItems = cart.items.reduce((sum, item) => sum + item.quantity, 0);
    await cart.save();
    
    res.json({
      success: true,
      data: {
        items: cart.items,
        totalItems: cart.totalItems || cart.items.length,
        total: cart.total || 0
      }
    });
  } catch (error) {
    console.error('❌ GET /cart error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching cart',
      error: error.message
    });
  }
});

// ============================================
// ✅ ADD TO CART
// ============================================
router.post('/add', protect, async (req, res) => {
  try {
    const userId = req.user._id || req.userId;
    const { productId, quantity = 1, customization = {} } = req.body;
    
    console.log('📦 Add to cart request:', { 
      productId, 
      quantity, 
      customization, 
      userId 
    });
    
    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'User ID is required'
      });
    }
    
    if (!productId) {
      return res.status(400).json({
        success: false,
        message: 'Product ID is required'
      });
    }
    
    let cart = await Cart.findOne({ userId: userId });
    if (!cart) {
      cart = new Cart({ userId: userId, items: [] });
      await cart.save();
    }
    
    // ✅ HANDLE CUSTOM ITEMS
    const isCustom = productId.toString().startsWith('custom_') || 
                     productId.toString().startsWith('dessertbox_') ||
                     productId.toString().startsWith('premade_');
    
    if (isCustom) {
      console.log('🎨 Custom item detected:', productId);
      
      const existingItem = cart.items.find(
        item => item.productId && item.productId.toString() === productId.toString()
      );
      
      if (existingItem) {
        existingItem.quantity += quantity;
      } else {
        cart.items.push({
          productId: productId,
          name: customization.name || 'Custom Item',
          price: customization.price || 0,
          quantity: quantity,
          image: customization.image || '',
          customization: customization,
          isCustom: true
        });
      }
      
      // Calculate total
      let total = 0;
      for (const item of cart.items) {
        total += item.price * item.quantity;
      }
      cart.total = total;
      cart.totalItems = cart.items.reduce((sum, item) => sum + item.quantity, 0);
      
      await cart.save();
      
      return res.json({
        success: true,
        message: 'Custom item added to cart',
        data: {
          items: cart.items,
          totalItems: cart.totalItems,
          total: cart.total
        }
      });
    }
    
    // ✅ HANDLE REGULAR PRODUCTS
    const product = await findProduct(productId);
    
    if (!product) {
      console.log('❌ Product not found for ID:', productId);
      return res.status(404).json({
        success: false,
        message: `Product not found with ID: ${productId}`
      });
    }
    
    console.log('✅ Product found:', product.name);
    
    // Check stock
    if (product.stock < quantity) {
      return res.status(400).json({
        success: false,
        message: `Insufficient stock. Available: ${product.stock}`
      });
    }
    
    // Check if product already in cart
    const existingItem = cart.items.find(
      item => item.productId && item.productId.toString() === product._id.toString()
    );
    
    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cart.items.push({
        productId: product._id,
        name: product.name,
        price: product.price,
        quantity: quantity,
        image: product.images && product.images.length > 0 ? product.images[0] : '',
        customization: customization || {},
        isCustom: false
      });
    }
    
    // Calculate total
    let total = 0;
    for (const item of cart.items) {
      total += item.price * item.quantity;
    }
    cart.total = total;
    cart.totalItems = cart.items.reduce((sum, item) => sum + item.quantity, 0);
    
    await cart.save();
    
    console.log('✅ Item added to cart successfully');
    
    res.json({
      success: true,
      message: 'Item added to cart successfully',
      data: {
        items: cart.items,
        totalItems: cart.totalItems,
        total: cart.total
      }
    });
  } catch (error) {
    console.error('❌ POST /cart/add error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error adding to cart',
      error: error.message
    });
  }
});

// ============================================
// ✅ UPDATE CART ITEM
// ============================================
router.put('/update/:itemId', protect, async (req, res) => {
  try {
    const userId = req.user._id || req.userId;
    const { itemId } = req.params;
    const { quantity } = req.body;
    
    console.log('📦 Update cart item:', { itemId, quantity, userId });
    
    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'User ID is required'
      });
    }
    
    if (!quantity || quantity < 1) {
      return res.status(400).json({
        success: false,
        message: 'Valid quantity is required (minimum 1)'
      });
    }
    
    const cart = await Cart.findOne({ userId: userId });
    if (!cart) {
      return res.status(404).json({
        success: false,
        message: 'Cart not found'
      });
    }
    
    const item = cart.items.id(itemId);
    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found in cart'
      });
    }
    
    // Check stock for regular products
    if (item.productId && !item.productId.toString().startsWith('custom_') &&
        !item.productId.toString().startsWith('dessertbox_') &&
        !item.productId.toString().startsWith('premade_')) {
      const product = await Product.findById(item.productId);
      if (product && product.stock < quantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock. Available: ${product.stock}`
        });
      }
    }
    
    item.quantity = quantity;
    
    // Calculate total
    let total = 0;
    for (const cartItem of cart.items) {
      total += cartItem.price * cartItem.quantity;
    }
    cart.total = total;
    cart.totalItems = cart.items.reduce((sum, cartItem) => sum + cartItem.quantity, 0);
    
    await cart.save();
    
    console.log('✅ Cart updated successfully');
    
    res.json({
      success: true,
      message: 'Cart updated successfully',
      data: {
        items: cart.items,
        totalItems: cart.totalItems,
        total: cart.total
      }
    });
  } catch (error) {
    console.error('❌ PUT /cart/update error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating cart',
      error: error.message
    });
  }
});

// ============================================
// ✅ REMOVE FROM CART
// ============================================
router.delete('/remove/:itemId', protect, async (req, res) => {
  try {
    const userId = req.user._id || req.userId;
    const { itemId } = req.params;
    
    console.log('📦 Remove from cart:', { itemId, userId });
    
    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'User ID is required'
      });
    }
    
    const cart = await Cart.findOne({ userId: userId });
    if (!cart) {
      return res.status(404).json({
        success: false,
        message: 'Cart not found'
      });
    }
    
    // Remove item
    cart.items = cart.items.filter(item => item._id.toString() !== itemId);
    
    // Calculate total
    let total = 0;
    for (const item of cart.items) {
      total += item.price * item.quantity;
    }
    cart.total = total;
    cart.totalItems = cart.items.reduce((sum, item) => sum + item.quantity, 0);
    
    await cart.save();
    
    console.log('✅ Item removed from cart');
    
    res.json({
      success: true,
      message: 'Item removed from cart successfully',
      data: {
        items: cart.items,
        totalItems: cart.totalItems,
        total: cart.total
      }
    });
  } catch (error) {
    console.error('❌ DELETE /cart/remove error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error removing from cart',
      error: error.message
    });
  }
});

// ============================================
// ✅ CLEAR CART
// ============================================
router.delete('/clear', protect, async (req, res) => {
  try {
    const userId = req.user._id || req.userId;
    
    console.log('📦 Clearing cart for user:', userId);
    
    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'User ID is required'
      });
    }
    
    const cart = await Cart.findOne({ userId: userId });
    if (!cart) {
      return res.status(404).json({
        success: false,
        message: 'Cart not found'
      });
    }
    
    cart.items = [];
    cart.total = 0;
    cart.totalItems = 0;
    await cart.save();
    
    console.log('✅ Cart cleared successfully');
    
    res.json({
      success: true,
      message: 'Cart cleared successfully',
      data: {
        items: [],
        totalItems: 0,
        total: 0
      }
    });
  } catch (error) {
    console.error('❌ DELETE /cart/clear error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error clearing cart',
      error: error.message
    });
  }
});

module.exports = router;