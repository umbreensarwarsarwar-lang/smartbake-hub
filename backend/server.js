// backend/server.js - Complete updated version with Payment Routes

const express = require('express');
const cors = require('cors');
require('dotenv').config();

const connectDB = require('./config/database');

const app = express();
const PORT = process.env.PORT || 5000;

// ===== MIDDLEWARE =====
app.use(cors());
app.use(express.json());

// ===== ROUTE IMPORTS =====
const authRoutes = require('./routes/authRoutes');
const orderRoutes = require('./routes/orderRoutes');
const adminRoutes = require('./routes/adminRoutes');
const productRoutes = require('./routes/productRoutes');
const cartRoutes = require('./routes/cartRoutes');
const wishlistRoutes = require('./routes/wishlistRoutes');
const userRoutes = require('./routes/userRoutes');

// ===== ✅ PAYMENT ROUTE IMPORT =====
const paymentRoutes = require('./routes/paymentRoutes');

// ===== ADMIN ROUTE IMPORTS =====
const adminOrderRoutes = require('./routes/admin/orderRoutes');
const adminProductRoutes = require('./routes/admin/productRoutes');
const adminCategoryRoutes = require('./routes/admin/categoryRoutes');
const adminCustomerRoutes = require('./routes/admin/customerRoutes');
const adminStaffRoutes = require('./routes/admin/staffRoutes');
const adminDeliveryRoutes = require('./routes/admin/deliveryRoutes');
const adminInventoryRoutes = require('./routes/admin/inventoryRoutes');
const adminCouponRoutes = require('./routes/admin/couponRoutes');
const adminReviewRoutes = require('./routes/admin/reviewRoutes');
const adminOccasionRoutes = require('./routes/admin/occasionRoutes');
const adminReportRoutes = require('./routes/admin/reportRoutes');
const adminAIRoutes = require('./routes/admin/aiRoutes');
const adminNotificationRoutes = require('./routes/admin/notificationRoutes');
const adminSettingsRoutes = require('./routes/admin/settingsRoutes');
const adminPaymentRoutes = require('./routes/admin/paymentRoutes');
const adminLogRoutes = require('./routes/admin/logRoutes');
const adminBackupRoutes = require('./routes/admin/backupRoutes');

// ===== ✅ STATS ROUTE IMPORT =====
const statsRoutes = require('./routes/admin/statsRoutes');

// ===== ROUTE MIDDLEWARE =====
app.use('/api/auth', authRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/user', userRoutes);

// ===== ✅ PAYMENT ROUTE =====
app.use('/api/payments', paymentRoutes);

// ===== ADMIN ROUTES =====
app.use('/api/admin/orders', adminOrderRoutes);
app.use('/api/products', productRoutes);
app.use('/api/admin/products', adminProductRoutes);
app.use('/api/admin/categories', adminCategoryRoutes);
app.use('/api/admin/customers', adminCustomerRoutes);
app.use('/api/admin/staff', adminStaffRoutes);
app.use('/api/admin/deliveries', adminDeliveryRoutes);
app.use('/api/admin/inventory', adminInventoryRoutes);
app.use('/api/admin/coupons', adminCouponRoutes);
app.use('/api/admin/reviews', adminReviewRoutes);
app.use('/api/admin/occasions', adminOccasionRoutes);
app.use('/api/admin/reports', adminReportRoutes);
app.use('/api/admin/ai', adminAIRoutes);
app.use('/api/admin/notifications', adminNotificationRoutes);
app.use('/api/admin/settings', adminSettingsRoutes);
app.use('/api/admin/payments', adminPaymentRoutes);
app.use('/api/admin/logs', adminLogRoutes);
app.use('/api/admin/backup', adminBackupRoutes);

// ===== ✅ STATS ROUTES =====
app.use('/api/admin', statsRoutes);

// ===== TEST ROUTE =====
app.get('/', (req, res) => {
    res.send('🎂 SmartBake Hub Backend is Running!');
});

app.get('/api/test', (req, res) => {
    res.json({
        message: 'Backend is connected to frontend! 🎉',
        status: 'success',
        timestamp: new Date().toISOString()
    });
});

// ===== ERROR HANDLING MIDDLEWARE =====
app.use((err, req, res, next) => {
    console.error('❌ Error:', err.stack);
    res.status(err.status || 500).json({
        success: false,
        message: err.message || 'Internal Server Error',
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
});

// ===== 404 HANDLER =====
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: `Route ${req.originalUrl} not found`
    });
});

// ===== CONNECT DATABASE & START SERVER =====
const startServer = async () => {
    try {
        await connectDB();
        app.listen(PORT, () => {
            console.log(`🚀 Server running on http://localhost:${PORT}`);
            console.log(`📡 API available at http://localhost:${PORT}/api`);
            console.log(`✅ Active Routes:`);
            console.log(`   - Auth`);
            console.log(`   - Orders`);
            console.log(`   - Admin`);
            console.log(`   - Cart ✨ NEW`);
            console.log(`   - Wishlist ✨ NEW`);
            console.log(`   - User ✨ NEW`);
            console.log(`   - Payments ✨ NEW (Stripe Test Mode)`);
            console.log(`   - Stats ✨ NEW`);
            console.log(`   ✅ Admin Routes:`);
            console.log(`      - Orders, Products, Categories, Customers`);
            console.log(`      - Staff, Delivery, Inventory, Coupons`);
            console.log(`      - Reviews, Occasions, Reports, AI`);
            console.log(`      - Notifications, Settings, Payments`);
            console.log(`      - Logs, Backup, Stats ✨ NEW`);
        });
    } catch (error) {
        console.error('❌ Failed to start server:', error.message);
        process.exit(1);
    }
};

startServer();