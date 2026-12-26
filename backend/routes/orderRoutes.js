// backend/routes/orderRoutes.js

const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const { protect } = require('../middleware/auth');

console.log('✅ Order routes loaded successfully!');

// ============================================
// ✅ CREATE ORDER
// ============================================
router.post('/', protect, async (req, res) => {
  try {
    console.log('📦 Creating order for user:', req.user.id);
    console.log('📦 Order data received:', JSON.stringify(req.body, null, 2));

    const {
      customerName,
      customerEmail,
      customerPhone,
      items,
      subtotal,
      tax,
      deliveryFee,
      discount,
      couponCode,
      total,
      deliveryAddress,
      deliveryInstructions,
      paymentMethod,
      notes,
      deliveryDate,
      deliveryTime,
      isCustomOrder,
      customDetails
    } = req.body;

    // ✅ Validate required fields
    if (!customerName) {
      return res.status(400).json({ 
        success: false, 
        message: 'customerName is required' 
      });
    }
    if (!customerEmail) {
      return res.status(400).json({ 
        success: false, 
        message: 'customerEmail is required' 
      });
    }
    if (!subtotal) {
      return res.status(400).json({ 
        success: false, 
        message: 'subtotal is required' 
      });
    }
    if (!total) {
      return res.status(400).json({ 
        success: false, 
        message: 'total is required' 
      });
    }
    if (!items || items.length === 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'At least one item is required' 
      });
    }
    if (!deliveryAddress || !deliveryAddress.street) {
      return res.status(400).json({ 
        success: false, 
        message: 'Delivery address is required' 
      });
    }

    // ✅ Create order
    const orderData = {
      customer: req.user.id,
      customerName: customerName,
      customerEmail: customerEmail,
      customerPhone: customerPhone || '',
      userId: req.user.id,
      
      items: items.map(item => ({
        name: item.name || 'Product',
        quantity: item.quantity || 1,
        price: item.price || 0,
        image: item.image || '',
        isCustom: item.isCustom || false,
        customDetails: item.customDetails || ''
      })),
      
      subtotal: subtotal,
      tax: tax || 0,
      deliveryFee: deliveryFee || 0,
      discount: discount || 0,
      couponCode: couponCode || '',
      total: total,
      
      status: 'Pending',
      
      deliveryAddress: {
        street: deliveryAddress.street,
        city: deliveryAddress.city || 'Lahore',
        state: deliveryAddress.state || 'Punjab',
        zipCode: deliveryAddress.zipCode || '54000',
        country: deliveryAddress.country || 'Pakistan'
      },
      deliveryInstructions: deliveryInstructions || '',
      estimatedDelivery: null,
      
      paymentMethod: paymentMethod || 'cashOnDelivery',
      paymentStatus: 'pending',
      
      notes: notes || '',
      isCustomOrder: isCustomOrder || false,
      customDetails: customDetails || '',
      
      deliveryDate: deliveryDate || '',
      deliveryTime: deliveryTime || 'ASAP'
    };

    console.log('📦 Final order data:', JSON.stringify(orderData, null, 2));

    const order = new Order(orderData);
    await order.save();

    console.log('✅ Order created:', order.orderId);

    res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      order: {
        orderId: order.orderId,
        _id: order._id,
        total: order.total,
        status: order.status,
        createdAt: order.createdAt
      }
    });

  } catch (error) {
    console.error('❌ Order creation error:', error);
    
    if (error.name === 'ValidationError') {
      const errors = {};
      Object.keys(error.errors).forEach(key => {
        errors[key] = error.errors[key].message;
      });
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors
      });
    }
    
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Duplicate order detected. Please try again.'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Server error creating order',
      error: error.message
    });
  }
});

