const User = require('../models/User');
const Order = require('../models/Order');

// ===== GET USER PROFILE =====
exports.getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ===== GET USER ORDERS =====
exports.getUserOrders = async (req, res) => {
  try {
    const orders = await Order.find({ customer: req.userId })
      .sort({ createdAt: -1 })
      .limit(5);
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ===== GET DASHBOARD STATS =====
exports.getDashboardStats = async (req, res) => {
  try {
    const totalOrders = await Order.countDocuments({ customer: req.userId });
    const deliveredOrders = await Order.countDocuments({ 
      customer: req.userId, 
      status: 'Delivered' 
    });
    const processingOrders = await Order.countDocuments({ 
      customer: req.userId, 
      status: { $in: ['Processing', 'Preparing', 'Baking', 'Out for Delivery'] } 
    });

    res.json({
      totalOrders,
      deliveredOrders,
      processingOrders,
      wishlistItems: 3 // Placeholder, can be expanded later
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ===== GET SINGLE ORDER =====
exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findOne({ 
      orderId: req.params.id,
      customer: req.userId 
    });
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};