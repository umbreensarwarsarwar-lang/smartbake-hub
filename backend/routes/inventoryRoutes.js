const express = require('express');
const router = express.Router();
const { auth, isStaffOrAdmin } = require('../middleware/auth');

// ===== GET ALL INVENTORY =====
router.get('/', auth, isStaffOrAdmin, async (req, res) => {
  try {
    // Placeholder - will implement fully later
    res.json({ message: 'Inventory routes coming soon!' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;