// ============================================
// ✅ GET ALL ORDERS (Customer)
// ============================================
router.get('/', protect, async (req, res) => {
  try {
    console.log('📦 Fetching orders for user:', req.user.id);
    
    const orders = await Order.find({ customer: req.user.id })
      .sort({ createdAt: -1 })
      .limit(50);

    console.log(`✅ Found ${orders.length} orders`);

    res.json({
      success: true,
      count: orders.length,
      data: orders
    });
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
// ✅ GET ORDER BY ID (Customer)
// ============================================
router.get('/:id', protect, async (req, res) => {
  try {
    console.log('📦 Fetching order:', req.params.id);
    
    const order = await Order.findOne({ 
      _id: req.params.id,
      customer: req.user.id 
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
      message: 'Server error fetching order',
      error: error.message
    });
  }
});

// ============================================
// ✅ TRACK ORDER
// ============================================
router.get('/:id/track', protect, async (req, res) => {
  try {
    console.log('📍 Tracking order:', req.params.id);
    
    const order = await Order.findOne({ 
      _id: req.params.id,
      customer: req.user.id 
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // ✅ Get tracking steps based on order status
    const statusOrder = ['Pending', 'Processing', 'Preparing', 'Out for Delivery', 'Delivered'];
    const currentIndex = statusOrder.indexOf(order.status);
    
    const trackingSteps = [
      { label: 'Order Placed', completed: true, date: order.createdAt },
      { label: 'Confirmed', completed: currentIndex >= 1, date: currentIndex >= 1 ? order.updatedAt : null },
      { label: 'Preparing', completed: currentIndex >= 2, date: currentIndex >= 2 ? order.updatedAt : null },
      { label: 'Out for Delivery', completed: currentIndex >= 3, date: currentIndex >= 3 ? order.updatedAt : null },
      { label: 'Delivered', completed: currentIndex >= 4, date: currentIndex >= 4 ? order.updatedAt : null }
    ];

    // If order is cancelled
    if (order.status === 'Cancelled') {
      trackingSteps.push({ 
        label: 'Cancelled', 
        completed: true, 
        date: order.cancelledAt || order.updatedAt 
      });
    }

    // Calculate progress
    const progress = currentIndex === -1 ? 0 : Math.round((currentIndex / (statusOrder.length - 1)) * 100);

    res.json({
      success: true,
      data: {
        orderId: order.orderId,
        status: order.status,
        progress: progress,
        steps: trackingSteps,
        estimatedDelivery: order.estimatedDelivery,
        deliveryAddress: order.deliveryAddress,
        items: order.items,
        total: order.total
      }
    });
  } catch (error) {
    console.error('❌ Error tracking order:', error);
    res.status(500).json({
      success: false,
      message: 'Server error tracking order',
      error: error.message
    });
  }
});

// ============================================
// ✅ CANCEL ORDER
// ============================================
router.put('/:id/cancel', protect, async (req, res) => {
  try {
    console.log('📦 Cancelling order:', req.params.id);
    
    const order = await Order.findOne({ 
      _id: req.params.id,
      customer: req.user.id 
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // ✅ Check if order can be cancelled
    const canCancel = order.status === 'Pending' || order.status === 'Processing';
    if (!canCancel) {
      return res.status(400).json({
        success: false,
        message: 'Order cannot be cancelled at this stage'
      });
    }

    order.status = 'Cancelled';
    order.cancelledAt = new Date();
    order.cancellationReason = req.body.reason || 'Cancelled by customer';
    await order.save();

    res.json({
      success: true,
      message: 'Order cancelled successfully',
      data: order
    });
  } catch (error) {
    console.error('❌ Error cancelling order:', error);
    res.status(500).json({
      success: false,
      message: 'Server error cancelling order',
      error: error.message
    });
  }
});

// ============================================
// ✅ GET ORDER STATUS
// ============================================
router.get('/:id/status', protect, async (req, res) => {
  try {
    console.log('📦 Getting order status:', req.params.id);
    
    const order = await Order.findOne({ 
      _id: req.params.id,
      customer: req.user.id 
    }).select('orderId status estimatedDelivery createdAt');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    const statusOrder = ['Pending', 'Processing', 'Preparing', 'Out for Delivery', 'Delivered'];
    const index = statusOrder.indexOf(order.status);
    const progress = index === -1 ? 0 : Math.round((index / (statusOrder.length - 1)) * 100);

    res.json({
      success: true,
      data: {
        orderId: order.orderId,
        status: order.status,
        progress: progress,
        estimatedDelivery: order.estimatedDelivery,
        createdAt: order.createdAt
      }
    });
  } catch (error) {
    console.error('❌ Error fetching order status:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching order status',
      error: error.message
    });
  }
});

// ============================================
// ✅ REORDER
// ============================================
router.post('/:id/reorder', protect, async (req, res) => {
  try {
    const originalOrder = await Order.findOne({ 
      _id: req.params.id,
      customer: req.user.id 
    });

    if (!originalOrder) {
      return res.status(404).json({
        success: false,
        message: 'Original order not found'
      });
    }

    // Create new order from original
    const newOrderData = {
      customer: req.user.id,
      customerName: originalOrder.customerName,
      customerEmail: originalOrder.customerEmail,
      customerPhone: originalOrder.customerPhone,
      userId: req.user.id,
      items: originalOrder.items.map(item => ({
        name: item.name,
        quantity: item.quantity,
        price: item.price,
        image: item.image || '',
        isCustom: item.isCustom || false,
        customDetails: item.customDetails || ''
      })),
      subtotal: originalOrder.subtotal,
      tax: originalOrder.tax || 0,
      deliveryFee: originalOrder.deliveryFee || 0,
      discount: 0,
      couponCode: '',
      total: originalOrder.total,
      status: 'Pending',
      deliveryAddress: originalOrder.deliveryAddress,
      deliveryInstructions: originalOrder.deliveryInstructions || '',
      paymentMethod: originalOrder.paymentMethod || 'cashOnDelivery',
      paymentStatus: 'pending',
      notes: 'Reorder from order #' + originalOrder.orderId,
      isCustomOrder: originalOrder.isCustomOrder || false,
      isReorder: true,
      originalOrderId: originalOrder._id
    };

    const newOrder = new Order(newOrderData);
    await newOrder.save();

    res.json({
      success: true,
      message: 'Reorder placed successfully',
      data: newOrder
    });
  } catch (error) {
    console.error('❌ Error reordering:', error);
    res.status(500).json({
      success: false,
      message: 'Server error reordering',
      error: error.message
    });
  }
});

module.exports = router;