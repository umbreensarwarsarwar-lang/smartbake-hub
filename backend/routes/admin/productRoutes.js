// backend/routes/admin/productRoutes.js

const express = require('express');
const router = express.Router();
const Product = require('../../models/Product');
const { auth, isAdmin } = require('../../middleware/auth');

console.log('✅ Product routes loaded successfully!');

// ============================================
// ✅ STATS ROUTES (HAMESHA :id SE PEHLE)
// ============================================

// GET PRODUCT STATS - /stats
router.get('/stats', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 GET /api/admin/products/stats called');
    
    const total = await Product.countDocuments();
    const inStock = await Product.countDocuments({ stock: { $gt: 10 } });
    const lowStock = await Product.countDocuments({ stock: { $gt: 0, $lte: 10 } });
    const outOfStock = await Product.countDocuments({ stock: 0 });
    const categories = await Product.distinct('category');
    
    const stats = {
      success: true,
      data: {
        total,
        active: inStock,
        lowStock,
        outOfStock,
        categories: categories.length
      }
    };
    
    console.log('✅ Stats:', stats.data);
    res.json(stats);
  } catch (error) {
    console.error('❌ Error fetching product stats:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error', 
      error: error.message 
    });
  }
});

// GET PRODUCT STATS SUMMARY - /stats/summary
router.get('/stats/summary', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 GET /api/admin/products/stats/summary called');
    
    const total = await Product.countDocuments();
    const inStock = await Product.countDocuments({ stock: { $gt: 10 } });
    const lowStock = await Product.countDocuments({ stock: { $gt: 0, $lte: 10 } });
    const outOfStock = await Product.countDocuments({ stock: 0 });
    const categories = await Product.distinct('category');
    const topRated = await Product.findOne().sort({ rating: -1 });

    res.json({
      total,
      active: inStock,
      lowStock,
      outOfStock,
      categories: categories.length,
      topRated: topRated || null
    });
  } catch (error) {
    console.error('❌ Error fetching product stats summary:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// GET ALL PRODUCTS
// ============================================
router.get('/', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 GET /api/admin/products called');
    const products = await Product.find().sort({ createdAt: -1 });
    console.log(`✅ Found ${products.length} products`);
    res.json(products);
  } catch (error) {
    console.error('❌ Error fetching products:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// SEARCH PRODUCTS (Yeh bhi :id se pehle)
// ============================================
router.get('/search/:query', auth, isAdmin, async (req, res) => {
  try {
    const query = req.params.query;
    const products = await Product.find({
      $or: [
        { name: { $regex: query, $options: 'i' } },
        { description: { $regex: query, $options: 'i' } },
        { category: { $regex: query, $options: 'i' } }
      ]
    });
    res.json(products);
  } catch (error) {
    console.error('❌ Error searching products:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// ✅ GET SINGLE PRODUCT (Yeh sab ke BAAD)
// ============================================
router.get('/:id', auth, isAdmin, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json(product);
  } catch (error) {
    console.error('❌ Error fetching product:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// CREATE PRODUCT
// ============================================
router.post('/', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 POST /api/admin/products called');
    console.log('📦 Body:', req.body);
    
    const { 
      name, 
      category, 
      price, 
      stock, 
      description, 
      image,
      weight,
      ingredients,
      dietaryInfo,
      discount,
      isFeatured 
    } = req.body;

    // ✅ Check if product already exists
    const existingProduct = await Product.findOne({ name });
    if (existingProduct) {
      console.log(`❌ Product "${name}" already exists`);
      return res.status(400).json({ 
        success: false,
        message: 'Product already exists' 
      });
    }

    // ✅ Create new product
    const newProduct = new Product({
      name,
      category,
      price,
      stock: stock || 0,
      description: description || '',
      image: image || '/images/cakes/default.jpg',
      weight: weight || '',
      ingredients: ingredients || [],
      dietaryInfo: dietaryInfo || [],
      discount: discount || 0,
      isFeatured: isFeatured || false,
      status: stock > 10 ? 'In Stock' : stock > 0 ? 'Low Stock' : 'Out of Stock'
    });

    await newProduct.save();
    console.log(`✅ Product "${name}" created successfully!`);
    res.status(201).json(newProduct);
  } catch (error) {
    console.error('❌ Error creating product:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error', 
      error: error.message 
    });
  }
});

// ============================================
// UPDATE PRODUCT
// ============================================
router.put('/:id', auth, isAdmin, async (req, res) => {
  try {
    console.log(`📡 PUT /api/admin/products/${req.params.id}`);
    const { 
      name, 
      category, 
      price, 
      stock, 
      description, 
      image,
      weight,
      ingredients,
      dietaryInfo,
      discount,
      isFeatured,
      status 
    } = req.body;

    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Update fields
    product.name = name || product.name;
    product.category = category || product.category;
    product.price = price !== undefined ? price : product.price;
    product.stock = stock !== undefined ? stock : product.stock;
    product.description = description || product.description;
    product.image = image || product.image;
    product.weight = weight || product.weight;
    product.ingredients = ingredients || product.ingredients;
    product.dietaryInfo = dietaryInfo || product.dietaryInfo;
    product.discount = discount !== undefined ? discount : product.discount;
    product.isFeatured = isFeatured !== undefined ? isFeatured : product.isFeatured;
    
    // Auto-update status based on stock
    if (status) {
      product.status = status;
    } else if (product.stock > 10) {
      product.status = 'In Stock';
    } else if (product.stock > 0) {
      product.status = 'Low Stock';
    } else {
      product.status = 'Out of Stock';
    }

    await product.save();
    console.log(`✅ Product "${product.name}" updated successfully!`);
    res.json(product);
  } catch (error) {
    console.error('❌ Error updating product:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// UPDATE PRODUCT STOCK ONLY
// ============================================
router.put('/:id/stock', auth, isAdmin, async (req, res) => {
  try {
    console.log(`📡 PUT /api/admin/products/${req.params.id}/stock`);
    const { stock } = req.body;

    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    product.stock = stock;
    
    // Auto-update status based on new stock
    if (product.stock > 10) {
      product.status = 'In Stock';
    } else if (product.stock > 0) {
      product.status = 'Low Stock';
    } else {
      product.status = 'Out of Stock';
    }

    await product.save();
    console.log(`✅ Product "${product.name}" stock updated to ${stock}`);
    res.json({ 
      message: 'Stock updated successfully',
      product: product 
    });
  } catch (error) {
    console.error('❌ Error updating stock:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// DELETE PRODUCT
// ============================================
router.delete('/:id', auth, isAdmin, async (req, res) => {
  try {
    console.log(`🗑️ DELETE /api/admin/products/${req.params.id}`);
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    await product.deleteOne();
    console.log(`✅ Product "${product.name}" deleted successfully!`);
    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    console.error('❌ Error deleting product:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;