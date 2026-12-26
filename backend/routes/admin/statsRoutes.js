// backend/routes/admin/statsRoutes.js
const express = require('express');
const router = express.Router();
const Order = require('../../models/Order');
const Product = require('../../models/Product');
const Inventory = require('../../models/Inventory');
const Review = require('../../models/Review');
const { protect, authorize } = require('../../middleware/auth');

console.log('✅ Stats routes loaded successfully!');

// ===== GET DASHBOARD STATS =====
router.get('/dashboard/stats', protect, authorize('admin', 'staff'), async (req, res) => {
  try {
    console.log('📊 Fetching dashboard stats for user:', req.user?.role);

    // ✅ Get all orders first to calculate correctly
    const allOrders = await Order.find();
    const totalOrders = allOrders.length;

    // ✅ Count orders by status
    const pendingOrders = allOrders.filter(o => 
      o.status === 'Pending' || o.status === 'pending'
    ).length;

    const preparingOrders = allOrders.filter(o => 
      o.status === 'Preparing' || o.status === 'preparing' || 
      o.status === 'Processing' || o.status === 'processing'
    ).length;

    const deliveredOrders = allOrders.filter(o => 
      o.status === 'Delivered' || o.status === 'delivered'
    ).length;

    // ✅ Calculate total revenue from delivered orders
    const totalRevenue = allOrders
      .filter(o => o.status === 'Delivered' || o.status === 'delivered')
      .reduce((sum, o) => sum + (o.total || 0), 0);

    // ✅ Get other stats
    const [totalProducts, totalReviews, lowStockItems, pendingReviews] = await Promise.all([
      Product.countDocuments(),
      Review.countDocuments(),
      Inventory.countDocuments({ quantity: { $lt: 10 } }),
      Review.countDocuments({ replied: false })
    ]);

    // ✅ Weekly orders (last 7 days)
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const weeklyOrdersData = await Promise.all(
      days.map(async (day, index) => {
        const date = new Date();
        date.setDate(date.getDate() - (6 - index));
        const start = new Date(date);
        start.setHours(0, 0, 0, 0);
        const end = new Date(date);
        end.setHours(23, 59, 59, 999);
        
        const count = await Order.countDocuments({
          createdAt: { $gte: start, $lte: end }
        });
        return count;
      })
    );

    console.log('📊 Stats calculated:', {
      totalOrders,
      pendingOrders,
      preparingOrders,
      deliveredOrders,
      totalRevenue,
      totalProducts,
      totalReviews,
      lowStockItems,
      pendingReviews
    });

    res.json({
      success: true,
      data: {
        totalOrders,
        pendingOrders,
        preparingOrders,
        deliveredOrders,
        totalProducts,
        totalRevenue,
        lowStockItems,
        totalReviews,
        pendingReviews,
        weeklyOrders: {
          labels: days,
          data: weeklyOrdersData
        }
      }
    });

  } catch (error) {
    console.error('❌ Dashboard stats error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error fetching dashboard stats',
      error: error.message 
    });
  }
});

module.exports = router;