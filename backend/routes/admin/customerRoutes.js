const express = require('express');
const router = express.Router();
const User = require('../../models/User');
const { auth, isAdmin } = require('../../middleware/auth');

console.log('✅ Customer routes loaded successfully!');

// ===== GET ALL CUSTOMERS =====
router.get('/', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 GET /api/admin/customers called');
    const customers = await User.find({ role: 'customer' })
      .sort({ createdAt: -1 })
      .select('-password');
    console.log(`✅ Found ${customers.length} customers`);
    res.json(customers);
  } catch (error) {
    console.error('❌ Error fetching customers:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ===== GET SINGLE CUSTOMER =====
router.get('/:id', auth, isAdmin, async (req, res) => {
  try {
    const customer = await User.findById(req.params.id).select('-password');
    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' });
    }
    res.json(customer);
  } catch (error) {
    console.error('❌ Error fetching customer:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ===== UPDATE CUSTOMER =====
router.put('/:id', auth, isAdmin, async (req, res) => {
  try {
    console.log(`📡 PUT /api/admin/customers/${req.params.id}`);
    const { name, email, phone, status, address } = req.body;

    const customer = await User.findById(req.params.id);
    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' });
    }

    if (name) customer.name = name;
    if (email) customer.email = email;
    if (phone !== undefined) customer.phone = phone;
    if (status) customer.status = status;
    if (address !== undefined) customer.address = address;

    await customer.save();
    console.log(`✅ Customer "${customer.name}" updated successfully!`);
    
    const updatedCustomer = await User.findById(req.params.id).select('-password');
    res.json(updatedCustomer);
  } catch (error) {
    console.error('❌ Error updating customer:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ===== TOGGLE CUSTOMER STATUS =====
router.put('/:id/toggle-status', auth, isAdmin, async (req, res) => {
  try {
    console.log(`📡 PUT /api/admin/customers/${req.params.id}/toggle-status`);
    
    const customer = await User.findById(req.params.id);
    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' });
    }

    const newStatus = customer.status === 'blocked' ? 'active' : 'blocked';
    customer.status = newStatus;
    await customer.save();

    console.log(`✅ Customer "${customer.name}" ${newStatus === 'active' ? 'unblocked' : 'blocked'}`);
    res.json({ 
      message: `Customer ${newStatus === 'active' ? 'unblocked' : 'blocked'} successfully`,
      customer: await User.findById(req.params.id).select('-password')
    });
  } catch (error) {
    console.error('❌ Error toggling customer status:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ===== DELETE CUSTOMER =====
router.delete('/:id', auth, isAdmin, async (req, res) => {
  try {
    console.log(`🗑️ DELETE /api/admin/customers/${req.params.id}`);
    
    const customer = await User.findById(req.params.id);
    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' });
    }

    await customer.deleteOne();
    console.log(`✅ Customer "${customer.name}" deleted successfully!`);
    res.json({ message: 'Customer deleted successfully' });
  } catch (error) {
    console.error('❌ Error deleting customer:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ===== GET CUSTOMER STATS =====
router.get('/stats/summary', auth, isAdmin, async (req, res) => {
  try {
    const total = await User.countDocuments({ role: 'customer' });
    const active = await User.countDocuments({ role: 'customer', status: 'active' });
    const inactive = await User.countDocuments({ role: 'customer', status: 'inactive' });
    const blocked = await User.countDocuments({ role: 'customer', status: 'blocked' });

    res.json({
      total,
      active,
      inactive,
      blocked
    });
  } catch (error) {
    console.error('❌ Error fetching customer stats:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ===== ✅ MAKE SURE THIS EXPORT EXISTS =====
module.exports = router;  // ← THIS MUST BE AT THE END!