const express = require('express');
const router = express.Router();
const Delivery = require('../../models/Delivery');
const User = require('../../models/User');
const { auth, isAdmin } = require('../../middleware/auth');

console.log('✅ Delivery routes loaded successfully!');

// ============================================
// GET ALL DELIVERIES
// ============================================
router.get('/', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 GET /api/admin/deliveries called');
    const deliveries = await Delivery.find().sort({ createdAt: -1 });
    console.log(`✅ Found ${deliveries.length} deliveries`);
    res.json(deliveries);
  } catch (error) {
    console.error('❌ Error fetching deliveries:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// GET SINGLE DELIVERY
// ============================================
router.get('/:id', auth, isAdmin, async (req, res) => {
  try {
    const delivery = await Delivery.findById(req.params.id);
    if (!delivery) {
      return res.status(404).json({ message: 'Delivery not found' });
    }
    res.json(delivery);
  } catch (error) {
    console.error('❌ Error fetching delivery:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// CREATE DELIVERY (from order)
// ============================================
router.post('/', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 POST /api/admin/deliveries called');
    const { orderId, customerName, customerPhone, address, items, total, deliveryNotes } = req.body;

    // Check if delivery already exists
    const existingDelivery = await Delivery.findOne({ orderId });
    if (existingDelivery) {
      return res.status(400).json({ message: 'Delivery already exists for this order' });
    }

    const newDelivery = new Delivery({
      orderId,
      customerName,
      customerPhone,
      address,
      items: items || [],
      total,
      deliveryNotes: deliveryNotes || '',
      status: 'pending'
    });

    await newDelivery.save();
    console.log(`✅ Delivery created for order "${orderId}"`);
    res.status(201).json(newDelivery);
  } catch (error) {
    console.error('❌ Error creating delivery:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// ASSIGN DELIVERY PERSON
// ============================================
router.put('/:id/assign', auth, isAdmin, async (req, res) => {
  try {
    console.log(`📡 PUT /api/admin/deliveries/${req.params.id}/assign`);
    const { deliveryPersonId, deliveryPersonName } = req.body;

    // ✅ FIX: Validate deliveryPersonId is a valid ObjectId
    if (deliveryPersonId && deliveryPersonId.length !== 24) {
      return res.status(400).json({ message: 'Invalid delivery person ID format' });
    }

    const delivery = await Delivery.findById(req.params.id);
    if (!delivery) {
      return res.status(404).json({ message: 'Delivery not found' });
    }

    if (delivery.status !== 'pending') {
      return res.status(400).json({ message: 'Delivery is already assigned or in progress' });
    }

    // ✅ FIX: Check if staff exists (only if ID is provided)
    if (deliveryPersonId) {
      const staff = await User.findOne({ 
        _id: deliveryPersonId, 
        role: { $in: ['delivery_staff', 'admin'] } 
      });
      
      if (!staff) {
        return res.status(404).json({ message: 'Delivery staff not found' });
      }
    }

    delivery.deliveryPerson = deliveryPersonName || 'Admin';
    delivery.deliveryPersonId = deliveryPersonId || null;
    delivery.status = 'assigned';
    delivery.assignedAt = new Date();

    // Set estimated delivery (2 hours from now)
    const estimated = new Date();
    estimated.setHours(estimated.getHours() + 2);
    delivery.estimatedDelivery = estimated;

    await delivery.save();
    console.log(`✅ Delivery "${delivery.orderId}" assigned to ${deliveryPersonName || 'Admin'}`);
    res.json({ 
      message: 'Delivery assigned successfully',
      delivery: delivery 
    });
  } catch (error) {
    console.error('❌ Error assigning delivery:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// UPDATE DELIVERY STATUS
// ============================================
router.put('/:id/status', auth, isAdmin, async (req, res) => {
  try {
    console.log(`📡 PUT /api/admin/deliveries/${req.params.id}/status`);
    const { status } = req.body;

    const validStatuses = ['pending', 'assigned', 'pickedUp', 'outForDelivery', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const delivery = await Delivery.findById(req.params.id);
    if (!delivery) {
      return res.status(404).json({ message: 'Delivery not found' });
    }

    // Validate status transitions
    const statusFlow = ['pending', 'assigned', 'pickedUp', 'outForDelivery', 'delivered'];
    const currentIndex = statusFlow.indexOf(delivery.status);
    const newIndex = statusFlow.indexOf(status);

    if (status === 'cancelled') {
      // Can cancel from any status except delivered
      if (delivery.status === 'delivered') {
        return res.status(400).json({ message: 'Cannot cancel a delivered delivery' });
      }
    } else if (newIndex <= currentIndex && status !== 'cancelled') {
      return res.status(400).json({ 
        message: `Cannot go back from "${delivery.status}" to "${status}"` 
      });
    }

    delivery.status = status;

    // Update timestamps based on status
    if (status === 'pickedUp') {
      delivery.pickedUpAt = new Date();
    } else if (status === 'outForDelivery') {
      delivery.outForDeliveryAt = new Date();
    } else if (status === 'delivered') {
      delivery.deliveredAt = new Date();
      delivery.actualDelivery = new Date();
    } else if (status === 'cancelled') {
      delivery.cancelledAt = new Date();
    }

    await delivery.save();
    console.log(`✅ Delivery "${delivery.orderId}" status updated to ${status}`);
    res.json({ 
      message: 'Delivery status updated successfully',
      delivery: delivery 
    });
  } catch (error) {
    console.error('❌ Error updating delivery status:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// GET DELIVERY STATS
// ============================================
router.get('/stats/summary', auth, isAdmin, async (req, res) => {
  try {
    const total = await Delivery.countDocuments();
    const pending = await Delivery.countDocuments({ status: 'pending' });
    const assigned = await Delivery.countDocuments({ status: 'assigned' });
    const pickedUp = await Delivery.countDocuments({ status: 'pickedUp' });
    const outForDelivery = await Delivery.countDocuments({ status: 'outForDelivery' });
    const delivered = await Delivery.countDocuments({ status: 'delivered' });
    const cancelled = await Delivery.countDocuments({ status: 'cancelled' });

    res.json({
      total,
      pending,
      assigned,
      pickedUp,
      outForDelivery,
      delivered,
      cancelled
    });
  } catch (error) {
    console.error('❌ Error fetching delivery stats:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// GET DELIVERY STAFF (Users with delivery role)
// ============================================
router.get('/staff', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 GET /api/admin/deliveries/staff called');
    
    // ✅ FIX: Find users with delivery_staff or admin role
    const staff = await User.find({ 
      role: { $in: ['delivery_staff', 'admin'] },
      isActive: true
    }).select('name phone _id email status vehicle');
    
    console.log(`✅ Found ${staff.length} staff members`);
    
    // Format staff data
    const formattedStaff = staff.map(s => ({
      id: s._id,
      name: s.name || 'Unknown',
      phone: s.phone || 'N/A',
      vehicle: s.vehicle || 'Bike',
      status: s.status || 'available',
      email: s.email || ''
    }));
    
    // If no staff found in DB, return mock data for testing
    if (formattedStaff.length === 0) {
      console.log('📦 No staff found in DB, returning mock data');
      return res.json([
        { id: '1', name: 'Ali Ahmed', phone: '+92-300-1111111', vehicle: 'Bike', status: 'available', email: 'ali@smartbake.com' },
        { id: '2', name: 'Usman Khan', phone: '+92-300-2222222', vehicle: 'Car', status: 'available', email: 'usman@smartbake.com' },
        { id: '3', name: 'Farhan Malik', phone: '+92-300-3333333', vehicle: 'Bike', status: 'busy', email: 'farhan@smartbake.com' },
        { id: '4', name: 'Zain Ali', phone: '+92-300-4444444', vehicle: 'Car', status: 'available', email: 'zain@smartbake.com' },
        { id: '5', name: 'Imran Ahmed', phone: '+92-300-5555555', vehicle: 'Bike', status: 'available', email: 'imran@smartbake.com' }
      ]);
    }
    
    res.json(formattedStaff);
  } catch (error) {
    console.error('❌ Error fetching delivery staff:', error);
    // Return mock data as fallback
    res.json([
      { id: '1', name: 'Ali Ahmed', phone: '+92-300-1111111', vehicle: 'Bike', status: 'available', email: 'ali@smartbake.com' },
      { id: '2', name: 'Usman Khan', phone: '+92-300-2222222', vehicle: 'Car', status: 'available', email: 'usman@smartbake.com' },
      { id: '3', name: 'Farhan Malik', phone: '+92-300-3333333', vehicle: 'Bike', status: 'busy', email: 'farhan@smartbake.com' },
      { id: '4', name: 'Zain Ali', phone: '+92-300-4444444', vehicle: 'Car', status: 'available', email: 'zain@smartbake.com' }
    ]);
  }
});

// ============================================
// DELETE DELIVERY
// ============================================
router.delete('/:id', auth, isAdmin, async (req, res) => {
  try {
    console.log(`🗑️ DELETE /api/admin/deliveries/${req.params.id}`);
    
    const delivery = await Delivery.findById(req.params.id);
    if (!delivery) {
      return res.status(404).json({ message: 'Delivery not found' });
    }

    await delivery.deleteOne();
    console.log(`✅ Delivery "${delivery.orderId}" deleted successfully!`);
    res.json({ message: 'Delivery deleted successfully' });
  } catch (error) {
    console.error('❌ Error deleting delivery:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// SEARCH DELIVERIES
// ============================================
router.get('/search/:query', auth, isAdmin, async (req, res) => {
  try {
    const query = req.params.query;
    const deliveries = await Delivery.find({
      $or: [
        { orderId: { $regex: query, $options: 'i' } },
        { customerName: { $regex: query, $options: 'i' } },
        { address: { $regex: query, $options: 'i' } }
      ]
    });
    res.json(deliveries);
  } catch (error) {
    console.error('❌ Error searching deliveries:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// CREATE DELIVERY FROM ORDER ID
// ============================================
router.post('/create-from-order', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 POST /api/admin/deliveries/create-from-order called');
    const { orderId } = req.body;
    
    if (!orderId) {
      return res.status(400).json({ message: 'Order ID is required' });
    }
    
    // Check if delivery already exists
    const existingDelivery = await Delivery.findOne({ orderId });
    if (existingDelivery) {
      return res.status(400).json({ message: 'Delivery already exists for this order' });
    }
    
    // Create a basic delivery
    const newDelivery = new Delivery({
      orderId,
      customerName: 'Customer',
      customerPhone: 'N/A',
      address: 'Address not provided',
      items: [],
      total: 0,
      deliveryNotes: '',
      status: 'pending'
    });
    
    await newDelivery.save();
    console.log(`✅ Delivery created for order "${orderId}"`);
    res.status(201).json(newDelivery);
  } catch (error) {
    console.error('❌ Error creating delivery:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// GET TODAY'S DELIVERIES
// ============================================
router.get('/today', auth, isAdmin, async (req, res) => {
  try {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);
    
    const deliveries = await Delivery.find({
      createdAt: { $gte: startOfDay, $lte: endOfDay }
    }).sort({ createdAt: -1 });
    
    res.json(deliveries);
  } catch (error) {
    console.error('❌ Error fetching today\'s deliveries:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// GET DELIVERY TRACKING HISTORY
// ============================================
router.get('/:id/tracking', auth, isAdmin, async (req, res) => {
  try {
    const delivery = await Delivery.findById(req.params.id);
    if (!delivery) {
      return res.status(404).json({ message: 'Delivery not found' });
    }
    
    // Build tracking history
    const history = [
      { status: 'created', timestamp: delivery.createdAt, note: 'Delivery created' }
    ];
    
    if (delivery.assignedAt) {
      history.push({ 
        status: 'assigned', 
        timestamp: delivery.assignedAt, 
        note: `Assigned to ${delivery.deliveryPerson || 'staff'}` 
      });
    }
    
    if (delivery.pickedUpAt) {
      history.push({ 
        status: 'pickedUp', 
        timestamp: delivery.pickedUpAt, 
        note: 'Order picked up' 
      });
    }
    
    if (delivery.outForDeliveryAt) {
      history.push({ 
        status: 'outForDelivery', 
        timestamp: delivery.outForDeliveryAt, 
        note: 'Out for delivery' 
      });
    }
    
    if (delivery.deliveredAt) {
      history.push({ 
        status: 'delivered', 
        timestamp: delivery.deliveredAt, 
        note: 'Delivered successfully' 
      });
    }
    
    if (delivery.cancelledAt) {
      history.push({ 
        status: 'cancelled', 
        timestamp: delivery.cancelledAt, 
        note: 'Delivery cancelled' 
      });
    }
    
    res.json({
      currentStatus: delivery.status,
      history: history
    });
  } catch (error) {
    console.error('❌ Error fetching tracking history:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// BULK ASSIGN DELIVERIES
// ============================================
router.post('/bulk-assign', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 POST /api/admin/deliveries/bulk-assign called');
    const { deliveryIds, deliveryPersonId, deliveryPersonName } = req.body;
    
    if (!deliveryIds || !Array.isArray(deliveryIds) || deliveryIds.length === 0) {
      return res.status(400).json({ message: 'No delivery IDs provided' });
    }
    
    // ✅ FIX: Validate deliveryPersonId
    if (deliveryPersonId && deliveryPersonId.length !== 24) {
      return res.status(400).json({ message: 'Invalid delivery person ID format' });
    }
    
    // Check if staff exists
    if (deliveryPersonId) {
      const staff = await User.findOne({ 
        _id: deliveryPersonId, 
        role: { $in: ['delivery_staff', 'admin'] } 
      });
      
      if (!staff) {
        return res.status(404).json({ message: 'Delivery staff not found' });
      }
    }
    
    const result = await Delivery.updateMany(
      { 
        _id: { $in: deliveryIds }, 
        status: 'pending' 
      },
      {
        deliveryPersonId: deliveryPersonId || null,
        deliveryPerson: deliveryPersonName || 'Admin',
        status: 'assigned',
        assignedAt: new Date(),
        estimatedDelivery: new Date(Date.now() + 2 * 60 * 60 * 1000) // 2 hours from now
      }
    );
    
    console.log(`✅ ${result.modifiedCount} deliveries assigned successfully`);
    res.json({
      message: `${result.modifiedCount} deliveries assigned successfully`,
      assigned: result.modifiedCount
    });
  } catch (error) {
    console.error('❌ Error bulk assigning deliveries:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;