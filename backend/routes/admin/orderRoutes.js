const express = require('express');
const router = express.Router();
const Order = require('../../models/Order');
const { auth, isAdmin } = require('../../middleware/auth');

console.log('✅ Order routes loaded successfully!');

// ============================================
// GET ALL ORDERS
// ============================================
router.get('/', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 GET /api/admin/orders called');
    const orders = await Order.find()
      .populate('customer', 'name email phone')
      .sort({ createdAt: -1 });
    console.log(`✅ Found ${orders.length} orders`);
    res.json(orders);
  } catch (error) {
    console.error('❌ Error fetching orders:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// GET SINGLE ORDER
// ============================================
router.get('/:id', auth, isAdmin, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('customer', 'name email phone');
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    res.json(order);
  } catch (error) {
    console.error('❌ Error fetching order:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// UPDATE ORDER STATUS
// ============================================
router.put('/:id/status', auth, isAdmin, async (req, res) => {
  try {
    console.log(`📡 PUT /api/admin/orders/${req.params.id}/status`);
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ message: 'Status is required' });
    }

    const validStatuses = ['Pending', 'Processing', 'Preparing', 'Out for Delivery', 'Delivered', 'Cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    order.status = status;

    // Update payment status based on order status
    if (status === 'Delivered') {
      order.paymentStatus = 'paid';
    } else if (status === 'Cancelled') {
      order.paymentStatus = 'refunded';
    }

    await order.save();
    console.log(`✅ Order ${order.orderId} status updated to ${status}`);
    res.json({ message: 'Order status updated successfully', order });
  } catch (error) {
    console.error('❌ Error updating order status:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// UPDATE ORDER DETAILS
// ============================================
router.put('/:id', auth, isAdmin, async (req, res) => {
  try {
    const { status, deliveryAddress, deliveryInstructions, notes } = req.body;

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (status) {
      const validStatuses = ['Pending', 'Processing', 'Preparing', 'Out for Delivery', 'Delivered', 'Cancelled'];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({ message: 'Invalid status' });
      }
      order.status = status;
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

    await order.save();
    console.log(`✅ Order ${order.orderId} updated`);
    res.json({ message: 'Order updated successfully', order });
  } catch (error) {
    console.error('❌ Error updating order:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// DELETE ORDER
// ============================================
router.delete('/:id', auth, isAdmin, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    await order.deleteOne();
    console.log(`🗑️ Order ${order.orderId} deleted`);
    res.json({ message: 'Order deleted successfully' });
  } catch (error) {
    console.error('❌ Error deleting order:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// GET ORDER STATS
// ============================================
router.get('/stats/summary', auth, isAdmin, async (req, res) => {
  try {
    const totalOrders = await Order.countDocuments();
    const pendingOrders = await Order.countDocuments({ 
      status: { $in: ['Pending', 'Processing', 'Preparing'] } 
    });
    const deliveredOrders = await Order.countDocuments({ status: 'Delivered' });
    const cancelledOrders = await Order.countDocuments({ status: 'Cancelled' });

    const revenueResult = await Order.aggregate([
      { $match: { status: 'Delivered' } },
      { $group: { _id: null, total: { $sum: '$total' } } }
    ]);
    const totalRevenue = revenueResult.length > 0 ? revenueResult[0].total : 0;

    res.json({
      totalOrders,
      pendingOrders,
      deliveredOrders,
      cancelledOrders,
      totalRevenue
    });
  } catch (error) {
    console.error('❌ Error fetching order stats:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;