const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const { auth } = require('../middleware/auth');

console.log('✅ Customer Order routes loaded successfully!');

// ============================================
// GET MY ORDERS (Customer's own orders)
// ============================================
router.get('/', auth, async (req, res) => {
  try {
    console.log('📡 GET /api/orders called for user:', req.userId);
    
    const orders = await Order.find({ 
      userId: req.userId 
    })
    .populate('userId', 'name email')
    .sort({ createdAt: -1 });
    
    console.log(`✅ Found ${orders.length} orders for user`);
    res.json(orders);
  } catch (error) {
    console.error('❌ Error fetching orders:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error', 
      error: error.message 
    });
  }
});

// ============================================
// GET SINGLE ORDER (Customer's own order)
// ============================================
router.get('/:id', auth, async (req, res) => {
  try {
    const order = await Order.findOne({ 
      _id: req.params.id, 
      userId: req.userId 
    });
    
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
      message: 'Server error', 
      error: error.message 
    });
  }
});

// ============================================
// CANCEL ORDER (Customer cancels their own order)
// ============================================
router.put('/:id/cancel', auth, async (req, res) => {
  try {
    console.log(`📡 PUT /api/orders/${req.params.id}/cancel`);
    
    const order = await Order.findOne({ 
      _id: req.params.id, 
      userId: req.userId 
    });
    
    if (!order) {
      return res.status(404).json({ 
        success: false,
        message: 'Order not found' 
      });
    }
    
    // Check if order can be cancelled
    if (order.status === 'Delivered') {
      return res.status(400).json({ 
        success: false,
        message: 'Cannot cancel a delivered order' 
      });
    }
    
    if (order.status === 'Cancelled') {
      return res.status(400).json({ 
        success: false,
        message: 'Order is already cancelled' 
      });
    }
    
    // Update order status
    order.status = 'Cancelled';
    order.paymentStatus = 'refunded';
    order.cancelledAt = new Date();
    order.cancellationReason = req.body.reason || 'Cancelled by customer';
    
    await order.save();
    
    console.log(`✅ Order ${order.orderNumber || order._id} cancelled by customer`);
    res.json({ 
      success: true,
      message: 'Order cancelled successfully', 
      order 
    });
  } catch (error) {
    console.error('❌ Error cancelling order:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error', 
      error: error.message 
    });
  }
});

// ============================================
// TRACK ORDER (Customer tracks their own order)
// ============================================
router.get('/:id/track', auth, async (req, res) => {
  try {
    const order = await Order.findOne({ 
      _id: req.params.id, 
      userId: req.userId 
    });
    
    if (!order) {
      return res.status(404).json({ 
        success: false,
        message: 'Order not found' 
      });
    }
    
    // Generate tracking steps based on order status
    const trackingSteps = getTrackingSteps(order);
    
    res.json({
      success: true,
      data: {
        orderId: order.orderNumber || order._id,
        status: order.status,
        steps: trackingSteps,
        currentStep: getCurrentStepIndex(order.status)
      }
    });
  } catch (error) {
    console.error('❌ Error tracking order:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error', 
      error: error.message 
    });
  }
});

// ============================================
// GET ORDER STATS (Customer's stats)
// ============================================
router.get('/stats/my', auth, async (req, res) => {
  try {
    const totalOrders = await Order.countDocuments({ userId: req.userId });
    const deliveredOrders = await Order.countDocuments({ 
      userId: req.userId, 
      status: 'Delivered' 
    });
    const processingOrders = await Order.countDocuments({ 
      userId: req.userId, 
      status: { $in: ['Processing', 'Preparing', 'Out for Delivery'] } 
    });
    const cancelledOrders = await Order.countDocuments({ 
      userId: req.userId, 
      status: 'Cancelled' 
    });
    
    // Get total spent
    const result = await Order.aggregate([
      { $match: { userId: req.userId, status: 'Delivered' } },
      { $group: { _id: null, totalSpent: { $sum: '$total' } } }
    ]);
    const totalSpent = result.length > 0 ? result[0].totalSpent : 0;
    
    res.json({
      success: true,
      data: {
        total: totalOrders,
        delivered: deliveredOrders,
        processing: processingOrders,
        cancelled: cancelledOrders,
        totalSpent: totalSpent
      }
    });
  } catch (error) {
    console.error('❌ Error fetching order stats:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error', 
      error: error.message 
    });
  }
});

// ============================================
// HELPER: Get tracking steps
// ============================================
function getTrackingSteps(order) {
  const steps = [
    { 
      label: 'Order Placed', 
      completed: true, 
      date: order.createdAt 
    }
  ];
  
  if (order.status === 'Cancelled') {
    steps.push({ 
      label: 'Order Cancelled', 
      completed: true, 
      date: order.cancelledAt || order.updatedAt 
    });
    return steps;
  }
  
  // Add Confirmed step
  steps.push({ 
    label: 'Confirmed', 
    completed: order.status !== 'Processing', 
    date: order.status !== 'Processing' ? order.updatedAt : null 
  });
  
  // Add Preparing step
  steps.push({ 
    label: 'Preparing', 
    completed: ['Preparing', 'Out for Delivery', 'Delivered'].includes(order.status),
    date: null 
  });
  
  // Add Baking step
  steps.push({ 
    label: 'Baking', 
    completed: ['Out for Delivery', 'Delivered'].includes(order.status),
    date: null 
  });
  
  // Add Out for Delivery step
  steps.push({ 
    label: 'Out for Delivery', 
    completed: order.status === 'Delivered',
    date: null 
  });
  
  // Add Delivered step
  steps.push({ 
    label: 'Delivered', 
    completed: order.status === 'Delivered',
    date: order.status === 'Delivered' ? order.updatedAt : null 
  });
  
  return steps;
}

// ============================================
// HELPER: Get current step index
// ============================================
function getCurrentStepIndex(status) {
  const statusOrder = ['Pending', 'Processing', 'Preparing', 'Out for Delivery', 'Delivered'];
  const index = statusOrder.indexOf(status);
  return index === -1 ? 0 : index + 1;
}

// ============================================
// REORDER (Create new order from previous)
// ============================================
router.post('/reorder/:id', auth, async (req, res) => {
  try {
    const previousOrder = await Order.findOne({ 
      _id: req.params.id, 
      userId: req.userId 
    });
    
    if (!previousOrder) {
      return res.status(404).json({ 
        success: false,
        message: 'Order not found' 
      });
    }
    
    // Create new order with same items
    const newOrder = new Order({
      userId: req.userId,
      customerName: previousOrder.customerName,
      customerEmail: previousOrder.customerEmail,
      customerPhone: previousOrder.customerPhone,
      deliveryAddress: previousOrder.deliveryAddress,
      items: previousOrder.items.map(item => ({
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        image: item.image || ''
      })),
      total: previousOrder.total,
      status: 'Pending',
      paymentMethod: previousOrder.paymentMethod,
      paymentStatus: 'pending',
      orderNumber: `SBH-${Date.now().toString().slice(-6)}`,
      deliveryInstructions: previousOrder.deliveryInstructions || '',
      isReorder: true,
      originalOrderId: previousOrder._id
    });
    
    await newOrder.save();
    
    console.log(`✅ Reorder created from order ${previousOrder._id}`);
    res.status(201).json({
      success: true,
      message: 'Reorder placed successfully',
      data: newOrder
    });
  } catch (error) {
    console.error('❌ Error creating reorder:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error', 
      error: error.message 
    });
  }
});

module.exports = router;