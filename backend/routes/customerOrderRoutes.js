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
    
    // ✅ Try both customer and userId fields
    const orders = await Order.find({ 
      $or: [
        { customer: req.userId },
        { userId: req.userId }
      ]
    })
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
    console.log(`📡 GET /api/orders/${req.params.id}`);
    
    const order = await Order.findOne({ 
      _id: req.params.id,
      $or: [
        { customer: req.userId },
        { userId: req.userId }
      ]
    });
    
    if (!order) {
      return res.status(404).json({ 
        success: false,
        message: 'Order not found' 
      });
    }
    
    res.json({
      success: true,
      data: order
    });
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
      $or: [
        { customer: req.userId },
        { userId: req.userId }
      ]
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
    
    order.status = 'Cancelled';
    order.paymentStatus = 'refunded';
    order.cancelledAt = new Date();
    order.cancellationReason = req.body.reason || 'Cancelled by customer';
    
    await order.save();
    
    console.log(`✅ Order ${order.orderId || order._id} cancelled by customer`);
    res.json({ 
      success: true,
      message: 'Order cancelled successfully', 
      data: order 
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
    console.log(`📍 GET /api/orders/${req.params.id}/track`);
    
    const order = await Order.findOne({ 
      _id: req.params.id,
      $or: [
        { customer: req.userId },
        { userId: req.userId }
      ]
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
        orderId: order.orderId || order._id,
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
    const totalOrders = await Order.countDocuments({ 
      $or: [
        { customer: req.userId },
        { userId: req.userId }
      ]
    });
    const deliveredOrders = await Order.countDocuments({ 
      $or: [
        { customer: req.userId },
        { userId: req.userId }
      ],
      status: 'Delivered' 
    });
    const processingOrders = await Order.countDocuments({ 
      $or: [
        { customer: req.userId },
        { userId: req.userId }
      ],
      status: { $in: ['Processing', 'Preparing', 'Out for Delivery'] } 
    });
    const cancelledOrders = await Order.countDocuments({ 
      $or: [
        { customer: req.userId },
        { userId: req.userId }
      ],
      status: 'Cancelled' 
    });
    
    const result = await Order.aggregate([
      { 
        $match: { 
          $or: [
            { customer: req.userId },
            { userId: req.userId }
          ],
          status: 'Delivered' 
        } 
      },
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
// REORDER (Create new order from previous)
// ============================================
router.post('/reorder/:id', auth, async (req, res) => {
  try {
    console.log(`🔄 POST /api/orders/reorder/${req.params.id}`);
    
    const previousOrder = await Order.findOne({ 
      _id: req.params.id,
      $or: [
        { customer: req.userId },
        { userId: req.userId }
      ]
    });
    
    if (!previousOrder) {
      return res.status(404).json({ 
        success: false,
        message: 'Order not found' 
      });
    }
    
    const newOrder = new Order({
      customer: req.userId,
      userId: req.userId, // ✅ Add both fields
      customerName: previousOrder.customerName || 'Customer',
      customerEmail: previousOrder.customerEmail || 'customer@email.com',
      customerPhone: previousOrder.customerPhone || 'N/A',
      deliveryAddress: previousOrder.deliveryAddress || '123 Street, Lahore',
      items: previousOrder.items.map(item => ({
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        image: item.image || ''
      })),
      subtotal: previousOrder.subtotal || previousOrder.total || 0,
      total: previousOrder.total || 0,
      status: 'Pending',
      paymentMethod: previousOrder.paymentMethod || 'cashOnDelivery',
      paymentStatus: 'pending',
      isReorder: true,
      originalOrderId: previousOrder._id
    });
    
    await newOrder.save();
    
    console.log(`✅ Reorder created from order ${previousOrder.orderId || previousOrder._id}`);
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

// ============================================
// CREATE ORDER (Place new order)
// ============================================
router.post('/', auth, async (req, res) => {
  try {
    console.log('📡 POST /api/orders called');
    const { items, total, deliveryAddress, paymentMethod, specialInstructions } = req.body;
    
    if (!items || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Items are required'
      });
    }
    
    // Get user details
    const User = require('../models/User');
    const user = await User.findById(req.userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    // Calculate subtotal
    const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = Math.round(subtotal * 0.05);
    const deliveryFee = subtotal > 1000 ? 0 : 150;
    
    const newOrder = new Order({
      customer: req.userId,
      userId: req.userId, // ✅ Add both fields
      customerName: user.name || 'Customer',
      customerEmail: user.email || 'customer@email.com',
      customerPhone: user.phone || 'N/A',
      items: items.map(item => ({
        name: item.name,
        price: item.price,
        quantity: item.quantity || 1,
        image: item.image || ''
      })),
      subtotal: subtotal,
      tax: tax,
      deliveryFee: deliveryFee,
      total: total || subtotal + tax + deliveryFee,
      deliveryAddress: deliveryAddress || '123 Street, Lahore',
      paymentMethod: paymentMethod || 'cashOnDelivery',
      paymentStatus: 'pending',
      status: 'Pending',
      specialInstructions: specialInstructions || ''
    });
    
    await newOrder.save();
    
    console.log(`✅ Order ${newOrder.orderId || newOrder._id} created successfully`);
    res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      data: newOrder
    });
  } catch (error) {
    console.error('❌ Error creating order:', error);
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
  
  steps.push({ 
    label: 'Confirmed', 
    completed: order.status !== 'Processing' && order.status !== 'Pending', 
    date: order.status !== 'Processing' && order.status !== 'Pending' ? order.updatedAt : null 
  });
  
  steps.push({ 
    label: 'Preparing', 
    completed: ['Preparing', 'Out for Delivery', 'Delivered'].includes(order.status),
    date: null 
  });
  
  steps.push({ 
    label: 'Baking', 
    completed: ['Out for Delivery', 'Delivered'].includes(order.status),
    date: null 
  });
  
  steps.push({ 
    label: 'Decorating', 
    completed: ['Out for Delivery', 'Delivered'].includes(order.status),
    date: null 
  });
  
  steps.push({ 
    label: 'Packaging', 
    completed: ['Out for Delivery', 'Delivered'].includes(order.status),
    date: null 
  });
  
  steps.push({ 
    label: 'Out for Delivery', 
    completed: order.status === 'Delivered',
    date: null 
  });
  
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

module.exports = router;