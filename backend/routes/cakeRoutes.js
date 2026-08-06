const express = require('express');
const router = express.Router();
const Cake = require('../models/Cake');
const { auth, isStaffOrAdmin } = require('../middleware/auth');

// ===== GET ALL CAKES =====
router.get('/', async (req, res) => {
  try {
    const cakes = await Cake.find({ isActive: true });
    res.json(cakes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ===== GET SINGLE CAKE =====
router.get('/:id', async (req, res) => {
  try {
    const cake = await Cake.findById(req.params.id);
    if (!cake) {
      return res.status(404).json({ message: 'Cake not found' });
    }
    res.json(cake);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ===== CREATE CAKE (Staff/Admin only) =====
router.post('/', auth, isStaffOrAdmin, async (req, res) => {
  try {
    const cake = new Cake(req.body);
    await cake.save();
    res.status(201).json(cake);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ===== UPDATE CAKE (Staff/Admin only) =====
router.put('/:id', auth, isStaffOrAdmin, async (req, res) => {
  try {
    const cake = await Cake.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    if (!cake) {
      return res.status(404).json({ message: 'Cake not found' });
    }
    res.json(cake);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ===== DELETE CAKE (Staff/Admin only) =====
router.delete('/:id', auth, isStaffOrAdmin, async (req, res) => {
  try {
    const cake = await Cake.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );
    if (!cake) {
      return res.status(404).json({ message: 'Cake not found' });
    }
    res.json({ message: 'Cake deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;