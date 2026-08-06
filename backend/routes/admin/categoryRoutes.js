const express = require('express');
const router = express.Router();
const Category = require('../../models/Category');
const { auth, isAdmin } = require('../../middleware/auth');

console.log('✅ Category routes loaded successfully!');

// ============================================
// GET ALL CATEGORIES
// ============================================
router.get('/', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 GET /api/admin/categories called');
    const categories = await Category.find().sort({ createdAt: -1 });
    console.log(`✅ Found ${categories.length} categories`);
    res.json(categories);
  } catch (error) {
    console.error('❌ Error fetching categories:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// GET SINGLE CATEGORY
// ============================================
router.get('/:id', auth, isAdmin, async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }
    res.json(category);
  } catch (error) {
    console.error('❌ Error fetching category:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// CREATE CATEGORY
// ============================================
router.post('/', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 POST /api/admin/categories called');
    const { name, description, icon, status, items } = req.body;

    // Check if category already exists
    const existingCategory = await Category.findOne({ name });
    if (existingCategory) {
      return res.status(400).json({ message: 'Category already exists' });
    }

    const newCategory = new Category({
      name,
      description: description || '',
      icon: icon || '📁',
      status: status || 'Active',
      items: items || []
    });

    await newCategory.save();
    console.log(`✅ Category "${name}" created successfully!`);
    res.status(201).json(newCategory);
  } catch (error) {
    console.error('❌ Error creating category:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// UPDATE CATEGORY
// ============================================
router.put('/:id', auth, isAdmin, async (req, res) => {
  try {
    console.log(`📡 PUT /api/admin/categories/${req.params.id}`);
    const { name, description, icon, status, items } = req.body;

    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    category.name = name || category.name;
    category.description = description || category.description;
    category.icon = icon || category.icon;
    category.status = status || category.status;
    
    if (items) {
      category.items = items;
      category.productCount = items.length;
    }

    await category.save();
    console.log(`✅ Category "${category.name}" updated successfully!`);
    res.json(category);
  } catch (error) {
    console.error('❌ Error updating category:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// ADD ITEM TO CATEGORY
// ============================================
router.post('/:id/items', auth, isAdmin, async (req, res) => {
  try {
    const { name, price, image, description, stock } = req.body;

    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    const newItem = {
      name,
      price,
      image: image || '/images/default.jpg',
      description: description || '',
      stock: stock || 0,
      status: stock > 0 ? 'In Stock' : 'Out of Stock'
    };

    category.items.push(newItem);
    category.productCount = category.items.length;
    await category.save();

    console.log(`✅ Item "${name}" added to category "${category.name}"`);
    res.json(category);
  } catch (error) {
    console.error('❌ Error adding item:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// REMOVE ITEM FROM CATEGORY
// ============================================
router.delete('/:categoryId/items/:itemId', auth, isAdmin, async (req, res) => {
  try {
    const category = await Category.findById(req.params.categoryId);
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    const itemIndex = category.items.findIndex(
      item => item._id.toString() === req.params.itemId
    );

    if (itemIndex === -1) {
      return res.status(404).json({ message: 'Item not found' });
    }

    category.items.splice(itemIndex, 1);
    category.productCount = category.items.length;
    await category.save();

    console.log(`🗑️ Item removed from category "${category.name}"`);
    res.json(category);
  } catch (error) {
    console.error('❌ Error removing item:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// DELETE CATEGORY
// ============================================
router.delete('/:id', auth, isAdmin, async (req, res) => {
  try {
    console.log(`🗑️ DELETE /api/admin/categories/${req.params.id}`);
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    await category.deleteOne();
    console.log(`✅ Category "${category.name}" deleted successfully!`);
    res.json({ message: 'Category deleted successfully' });
  } catch (error) {
    console.error('❌ Error deleting category:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// GET CATEGORY STATS
// ============================================
router.get('/stats/summary', auth, isAdmin, async (req, res) => {
  try {
    const total = await Category.countDocuments();
    const active = await Category.countDocuments({ status: 'Active' });
    const inactive = await Category.countDocuments({ status: 'Inactive' });
    
    const result = await Category.aggregate([
      { $group: { _id: null, totalProducts: { $sum: '$productCount' } } }
    ]);
    const totalProducts = result.length > 0 ? result[0].totalProducts : 0;

    res.json({
      total,
      active,
      inactive,
      totalProducts
    });
  } catch (error) {
    console.error('❌ Error fetching category stats:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;