const express = require('express');
const router = express.Router();
const User = require('../../models/User');
const { protect, authorize } = require('../../middleware/auth');

console.log('✅ Staff routes loaded successfully!');

// ===== GET ALL STAFF (Admin Only) =====
router.get('/', protect, authorize('admin'), async (req, res) => {
  try {
    console.log('📡 GET /api/admin/staff called');
    const staff = await User.find({
      role: { $in: ['admin', 'manager', 'baker', 'delivery', 'support', 'staff'] }
    }).sort({ createdAt: -1 }).select('-password');
    console.log(`✅ Found ${staff.length} staff members`);
    res.json(staff);
  } catch (error) {
    console.error('❌ Error fetching staff:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ===== CREATE STAFF (Admin Only) =====
router.post('/', protect, authorize('admin'), async (req, res) => {
  try {
    console.log('📡 POST /api/admin/staff called');
    console.log('📝 Request body:', req.body);
    
    const { name, email, phone, role, password, status } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({ 
        message: 'Please provide name, email, password and role' 
      });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already exists' });
    }

    const validRoles = ['admin', 'manager', 'baker', 'delivery', 'support', 'staff'];
    if (!validRoles.includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }

    const permissions = {
      'admin': ['all'],
      'manager': ['orders', 'products', 'customers', 'reports'],
      'baker': ['products'],
      'delivery': ['orders'],
      'support': ['customers'],
      'staff': ['orders', 'profile', 'wishlist']
    };

    const newStaff = new User({
      name,
      email: email.toLowerCase().trim(),
      password,
      phone: phone || '',
      role,
      status: status || 'active',
      permissions: permissions[role] || [],
      joinDate: new Date(),
      lastActive: new Date(),
      emailVerified: true
    });

    await newStaff.save();
    console.log(`✅ Staff "${name}" created successfully!`);
    
    const staffData = await User.findById(newStaff._id).select('-password');
    res.status(201).json(staffData);
  } catch (error) {
    console.error('❌ Error creating staff:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ===== UPDATE STAFF (Admin Only) =====
router.put('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    console.log(`📡 PUT /api/admin/staff/${req.params.id}`);
    const { name, email, phone, role, status } = req.body;

    const staff = await User.findById(req.params.id);
    if (!staff) {
      return res.status(404).json({ message: 'Staff member not found' });
    }

    if (name) staff.name = name;
    if (email) staff.email = email;
    if (phone !== undefined) staff.phone = phone;
    if (role) staff.role = role;
    if (status) staff.status = status;

    staff.lastActive = new Date();
    await staff.save();

    console.log(`✅ Staff "${staff.name}" updated successfully!`);
    const updatedStaff = await User.findById(staff._id).select('-password');
    res.json(updatedStaff);
  } catch (error) {
    console.error('❌ Error updating staff:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ===== TOGGLE STAFF STATUS (Admin Only) =====
router.put('/:id/toggle-status', protect, authorize('admin'), async (req, res) => {
  try {
    console.log(`📡 PUT /api/admin/staff/${req.params.id}/toggle-status`);
    
    const staff = await User.findById(req.params.id);
    if (!staff) {
      return res.status(404).json({ message: 'Staff member not found' });
    }

    const newStatus = staff.status === 'active' ? 'inactive' : 'active';
    staff.status = newStatus;
    staff.lastActive = new Date();
    await staff.save();

    console.log(`✅ Staff "${staff.name}" ${newStatus === 'active' ? 'activated' : 'deactivated'}`);
    res.json({ 
      message: `Staff ${newStatus === 'active' ? 'activated' : 'deactivated'} successfully`,
      staff: await User.findById(staff._id).select('-password')
    });
  } catch (error) {
    console.error('❌ Error toggling staff status:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ===== DELETE STAFF (Admin Only) =====
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    console.log(`🗑️ DELETE /api/admin/staff/${req.params.id}`);
    
    const staff = await User.findById(req.params.id);
    if (!staff) {
      return res.status(404).json({ message: 'Staff member not found' });
    }

    if (staff.role === 'admin') {
      return res.status(403).json({ message: 'Cannot delete admin user' });
    }

    await staff.deleteOne();
    console.log(`✅ Staff "${staff.name}" deleted successfully!`);
    res.json({ message: 'Staff deleted successfully' });
  } catch (error) {
    console.error('❌ Error deleting staff:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ===== GET STAFF STATS (Admin Only) =====
router.get('/stats/summary', protect, authorize('admin'), async (req, res) => {
  try {
    const total = await User.countDocuments({
      role: { $in: ['admin', 'manager', 'baker', 'delivery', 'support', 'staff'] }
    });
    const active = await User.countDocuments({
      role: { $in: ['admin', 'manager', 'baker', 'delivery', 'support', 'staff'] },
      status: 'active'
    });
    const inactive = await User.countDocuments({
      role: { $in: ['admin', 'manager', 'baker', 'delivery', 'support', 'staff'] },
      status: 'inactive'
    });
    const admins = await User.countDocuments({ role: 'admin' });
    const managers = await User.countDocuments({ role: 'manager' });
    const bakers = await User.countDocuments({ role: 'baker' });
    const delivery = await User.countDocuments({ role: 'delivery' });
    const support = await User.countDocuments({ role: 'support' });

    res.json({
      total,
      active,
      inactive,
      admins,
      managers,
      bakers,
      delivery,
      support
    });
  } catch (error) {
    console.error('❌ Error fetching staff stats:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;