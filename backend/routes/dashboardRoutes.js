const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const { auth } = require('../middleware/auth');

// All routes require authentication
router.get('/profile', auth, dashboardController.getUserProfile);
router.get('/orders', auth, dashboardController.getUserOrders);
router.get('/stats', auth, dashboardController.getDashboardStats);
router.get('/orders/:id', auth, dashboardController.getOrderById);

module.exports = router;