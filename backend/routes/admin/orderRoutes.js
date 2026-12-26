// backend/routes/admin/orderRoutes.js
const express = require('express');
const router = express.Router();
const Order = require('../../models/Order');
const { protect, authorize } = require('../../middleware/auth');

console.log('✅ Admin Order routes loaded successfully!');

// ============================================
// ✅ GET ALL ORDERS (Admin + Staff)
// ============================================
router.get('/', protect, authorize('admin', 'staff'), async (req, res) => {
  try {
    console.log('📡 GET /api/admin/orders called by:', req.user?.role);
    
    const orders = await Order.find()
      .populate('customer', 'name email phone')
      .sort({ createdAt: -1 });
    
    console.log(`✅ Found ${orders.length} orders`);
    res.json(orders);
  } catch (error) {
    console.error('❌ Error fetching orders:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error fetching orders',
      error: error.message 
    });
  }
});

// ============================================
// ✅ GET SINGLE ORDER (Admin + Staff)
// ============================================
router.get('/:id', protect, authorize('admin', 'staff'), async (req, res) => {
  try {
    console.log(`📡 GET /api/admin/orders/${req.params.id}`);
    
    const order = await Order.findById(req.params.id)
      .populate('customer', 'name email phone');
    
    if (!order) {
      return res.status(404).json({ 
        success: false, 
        message: 'Order not found' 
      });
    }
    
    res.json(order);
  } catch (error) {
    console.error('❌ Error fetching order:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error fetching order',
      error: error.message 
    });
  }
});

// ============================================
// ✅ UPDATE ORDER STATUS (Admin + Staff)
// ============================================
router.put('/:id/status', protect, authorize('admin', 'staff'), async (req, res) => {
  try {
    console.log(`📡 PUT /api/admin/orders/${req.params.id}/status`);
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ 
        success: false, 
        message: 'Status is required' 
      });
    }

    const validStatuses = ['Pending', 'Processing', 'Preparing', 'Out for Delivery', 'Delivered', 'Cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ 
        success: false, 
        message: `Invalid status. Must be one of: ${validStatuses.join(', ')}` 
      });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ 
        success: false, 
        message: 'Order not found' 
      });
    }

    order.status = status;

    if (status === 'Delivered') {
      order.paymentStatus = 'paid';
    } else if (status === 'Cancelled') {
      order.paymentStatus = 'refunded';
    }

    order.updatedAt = new Date();
    await order.save();

    console.log(`✅ Order ${order.orderId} status updated to ${status}`);
    res.json({ 
      success: true,
      message: 'Order status updated successfully', 
      data: order 
    });
  } catch (error) {
    console.error('❌ Error updating order status:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error updating order status',
      error: error.message 
    });
  }
});

// ============================================
// ✅ UPDATE ORDER DETAILS (Admin Only)
// ============================================
router.put('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    console.log(`📡 PUT /api/admin/orders/${req.params.id}`);
    const { deliveryAddress, deliveryInstructions, notes } = req.body;

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ 
        success: false, 
        message: 'Order not found' 
      });
    }

    if (deliveryAddress) {
      order.deliveryAddress = { ...order.deliveryAddress, ...deliveryAddress };
    }

    if (deliveryInstructions !== undefined) {
      order.deliveryInstructions = deliveryInstructions;
    }

    if (notes !== undefined) {
      order.notes = notes;
    }

    order.updatedAt = new Date();
    await order.save();

    console.log(`✅ Order ${order.orderId} updated`);
    res.json({ 
      success: true,
      message: 'Order updated successfully', 
      data: order 
    });
  } catch (error) {
    console.error('❌ Error updating order:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error updating order',
      error: error.message 
    });
  }
});

// ============================================
// ✅ DELETE ORDER (Admin Only)
// ============================================
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    console.log(`🗑️ DELETE /api/admin/orders/${req.params.id}`);
    
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ 
        success: false, 
        message: 'Order not found' 
      });
    }

    await order.deleteOne();
    console.log(`🗑️ Order ${order.orderId} deleted`);
    res.json({ 
      success: true,
      message: 'Order deleted successfully' 
    });
  } catch (error) {
    console.error('❌ Error deleting order:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error deleting order',
      error: error.message 
    });
  }
});

// ============================================
// ✅ GET ORDER STATS (Admin + Staff)
// ============================================
router.get('/stats/summary', protect, authorize('admin', 'staff'), async (req, res) => {
  try {
    const [totalOrders, pendingOrders, deliveredOrders, cancelledOrders, revenueResult] = await Promise.all([
      Order.countDocuments(),
      Order.countDocuments({ status: { $in: ['Pending', 'Processing', 'Preparing'] } }),
      Order.countDocuments({ status: 'Delivered' }),
      Order.countDocuments({ status: 'Cancelled' }),
      Order.aggregate([
        { $match: { status: 'Delivered' } },
        { $group: { _id: null, total: { $sum: '$total' } } }
      ])
    ]);

    const totalRevenue = revenueResult.length > 0 ? revenueResult[0].total : 0;

    res.json({
      success: true,
      data: {
        totalOrders,
        pendingOrders,
        deliveredOrders,
        cancelledOrders,
        totalRevenue
      }
    });
  } catch (error) {
    console.error('❌ Error fetching order stats:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error fetching order stats',
      error: error.message 
    });
  }
});

// ============================================
// ✅ GET ORDERS BY STATUS (Admin + Staff)
// ============================================
router.get('/status/:status', protect, authorize('admin', 'staff'), async (req, res) => {
  try {
    const { status } = req.params;
    const validStatuses = ['Pending', 'Processing', 'Preparing', 'Out for Delivery', 'Delivered', 'Cancelled'];
    
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid status' 
      });
    }

    const orders = await Order.find({ status })
      .populate('customer', 'name email phone')
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (error) {
    console.error('❌ Error fetching orders by status:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error fetching orders by status',
      error: error.message 
    });
  }
});

// ============================================
// ✅ SEARCH ORDERS (Admin + Staff)
// ============================================
router.get('/search/:query', protect, authorize('admin', 'staff'), async (req, res) => {
  try {
    const { query } = req.params;
    
    const orders = await Order.find({
      $or: [
        { orderId: { $regex: query, $options: 'i' } },
        { customerName: { $regex: query, $options: 'i' } },
        { customerEmail: { $regex: query, $options: 'i' } },
        { 'deliveryAddress.street': { $regex: query, $options: 'i' } },
        { 'deliveryAddress.city': { $regex: query, $options: 'i' } }
      ]
    })
    .populate('customer', 'name email phone')
    .sort({ createdAt: -1 });

    res.json(orders);
  } catch (error) {
    console.error('❌ Error searching orders:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error searching orders',
      error: error.message 
    });
  }
});

// ============================================
// ✅ GET TODAY'S ORDERS (Admin + Staff)
// ============================================
router.get('/today', protect, authorize('admin', 'staff'), async (req, res) => {
  try {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    const orders = await Order.find({
      createdAt: { $gte: startOfDay, $lte: endOfDay }
    })
    .populate('customer', 'name email phone')
    .sort({ createdAt: -1 });

    res.json(orders);
  } catch (error) {
    console.error('❌ Error fetching today\'s orders:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error fetching today\'s orders',
      error: error.message 
    });
  }
});

module.exports = router;