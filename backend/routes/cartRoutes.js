// backend/routes/cartRoutes.js

const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const { auth } = require('../middleware/auth');

console.log('✅ Cart routes loaded successfully!');

// ===== HELPER: Check if ID is valid ObjectId =====
const isValidObjectId = (id) => {
  return mongoose.Types.ObjectId.isValid(id);
};

// ===== HELPER: Find product by various methods =====
const findProduct = async (productId) => {
  let product = null;
  
  // Method 1: Try as ObjectId
  if (isValidObjectId(productId)) {
    product = await Product.findById(productId);
  }
  
  // Method 2: Try as slug or name
  if (!product) {
    product = await Product.findOne({ 
      $or: [
        { slug: productId.toString() },
        { name: productId.toString() }
      ]
    });
  }
  
  // Method 3: Try as numeric ID
  if (!product && !isNaN(productId)) {
    product = await Product.findOne({ productId: Number(productId) });
  }
  
  return product;
};

// ============================================
// ✅ GET CART
// ============================================
router.get('/', auth, async (req, res) => {
  try {
    console.log('📦 Fetching cart for user:', req.userId);
    
    let cart = await Cart.findOne({ user: req.userId })
      .populate('items.product', 'name price images stock description');
    
    if (!cart) {
      cart = await Cart.create({ 
        user: req.userId, 
        items: [] 
      });
    }
    
    // Calculate subtotal
    let subtotal = 0;
    cart.items.forEach(item => {
      if (item.product) {
        subtotal += item.product.price * item.quantity;
      }
    });
    cart.subtotal = subtotal;
    await cart.save();
    
    res.json({
      success: true,
      data: {
        items: cart.items,
        totalItems: cart.totalItems || cart.items.length,
        subtotal: cart.subtotal || 0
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
// ✅ ADD TO CART - COMPLETE FIXED VERSION
// ============================================
router.post('/add', auth, async (req, res) => {
  try {
    const { productId, quantity = 1, customizations = {} } = req.body;
    
    console.log('📦 Add to cart request:', { 
      productId, 
      quantity, 
      customizations, 
      userId: req.userId 
    });
    
    // ✅ VALIDATE: Check if productId exists
    if (!productId) {
      return res.status(400).json({
        success: false,
        message: 'Product ID is required'
      });
    }
    
    let cart = await Cart.findOne({ user: req.userId });
    if (!cart) {
      cart = await Cart.create({ 
        user: req.userId, 
        items: [] 
      });
    }
    
    // ✅ HANDLE CUSTOM ITEMS (dessert boxes, custom cakes)
    const isCustom = productId.toString().startsWith('custom_') || 
                     productId.toString().startsWith('dessertbox_') ||
                     productId.toString().startsWith('premade_');
    
    if (isCustom) {
      console.log('🎨 Custom item detected:', productId);
      
      // Check if this item already exists in cart
      const existingItem = cart.items.find(
        item => item.product.toString() === productId.toString()
      );
      
      if (existingItem) {
        existingItem.quantity += quantity;
      } else {
        cart.items.push({
          product: productId,
          quantity,
          customizations: customizations || {}
        });
      }
      
      // Calculate subtotal
      let subtotal = 0;
      for (const item of cart.items) {
        // For custom items, use the price from customizations
        if (item.product.toString().startsWith('custom_') || 
            item.product.toString().startsWith('dessertbox_') ||
            item.product.toString().startsWith('premade_')) {
          subtotal += (customizations.price || 0) * item.quantity;
        } else {
          const prod = await Product.findById(item.product);
          if (prod) {
            subtotal += prod.price * item.quantity;
          }
        }
      }
      cart.subtotal = subtotal;
      
      await cart.save();
      await cart.populate('items.product', 'name price images stock');
      
      return res.json({
        success: true,
        message: 'Custom item added to cart',
        data: {
          items: cart.items,
          totalItems: cart.items.length,
          subtotal: cart.subtotal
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
      item => item.product.toString() === product._id.toString()
    );
    
    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cart.items.push({
        product: product._id,
        quantity,
        customizations: customizations || {}
      });
    }
    
    // Calculate subtotal
    let subtotal = 0;
    for (const item of cart.items) {
      const prod = await Product.findById(item.product);
      if (prod) {
        subtotal += prod.price * item.quantity;
      }
    }
    cart.subtotal = subtotal;
    
    await cart.save();
    await cart.populate('items.product', 'name price images stock');
    
    console.log('✅ Item added to cart successfully');
    
    res.json({
      success: true,
      message: 'Item added to cart successfully',
      data: {
        items: cart.items,
        totalItems: cart.items.length,
        subtotal: cart.subtotal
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
router.put('/update/:itemId', auth, async (req, res) => {
  try {
    const { itemId } = req.params;
    const { quantity } = req.body;
    
    console.log('📦 Update cart item:', { itemId, quantity, userId: req.userId });
    
    if (!quantity || quantity < 1) {
      return res.status(400).json({
        success: false,
        message: 'Valid quantity is required (minimum 1)'
      });
    }
    
    const cart = await Cart.findOne({ user: req.userId });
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
    if (!item.product.toString().startsWith('custom_') &&
        !item.product.toString().startsWith('dessertbox_') &&
        !item.product.toString().startsWith('premade_')) {
      const product = await Product.findById(item.product);
      if (product && product.stock < quantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock. Available: ${product.stock}`
        });
      }
    }
    
    item.quantity = quantity;
    
    // Calculate subtotal
    let subtotal = 0;
    for (const cartItem of cart.items) {
      const prod = await Product.findById(cartItem.product);
      if (prod) {
        subtotal += prod.price * cartItem.quantity;
      }
    }
    cart.subtotal = subtotal;
    
    await cart.save();
    await cart.populate('items.product', 'name price images stock');
    
    console.log('✅ Cart updated successfully');
    
    res.json({
      success: true,
      message: 'Cart updated successfully',
      data: {
        items: cart.items,
        totalItems: cart.items.length,
        subtotal: cart.subtotal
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
router.delete('/remove/:itemId', auth, async (req, res) => {
  try {
    const { itemId } = req.params;
    
    console.log('📦 Remove from cart:', { itemId, userId: req.userId });
    
    const cart = await Cart.findOne({ user: req.userId });
    if (!cart) {
      return res.status(404).json({
        success: false,
        message: 'Cart not found'
      });
    }
    
    cart.items.pull(itemId);
    
    // Calculate subtotal
    let subtotal = 0;
    for (const item of cart.items) {
      const prod = await Product.findById(item.product);
      if (prod) {
        subtotal += prod.price * item.quantity;
      }
    }
    cart.subtotal = subtotal;
    
    await cart.save();
    await cart.populate('items.product', 'name price images stock');
    
    console.log('✅ Item removed from cart');
    
    res.json({
      success: true,
      message: 'Item removed from cart successfully',
      data: {
        items: cart.items,
        totalItems: cart.items.length,
        subtotal: cart.subtotal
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
router.delete('/clear', auth, async (req, res) => {
  try {
    console.log('📦 Clearing cart for user:', req.userId);
    
    const cart = await Cart.findOne({ user: req.userId });
    if (!cart) {
      return res.status(404).json({
        success: false,
        message: 'Cart not found'
      });
    }
    
    cart.items = [];
    cart.subtotal = 0;
    await cart.save();
    
    console.log('✅ Cart cleared successfully');
    
    res.json({
      success: true,
      message: 'Cart cleared successfully',
      data: {
        items: [],
        totalItems: 0,
        subtotal: 0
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