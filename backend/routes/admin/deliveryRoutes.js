const express = require('express');
const router = express.Router();
const Delivery = require('../../models/Delivery');
const User = require('../../models/User');
const { protect, authorize } = require('../../middleware/auth');

console.log('✅ Delivery routes loaded successfully!');

// ============================================
// GET ALL DELIVERIES (Admin + Staff)
// ============================================
router.get('/', protect, authorize('admin', 'staff'), async (req, res) => {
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
// GET SINGLE DELIVERY (Admin + Staff)
// ============================================
router.get('/:id', protect, authorize('admin', 'staff'), async (req, res) => {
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
// CREATE DELIVERY (Admin Only)
// ============================================
router.post('/', protect, authorize('admin'), async (req, res) => {
  try {
    console.log('📡 POST /api/admin/deliveries called');
    const { orderId, customerName, customerPhone, address, items, total, deliveryNotes } = req.body;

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
// ASSIGN DELIVERY PERSON (Admin + Staff)
// ============================================
router.put('/:id/assign', protect, authorize('admin', 'staff'), async (req, res) => {
  try {
    console.log(`📡 PUT /api/admin/deliveries/${req.params.id}/assign`);
    const { deliveryPersonId, deliveryPersonName } = req.body;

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
// UPDATE DELIVERY STATUS (Admin + Staff)
// ============================================
router.put('/:id/status', protect, authorize('admin', 'staff'), async (req, res) => {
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

    const statusFlow = ['pending', 'assigned', 'pickedUp', 'outForDelivery', 'delivered'];
    const currentIndex = statusFlow.indexOf(delivery.status);
    const newIndex = statusFlow.indexOf(status);

    if (status === 'cancelled') {
      if (delivery.status === 'delivered') {
        return res.status(400).json({ message: 'Cannot cancel a delivered delivery' });
      }
    } else if (newIndex <= currentIndex && status !== 'cancelled') {
      return res.status(400).json({ 
        message: `Cannot go back from "${delivery.status}" to "${status}"` 
      });
    }

    delivery.status = status;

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
// GET DELIVERY STATS (Admin + Staff)
// ============================================
router.get('/stats/summary', protect, authorize('admin', 'staff'), async (req, res) => {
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
// GET DELIVERY STAFF (Admin + Staff)
// ============================================
router.get('/staff', protect, authorize('admin', 'staff'), async (req, res) => {
  try {
    console.log('📡 GET /api/admin/deliveries/staff called');
    
    const staff = await User.find({ 
      role: { $in: ['delivery_staff', 'admin'] },
      isActive: true
    }).select('name phone _id email status vehicle');
    
    console.log(`✅ Found ${staff.length} staff members`);
    
    const formattedStaff = staff.map(s => ({
      id: s._id,
      name: s.name || 'Unknown',
      phone: s.phone || 'N/A',
      vehicle: s.vehicle || 'Bike',
      status: s.status || 'available',
      email: s.email || ''
    }));
    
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
    res.json([
      { id: '1', name: 'Ali Ahmed', phone: '+92-300-1111111', vehicle: 'Bike', status: 'available', email: 'ali@smartbake.com' },
      { id: '2', name: 'Usman Khan', phone: '+92-300-2222222', vehicle: 'Car', status: 'available', email: 'usman@smartbake.com' },
      { id: '3', name: 'Farhan Malik', phone: '+92-300-3333333', vehicle: 'Bike', status: 'busy', email: 'farhan@smartbake.com' },
      { id: '4', name: 'Zain Ali', phone: '+92-300-4444444', vehicle: 'Car', status: 'available', email: 'zain@smartbake.com' }
    ]);
  }
});

// ============================================
// DELETE DELIVERY (Admin Only)
// ============================================
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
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
// SEARCH DELIVERIES (Admin + Staff)
// ============================================
router.get('/search/:query', protect, authorize('admin', 'staff'), async (req, res) => {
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
// CREATE DELIVERY FROM ORDER (Admin Only)
// ============================================
router.post('/create-from-order', protect, authorize('admin'), async (req, res) => {
  try {
    console.log('📡 POST /api/admin/deliveries/create-from-order called');
    const { orderId } = req.body;
    
    if (!orderId) {
      return res.status(400).json({ message: 'Order ID is required' });
    }
    
    const existingDelivery = await Delivery.findOne({ orderId });
    if (existingDelivery) {
      return res.status(400).json({ message: 'Delivery already exists for this order' });
    }
    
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
// GET TODAY'S DELIVERIES (Admin + Staff)
// ============================================
router.get('/today', protect, authorize('admin', 'staff'), async (req, res) => {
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
// GET DELIVERY TRACKING HISTORY (Admin + Staff)
// ============================================
router.get('/:id/tracking', protect, authorize('admin', 'staff'), async (req, res) => {
  try {
    const delivery = await Delivery.findById(req.params.id);
    if (!delivery) {
      return res.status(404).json({ message: 'Delivery not found' });
    }
    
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
// BULK ASSIGN DELIVERIES (Admin + Staff)
// ============================================
router.post('/bulk-assign', protect, authorize('admin', 'staff'), async (req, res) => {
  try {
    console.log('📡 POST /api/admin/deliveries/bulk-assign called');
    const { deliveryIds, deliveryPersonId, deliveryPersonName } = req.body;
    
    if (!deliveryIds || !Array.isArray(deliveryIds) || deliveryIds.length === 0) {
      return res.status(400).json({ message: 'No delivery IDs provided' });
    }
    
    if (deliveryPersonId && deliveryPersonId.length !== 24) {
      return res.status(400).json({ message: 'Invalid delivery person ID format' });
    }
    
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
        estimatedDelivery: new Date(Date.now() + 2 * 60 * 60 * 1000)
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