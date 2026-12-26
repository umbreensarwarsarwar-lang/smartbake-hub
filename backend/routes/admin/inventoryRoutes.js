const express = require('express');
const router = express.Router();
const Inventory = require('../../models/Inventory');
const { protect, authorize } = require('../../middleware/auth');

console.log('✅ Inventory routes loaded successfully!');

// ============================================
// GET ALL INVENTORY ITEMS
// ============================================
router.get('/', protect, authorize('admin', 'staff'), async (req, res) => {
  try {
    console.log('📡 GET /api/admin/inventory called');
    const items = await Inventory.find().sort({ createdAt: -1 });
    console.log(`✅ Found ${items.length} inventory items`);
    res.json(items);
  } catch (error) {
    console.error('❌ Error fetching inventory:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// GET SINGLE INVENTORY ITEM
// ============================================
router.get('/:id', protect, authorize('admin', 'staff'), async (req, res) => {
  try {
    const item = await Inventory.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }
    res.json(item);
  } catch (error) {
    console.error('❌ Error fetching item:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// CREATE INVENTORY ITEM (Admin Only)
// ============================================
router.post('/', protect, authorize('admin'), async (req, res) => {
  try {
    console.log('📡 POST /api/admin/inventory called');
    const { name, category, quantity, unit, reorderLevel, supplier, cost, location } = req.body;

    // Validate required fields
    if (!name || !category || quantity === undefined || !unit || reorderLevel === undefined) {
      return res.status(400).json({ message: 'Please fill in all required fields' });
    }

    // Check if item already exists
    const existingItem = await Inventory.findOne({ name });
    if (existingItem) {
      return res.status(400).json({ message: 'Item already exists' });
    }

    const newItem = new Inventory({
      name,
      category,
      quantity: parseFloat(quantity) || 0,
      unit,
      reorderLevel: parseFloat(reorderLevel) || 10,
      supplier: supplier || '',
      cost: parseFloat(cost) || 0,
      location: location || ''
    });

    await newItem.save();
    console.log(`✅ Inventory item "${name}" created successfully!`);
    res.status(201).json(newItem);
  } catch (error) {
    console.error('❌ Error creating inventory item:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// UPDATE INVENTORY ITEM (Admin Only)
// ============================================
router.put('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    console.log(`📡 PUT /api/admin/inventory/${req.params.id}`);
    const { name, category, quantity, unit, reorderLevel, supplier, cost, location } = req.body;

    const item = await Inventory.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    if (name) item.name = name;
    if (category) item.category = category;
    if (quantity !== undefined) item.quantity = parseFloat(quantity);
    if (unit) item.unit = unit;
    if (reorderLevel !== undefined) item.reorderLevel = parseFloat(reorderLevel);
    if (supplier !== undefined) item.supplier = supplier;
    if (cost !== undefined) item.cost = parseFloat(cost);
    if (location !== undefined) item.location = location;

    await item.save();
    console.log(`✅ Inventory item "${item.name}" updated successfully!`);
    res.json(item);
  } catch (error) {
    console.error('❌ Error updating inventory item:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// UPDATE STOCK (Add or Remove) - Staff Allowed
// ============================================
router.put('/:id/stock', protect, authorize('admin', 'staff'), async (req, res) => {
  try {
    console.log(`📡 PUT /api/admin/inventory/${req.params.id}/stock`);
    const { action, quantity } = req.body;

    if (!action || quantity === undefined) {
      return res.status(400).json({ message: 'Action and quantity are required' });
    }

    if (!['add', 'remove'].includes(action)) {
      return res.status(400).json({ message: 'Invalid action. Use "add" or "remove"' });
    }

    if (quantity <= 0) {
      return res.status(400).json({ message: 'Quantity must be greater than 0' });
    }

    const item = await Inventory.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    if (action === 'add') {
      item.quantity += parseFloat(quantity);
    } else {
      item.quantity = Math.max(0, item.quantity - parseFloat(quantity));
    }

    await item.save();
    console.log(`✅ Stock updated for "${item.name}" (${action}: ${quantity})`);
    res.json({ 
      message: `Stock ${action}ed successfully`,
      item: item
    });
  } catch (error) {
    console.error('❌ Error updating stock:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// GET LOW STOCK ITEMS (Staff Allowed)
// ============================================
router.get('/low-stock', protect, authorize('admin', 'staff'), async (req, res) => {
  try {
    const items = await Inventory.find({
      $expr: { $lte: ['$quantity', '$reorderLevel'] }
    });
    res.json(items);
  } catch (error) {
    console.error('❌ Error fetching low stock items:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// GET INVENTORY STATS (Staff Allowed)
// ============================================
router.get('/stats/summary', protect, authorize('admin', 'staff'), async (req, res) => {
  try {
    const total = await Inventory.countDocuments();
    const lowStock = await Inventory.countDocuments({
      $expr: { $lte: ['$quantity', '$reorderLevel'] },
      quantity: { $gt: 0 }
    });
    const outOfStock = await Inventory.countDocuments({ quantity: 0 });
    const categories = await Inventory.distinct('category');

    res.json({
      total,
      lowStock,
      outOfStock,
      categories: categories.length
    });
  } catch (error) {
    console.error('❌ Error fetching inventory stats:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// DELETE INVENTORY ITEM (Admin Only)
// ============================================
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    console.log(`🗑️ DELETE /api/admin/inventory/${req.params.id}`);
    
    const item = await Inventory.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    await item.deleteOne();
    console.log(`✅ Inventory item "${item.name}" deleted successfully!`);
    res.json({ message: 'Item deleted successfully' });
  } catch (error) {
    console.error('❌ Error deleting inventory item:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// SEARCH INVENTORY (Staff Allowed)
// ============================================
router.get('/search/:query', protect, authorize('admin', 'staff'), async (req, res) => {
  try {
    const query = req.params.query;
    const items = await Inventory.find({
      $or: [
        { name: { $regex: query, $options: 'i' } },
        { category: { $regex: query, $options: 'i' } },
        { supplier: { $regex: query, $options: 'i' } }
      ]
    });
    res.json(items);
  } catch (error) {
    console.error('❌ Error searching inventory:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;