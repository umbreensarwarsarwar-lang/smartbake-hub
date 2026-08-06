const express = require('express');
const router = express.Router();
const Payment = require('../../models/Payment');
const { auth, isAdmin } = require('../../middleware/auth');

console.log('✅ Payment routes loaded successfully!');

// ============================================
// GET ALL PAYMENT SETTINGS
// ============================================
router.get('/', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 GET /api/admin/payments called');
    const payment = await Payment.getPaymentSettings();
    console.log('✅ Payment settings fetched successfully');
    res.json(payment);
  } catch (error) {
    console.error('❌ Error fetching payment settings:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// ============================================
// GET PAYMENT GATEWAYS
// ============================================
router.get('/gateways', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 GET /api/admin/payments/gateways called');
    const payment = await Payment.getPaymentSettings();
    res.json({
      success: true,
      data: payment.gateways
    });
  } catch (error) {
    console.error('❌ Error fetching gateways:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// ============================================
// UPDATE PAYMENT GATEWAYS
// ============================================
router.put('/gateways', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 PUT /api/admin/payments/gateways called');
    const gatewayData = req.body;
    
    const payment = await Payment.getPaymentSettings();
    
    // Update each gateway if provided
    if (gatewayData.easypaisa) {
      payment.gateways.easypaisa = {
        ...payment.gateways.easypaisa,
        ...gatewayData.easypaisa
      };
    }
    
    if (gatewayData.jazzcash) {
      payment.gateways.jazzcash = {
        ...payment.gateways.jazzcash,
        ...gatewayData.jazzcash
      };
    }
    
    if (gatewayData.bankTransfer) {
      payment.gateways.bankTransfer = {
        ...payment.gateways.bankTransfer,
        ...gatewayData.bankTransfer
      };
    }
    
    if (gatewayData.creditCard) {
      payment.gateways.creditCard = {
        ...payment.gateways.creditCard,
        ...gatewayData.creditCard
      };
    }
    
    if (gatewayData.cashOnDelivery) {
      payment.gateways.cashOnDelivery = {
        ...payment.gateways.cashOnDelivery,
        ...gatewayData.cashOnDelivery
      };
    }
    
    payment.updatedBy = req.userId;
    payment.updatedAt = new Date();
    
    await payment.save();
    console.log('✅ Payment gateways updated successfully');
    res.json({
      success: true,
      message: 'Payment gateways updated successfully',
      data: payment.gateways
    });
  } catch (error) {
    console.error('❌ Error updating gateways:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// ============================================
// GET PAYMENT SETTINGS
// ============================================
router.get('/settings', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 GET /api/admin/payments/settings called');
    const payment = await Payment.getPaymentSettings();
    res.json({
      success: true,
      data: payment.settings
    });
  } catch (error) {
    console.error('❌ Error fetching payment settings:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// ============================================
// UPDATE PAYMENT SETTINGS
// ============================================
router.put('/settings', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 PUT /api/admin/payments/settings called');
    const settingsData = req.body;
    
    const payment = await Payment.getPaymentSettings();
    
    // Update settings
    payment.settings = {
      ...payment.settings,
      ...settingsData
    };
    
    payment.updatedBy = req.userId;
    payment.updatedAt = new Date();
    
    await payment.save();
    console.log('✅ Payment settings updated successfully');
    res.json({
      success: true,
      message: 'Payment settings updated successfully',
      data: payment.settings
    });
  } catch (error) {
    console.error('❌ Error updating payment settings:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// ============================================
// GET TRANSACTIONS
// ============================================
router.get('/transactions', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 GET /api/admin/payments/transactions called');
    
    const { page = 1, limit = 20, status, method, search } = req.query;
    const skip = (page - 1) * limit;
    
    const payment = await Payment.getPaymentSettings();
    let transactions = payment.transactions || [];
    
    // Apply filters
    if (status && status !== 'all') {
      transactions = transactions.filter(t => t.status === status);
    }
    
    if (method && method !== 'all') {
      transactions = transactions.filter(t => t.method === method);
    }
    
    if (search) {
      const searchLower = search.toLowerCase();
      transactions = transactions.filter(t =>
        t.transactionId.toLowerCase().includes(searchLower) ||
        t.orderId.toLowerCase().includes(searchLower) ||
        t.customer.toLowerCase().includes(searchLower)
      );
    }
    
    // Sort by date (newest first)
    transactions.sort((a, b) => b.date - a.date);
    
    const total = transactions.length;
    const paginatedTransactions = transactions.slice(skip, skip + limit);
    
    res.json({
      success: true,
      data: paginatedTransactions,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('❌ Error fetching transactions:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// ============================================
// GET TRANSACTION STATS
// ============================================
router.get('/stats', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 GET /api/admin/payments/stats called');
    const payment = await Payment.getPaymentSettings();
    const stats = payment.getTransactionStats();
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('❌ Error fetching transaction stats:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// ============================================
// CREATE TRANSACTION
// ============================================
router.post('/transactions', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 POST /api/admin/payments/transactions called');
    const { orderId, customer, amount, method, reference, notes } = req.body;
    
    if (!orderId || !customer || !amount || !method) {
      return res.status(400).json({
        success: false,
        message: 'Order ID, customer, amount, and method are required'
      });
    }
    
    const payment = await Payment.getPaymentSettings();
    
    const transaction = {
      transactionId: `TXN-${Date.now().toString().slice(-6)}`,
      orderId,
      customer,
      customerId: req.userId,
      amount,
      method,
      status: 'pending',
      reference: reference || '',
      notes: notes || '',
      date: new Date()
    };
    
    payment.transactions.push(transaction);
    payment.updatedBy = req.userId;
    payment.updatedAt = new Date();
    
    await payment.save();
    console.log('✅ Transaction created successfully');
    res.status(201).json({
      success: true,
      message: 'Transaction created successfully',
      data: transaction
    });
  } catch (error) {
    console.error('❌ Error creating transaction:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// ============================================
// UPDATE TRANSACTION STATUS
// ============================================
router.put('/transactions/:id/status', auth, isAdmin, async (req, res) => {
  try {
    console.log(`📡 PUT /api/admin/payments/transactions/${req.params.id}/status called`);
    const { status } = req.body;
    
    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Status is required'
      });
    }
    
    const payment = await Payment.getPaymentSettings();
    const transaction = payment.transactions.id(req.params.id);
    
    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found'
      });
    }
    
    transaction.status = status;
    payment.updatedBy = req.userId;
    payment.updatedAt = new Date();
    
    await payment.save();
    console.log(`✅ Transaction ${req.params.id} status updated to ${status}`);
    res.json({
      success: true,
      message: 'Transaction status updated successfully',
      data: transaction
    });
  } catch (error) {
    console.error('❌ Error updating transaction:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// ============================================
// DELETE TRANSACTION
// ============================================
router.delete('/transactions/:id', auth, isAdmin, async (req, res) => {
  try {
    console.log(`🗑️ DELETE /api/admin/payments/transactions/${req.params.id}`);
    
    const payment = await Payment.getPaymentSettings();
    const transaction = payment.transactions.id(req.params.id);
    
    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found'
      });
    }
    
    transaction.remove();
    payment.updatedBy = req.userId;
    payment.updatedAt = new Date();
    
    await payment.save();
    console.log(`✅ Transaction ${req.params.id} deleted successfully`);
    res.json({
      success: true,
      message: 'Transaction deleted successfully'
    });
  } catch (error) {
    console.error('❌ Error deleting transaction:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// ============================================
// RESET TO DEFAULT
// ============================================
router.post('/reset', auth, isAdmin, async (req, res) => {
  try {
    console.log('📡 POST /api/admin/payments/reset called');
    await Payment.deleteMany({});
    const payment = await Payment.create({});
    console.log('✅ Payment settings reset to default');
    res.json({
      success: true,
      message: 'Payment settings reset to default successfully',
      data: payment
    });
  } catch (error) {
    console.error('❌ Error resetting payment settings:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

module.exports = router;