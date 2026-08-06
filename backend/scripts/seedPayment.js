const mongoose = require('mongoose');
const Payment = require('../models/Payment');
require('dotenv').config();

const defaultPayment = {
  gateways: {
    easypaisa: {
      enabled: true,
      accountNumber: '0333-1234567',
      accountTitle: 'SmartBake Hub'
    },
    jazzcash: {
      enabled: true,
      accountNumber: '0333-7654321',
      accountTitle: 'SmartBake Hub'
    },
    bankTransfer: {
      enabled: true,
      bankName: 'HBL',
      accountNumber: '1234-567890-01',
      accountTitle: 'SmartBake Hub',
      branchCode: '1234'
    },
    creditCard: {
      enabled: false,
      merchantId: 'MERCHANT_001',
      secretKey: 'sk_test_123456789',
      publicKey: 'pk_test_123456789'
    },
    cashOnDelivery: {
      enabled: true,
      additionalFee: 0,
      maxOrderAmount: 5000
    }
  },
  settings: {
    currency: 'PKR',
    taxRate: 0,
    deliveryFee: 150,
    freeDeliveryThreshold: 1000,
    minimumOrderAmount: 0,
    enableMultiCurrency: false,
    enablePartialPayment: false,
    enableWalletPayment: true,
    refundPolicy: 'Refunds will be processed within 5-7 business days.',
    paymentTimeout: 15
  },
  transactions: [
    {
      transactionId: 'TXN-001',
      orderId: 'ORD-12345',
      customer: 'Ahmed Khan',
      amount: 1650,
      method: 'easypaisa',
      status: 'completed',
      date: new Date('2026-07-21T10:30:00')
    },
    {
      transactionId: 'TXN-002',
      orderId: 'ORD-12344',
      customer: 'Fatima Ali',
      amount: 850,
      method: 'jazzcash',
      status: 'completed',
      date: new Date('2026-07-21T09:15:00')
    },
    {
      transactionId: 'TXN-003',
      orderId: 'ORD-12343',
      customer: 'Usman Raza',
      amount: 2200,
      method: 'cashOnDelivery',
      status: 'pending',
      date: new Date('2026-07-20T16:45:00')
    },
    {
      transactionId: 'TXN-004',
      orderId: 'ORD-12342',
      customer: 'Sara Ahmed',
      amount: 1350,
      method: 'creditCard',
      status: 'completed',
      date: new Date('2026-07-20T14:20:00')
    },
    {
      transactionId: 'TXN-005',
      orderId: 'ORD-12341',
      customer: 'Ali Hassan',
      amount: 3200,
      method: 'bankTransfer',
      status: 'failed',
      date: new Date('2026-07-20T11:00:00')
    }
  ]
};

async function seedPayment() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/smartbake');
    
    // Check if payment settings already exist
    const existing = await Payment.findOne();
    if (existing) {
      console.log('⚠️ Payment settings already exist. Updating...');
      await Payment.updateOne({}, defaultPayment);
      console.log('✅ Payment settings updated successfully!');
    } else {
      await Payment.create(defaultPayment);
      console.log('✅ Default payment settings seeded successfully!');
    }
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding payment settings:', error);
    process.exit(1);
  }
}

seedPayment();