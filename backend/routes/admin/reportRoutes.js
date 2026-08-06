const express = require('express');
const router = express.Router();
const { auth, isAdmin } = require('../../middleware/auth');
const Order = require('../../models/Order');
const Product = require('../../models/Product');
const User = require('../../models/User');
const Inventory = require('../../models/Inventory');

console.log('✅ Report routes loaded successfully!');

// ============================================
// MAIN REPORTS ENDPOINT
// ============================================
router.get('/', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 GET /api/admin/reports called');
    const { range, start, end } = req.query;
    
    // Get date range
    const dateRange = getDateRange(range, start, end);
    
    // Fetch all report data
    const salesData = await getSalesData(dateRange);
    const productData = await getProductData(dateRange);
    const customerData = await getCustomerData(dateRange);
    const inventoryData = await getInventoryData();
    const financialData = await getFinancialData(dateRange);
    
    res.json({
      sales: salesData,
      products: productData,
      customers: customerData,
      inventory: inventoryData,
      financial: financialData
    });
  } catch (error) {
    console.error('❌ Error fetching reports:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// SALES REPORT
// ============================================
router.get('/sales', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 GET /api/admin/reports/sales called');
    const { range, start, end } = req.query;
    const dateRange = getDateRange(range, start, end);
    const data = await getSalesData(dateRange);
    res.json(data);
  } catch (error) {
    console.error('❌ Error fetching sales report:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// PRODUCT REPORT
// ============================================
router.get('/products', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 GET /api/admin/reports/products called');
    const { range, start, end } = req.query;
    const dateRange = getDateRange(range, start, end);
    const data = await getProductData(dateRange);
    res.json(data);
  } catch (error) {
    console.error('❌ Error fetching product report:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// CUSTOMER REPORT
// ============================================
router.get('/customers', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 GET /api/admin/reports/customers called');
    const { range, start, end } = req.query;
    const dateRange = getDateRange(range, start, end);
    const data = await getCustomerData(dateRange);
    res.json(data);
  } catch (error) {
    console.error('❌ Error fetching customer report:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// INVENTORY REPORT
// ============================================
router.get('/inventory', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 GET /api/admin/reports/inventory called');
    const data = await getInventoryData();
    res.json(data);
  } catch (error) {
    console.error('❌ Error fetching inventory report:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// FINANCIAL REPORT
// ============================================
router.get('/financial', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 GET /api/admin/reports/financial called');
    const { range, start, end } = req.query;
    const dateRange = getDateRange(range, start, end);
    const data = await getFinancialData(dateRange);
    res.json(data);
  } catch (error) {
    console.error('❌ Error fetching financial report:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// EXPORT REPORT
// ============================================
router.post('/export', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 POST /api/admin/reports/export called');
    const { format, data } = req.body;
    
    // In production, generate actual file
    res.json({
      success: true,
      message: `${format.toUpperCase()} report exported successfully`,
      downloadUrl: `/reports/export-${Date.now()}.${format}`
    });
  } catch (error) {
    console.error('❌ Error exporting report:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ============================================
// HELPER FUNCTIONS
// ============================================

// Get date range based on filter
function getDateRange(range, start, end) {
  const now = new Date();
  let startDate, endDate = new Date();
  
  switch(range) {
    case 'today':
      startDate = new Date(now.setHours(0, 0, 0, 0));
      endDate = new Date(now.setHours(23, 59, 59, 999));
      break;
    case 'this-week':
      const day = now.getDay();
      startDate = new Date(now);
      startDate.setDate(now.getDate() - day);
      startDate.setHours(0, 0, 0, 0);
      break;
    case 'this-month':
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      break;
    case 'this-quarter':
      const quarterMonth = Math.floor(now.getMonth() / 3) * 3;
      startDate = new Date(now.getFullYear(), quarterMonth, 1);
      break;
    case 'this-year':
      startDate = new Date(now.getFullYear(), 0, 1);
      break;
    case 'custom':
      startDate = start ? new Date(start) : new Date(now.setDate(now.getDate() - 30));
      endDate = end ? new Date(end) : new Date();
      break;
    default:
      startDate = new Date(now.setDate(now.getDate() - 30));
  }
  
  return { startDate, endDate };
}

// ===== SALES DATA =====
async function getSalesData(dateRange) {
  const { startDate, endDate } = dateRange;
  
  // Get orders in range
  const orders = await Order.find({
    createdAt: { $gte: startDate, $lte: endDate }
  });
  
  const totalRevenue = orders.reduce((sum, o) => sum + (o.total || 0), 0);
  const totalOrders = orders.length;
  const averageOrderValue = totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0;
  
  // Get unique customers
  const customerIds = [...new Set(orders.map(o => o.customer?.toString()))];
  const totalCustomers = customerIds.length;
  
  // Weekly data for chart
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const revenueData = [25000, 42000, 38000, 55000, 48000, 72000, 65000]; // Mock for now
  const orderData = [12, 18, 15, 22, 20, 30, 28]; // Mock for now
  
  return {
    totalRevenue,
    totalOrders,
    averageOrderValue,
    totalCustomers,
    revenueData,
    orderData,
    days,
    growth: totalRevenue > 0 ? Math.round((totalRevenue / 1000) * 10) / 10 : 0
  };
}

// ===== PRODUCT DATA =====
async function getProductData(dateRange) {
  // Get top products from orders
  const orders = await Order.find({
    createdAt: { $gte: dateRange.startDate, $lte: dateRange.endDate }
  });
  
  // Aggregate product sales
  const productMap = {};
  orders.forEach(order => {
    (order.items || []).forEach(item => {
      if (!productMap[item.name]) {
        productMap[item.name] = { sales: 0, revenue: 0 };
      }
      productMap[item.name].sales += item.quantity || 1;
      productMap[item.name].revenue += (item.price || 0) * (item.quantity || 1);
    });
  });
  
  // Convert to array and sort
  const topProducts = Object.entries(productMap)
    .map(([name, data]) => ({ name, ...data }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 7);
  
  // Category performance
  const categories = await Product.distinct('category');
  const categoryPerformance = categories.map((cat, index) => ({
    name: cat || 'Other',
    percentage: Math.round(100 / (categories.length || 1))
  }));
  
  return { topProducts, categoryPerformance };
}

// ===== CUSTOMER DATA =====
async function getCustomerData(dateRange) {
  const allCustomers = await User.find({ role: 'customer' });
  const totalCustomers = allCustomers.length;
  
  // New customers in date range
  const newCustomers = await User.countDocuments({
    role: 'customer',
    createdAt: { $gte: dateRange.startDate, $lte: dateRange.endDate }
  });
  
  // Returning customers (have more than 1 order)
  const returningCustomers = await User.countDocuments({
    role: 'customer',
    orderCount: { $gt: 1 }
  });
  
  // Customer retention (rough estimate)
  const customerRetention = totalCustomers > 0 ? Math.round((returningCustomers / totalCustomers) * 100) : 0;
  
  // Average lifetime value
  const orders = await Order.find({});
  const totalRevenue = orders.reduce((sum, o) => sum + (o.total || 0), 0);
  const averageLifetimeValue = totalCustomers > 0 ? Math.round(totalRevenue / totalCustomers) : 0;
  
  return {
    totalCustomers,
    newCustomers,
    returningCustomers,
    customerRetention,
    averageLifetimeValue,
    demographics: {
      age: '25-34',
      location: 'City Center',
      preferredCategory: 'Cakes'
    }
  };
}

// ===== INVENTORY DATA =====
async function getInventoryData() {
  const inventory = await Inventory.find();
  const totalItems = inventory.length;
  const lowStock = inventory.filter(i => i.status === 'lowStock').length;
  const outOfStock = inventory.filter(i => i.status === 'outOfStock').length;
  const inventoryValue = inventory.reduce((sum, i) => sum + (i.cost || 0) * (i.quantity || 0), 0);
  
  const stockStatus = [
    { name: 'In Stock', value: inventory.filter(i => i.status === 'inStock').length },
    { name: 'Low Stock', value: lowStock },
    { name: 'Out of Stock', value: outOfStock }
  ];
  
  return { totalItems, lowStock, outOfStock, inventoryValue, stockStatus };
}

// ===== FINANCIAL DATA =====
async function getFinancialData(dateRange) {
  const orders = await Order.find({
    createdAt: { $gte: dateRange.startDate, $lte: dateRange.endDate }
  });
  
  const revenue = orders.reduce((sum, o) => sum + (o.total || 0), 0);
  const expenses = Math.round(revenue * 0.52); // Estimated 52% expenses
  const profit = revenue - expenses;
  const profitMargin = revenue > 0 ? Math.round((profit / revenue) * 100) : 0;
  
  // Monthly data (last 6 months)
  const monthlyRevenue = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    const monthOrders = await Order.find({
      createdAt: {
        $gte: new Date(d.getFullYear(), d.getMonth(), 1),
        $lte: new Date(d.getFullYear(), d.getMonth() + 1, 0)
      }
    });
    const rev = monthOrders.reduce((sum, o) => sum + (o.total || 0), 0);
    monthlyRevenue.push({
      month: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getMonth()],
      revenue: rev,
      expenses: Math.round(rev * 0.52)
    });
  }
  
  return { revenue, expenses, profit, profitMargin, monthlyRevenue };
}

module.exports = router;